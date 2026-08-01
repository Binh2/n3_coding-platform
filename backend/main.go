package main

import (
	"context"
	"crypto/rand"
	"database/sql"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	db "n3_coding-platform/db/sqlc"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/gin-gonic/gin/binding"
	"github.com/go-playground/validator/v10"
	"github.com/golang-jwt/jwt/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/crypto/bcrypt"
)

var jwtSecret = []byte("Super secret key")
var accessTokenDurationInMinutes = 5
var accessTokenDurationInSeconds = accessTokenDurationInMinutes * 60
var accessTokenDuration = time.Duration(accessTokenDurationInMinutes) * time.Minute // 5 minutes
var refreshTokenDurationInDays = 30
var refreshTokenDurationInSeconds = refreshTokenDurationInDays * 24 * int(time.Hour.Seconds())
var refreshTokenDuration = time.Duration(refreshTokenDurationInDays) * 24 * time.Hour // A month

type CustomClaims struct {
	UserID [16]byte `json:"userId"`
	jwt.RegisteredClaims
}

// Simple CORS middleware for development
func CORSMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		fmt.Println("Host: ", c.Request.RemoteAddr)
		c.Writer.Header().Set("Access-Control-Allow-Origin", "http://localhost:3000")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	}
}

type Server struct {
	queries *db.Queries
}

func log_fatal(err error) {
	log.Fatal(err)
}

func generateOpaqueToken() (string, error) {
	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return base64.URLEncoding.EncodeToString(b), nil
}

func main() {
	ctx := context.Background()
	connStr := "postgres://postgres:mother123@localhost:5432/coding_platform?sslmode=disable"
	dbPool, err := pgxpool.New(ctx, connStr)
	if err != nil {
		panic("Failed to connect to database: " + err.Error())
	}
	defer dbPool.Close()

	server := &Server{
		queries: db.New(dbPool),
	}

	r := gin.Default()
	r.Use(CORSMiddleware())

	if v, ok := binding.Validator.Engine().(*validator.Validate); ok {
		v.RegisterValidation("validjsonb", func(fl validator.FieldLevel) bool {
			rawBytes, ok := fl.Field().Interface().(json.RawMessage)
			if !ok {
				// If it's stored as a standard string instead:
				// rawStr := fl.Field().String()
				// rawBytes = []byte(rawStr)

				return false
			}

			var parsedMap any
			if err := json.Unmarshal(rawBytes, &parsedMap); err != nil {
				return false
			}

			return true
		})
	}

	r.POST("/register", registerHandler(server.queries, jwtSecret))
	r.POST("/login", loginHandler(server.queries, jwtSecret))
	r.POST("/refresh", refreshHandler(server.queries, jwtSecret))

	// API Group
	api := r.Group("/api")
	api.Use(authMiddleware())
	{
		api.GET("/user/:id", func(c *gin.Context) {
			var req struct {
				ID pgtype.UUID `uri:"id" binding:"required"`
			}
			if err := c.ShouldBindUri(&req); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}

			user, err := server.queries.GetUser(c.Request.Context(), req.ID)
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "User not found"})
				return
			}
			c.JSON(http.StatusOK, user)
		})
		api.POST("/user", func(c *gin.Context) {
			var req struct {
				Name     string `form:"name" json:"name" binding:"required,alphanumunicode,min=2,max=20"`
				Username string `form:"username" json:"username" binding:"required,alphanum,min=3,max=20"`
			}

			if err := c.ShouldBindBodyWithJSON(&req); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}

			user, err := server.queries.CreateUser(c.Request.Context(), db.CreateUserParams{
				Name:     req.Name,
				Username: req.Username,
			})

			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}

			c.JSON(http.StatusCreated, user)
		})

		api.GET("/problems/:page", func(c *gin.Context) {
			var req struct {
				Page int32 `uri:"page" binding:"min=1" default:"1"`
			}
			var limit int32 = 10

			if err := c.ShouldBindUri(&req); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}

			problems, err := server.queries.ListProblems(c.Request.Context(), db.ListProblemsParams{
				Limit:  limit,
				Offset: limit * (req.Page - 1),
			})
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Problems not found"})
				return
			}
			c.JSON(http.StatusOK, problems)
		})
		api.GET("/problem/:id", func(c *gin.Context) {
			var req struct {
				ID int64 `uri:"id" binding:"required,gt=0"`
			}
			if err := c.ShouldBindUri(&req); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}

			problem, err := server.queries.GetProblem(c.Request.Context(), req.ID)
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Problem not found"})
				return
			}
			c.JSON(http.StatusOK, problem)
		})
		api.POST("/problem", func(c *gin.Context) {
			var req struct {
				Title      string          `json:"title" binding:"required"`
				Content    string          `json:"content" binding:"required"`
				TestInput  json.RawMessage `json:"testInput" binding:"validjsonb"`
				TestOutput json.RawMessage `json:"testOutput" binding:"validjsonb"`
			}

			if err := c.ShouldBindBodyWithJSON(&req); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}

			problem, err := server.queries.CreateProblem(c.Request.Context(), db.CreateProblemParams{
				Title:      req.Title,
				Content:    req.Content,
				TestInput:  req.TestInput,
				TestOutput: req.TestOutput,
			})

			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}

			c.JSON(http.StatusCreated, problem)
		})

		api.GET("/submissions/:page", func(c *gin.Context) {
			var userID pgtype.UUID = pgtype.UUID{Bytes: [16]byte{1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16}, Valid: true} // Need attention: to implement authentication first
			var req struct {
				ProblemID int64 `json:"problemId" binding:"required,min=1"`
				Page      int32 `uri:"page" binding:"min=1" default:"1"`
			}
			var limit int32 = 10

			if err := c.ShouldBindBodyWithJSON(&req); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}
			if err := c.ShouldBindUri(&req); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}

			problems, err := server.queries.ListSubmissions(c.Request.Context(), db.ListSubmissionsParams{
				UserID:    userID,
				ProblemID: req.ProblemID,
				Limit:     limit,
				Offset:    limit * (req.Page - 1),
			})
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Submissions not found"})
				return
			}
			c.JSON(http.StatusOK, problems)
		})
		api.POST("/submission", func(c *gin.Context) {
			var userID pgtype.UUID = pgtype.UUID{Bytes: [16]byte{1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16}, Valid: true} // Need attention: to implement authentication first
			var req struct {
				ProblemID int64  `json:"problemId" binding:"required,min=1"`
				Content   string `json:"content" binding:"required"`
			}

			if err := c.ShouldBindBodyWithJSON(&req); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}

			submission, err := server.queries.CreateSubmission(c.Request.Context(), db.CreateSubmissionParams{
				UserID:    userID,
				ProblemID: req.ProblemID,
				Content:   req.Content,
			})

			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}

			c.JSON(http.StatusCreated, submission)
		})
	}

	// Serve frontend static assets
	r.Static("/_app", "../build/_app")
	r.StaticFile("/", "../build/index.html")
	r.StaticFile("/favicon.png", "../build/favicon.png")

	// HTML5 history routing fallback for SPA routing
	r.NoRoute(func(c *gin.Context) {
		c.File("../build/index.html")
	})

	// Start Gin server on port 8080
	r.Run(":8080")
}

func registerHandler(q *db.Queries, jwtSecret []byte) gin.HandlerFunc {
	return func(c *gin.Context) {
		var req struct {
			Username string `json:"username" binding:"required,min=3,max=20"`
			Password string `json:"password" binding:"required,min=6"`
			Name     string `json:"name" binding:"required"`
		}
		if err := c.ShouldBindBodyWithJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid input data"})
			return
		}

		hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Internal server error"})
			log_fatal(err)
			return
		}

		user, err := q.CreateUser(c.Request.Context(), db.CreateUserParams{
			Username:       req.Username,
			HashedPassword: string(hashedPassword),
			Name:           req.Name,
		})
		if err != nil {
			var pgErr *pgconn.PgError
			if errors.As(err, &pgErr) && pgErr.Code == "23505" { // violate PostgreSQL uniqueness
				c.JSON(http.StatusConflict, "Username already existed")
				return
			}
			c.JSON(http.StatusInternalServerError, "Database error")
			log_fatal(err)
			return
		}
		c.JSON(http.StatusCreated, user)
	}
}

func loginHandler(q *db.Queries, jwtSecret []byte) gin.HandlerFunc {
	return func(c *gin.Context) {
		var req struct {
			Username string `json:"username" binding:"required"`
			Password string `json:"password" binding:"required"`
		}
		if err := c.ShouldBindBodyWithJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid input formats"})
			return
		}
		user, err := q.GetUserByUsername(c.Request.Context(), req.Username)
		if err != nil {
			if errors.Is(err, sql.ErrNoRows) {
				c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid username or password"})
				return
			}
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Database error"})
			return
		}

		err = bcrypt.CompareHashAndPassword([]byte(user.HashedPassword), []byte(req.Password))
		if err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid username or password"})
			return
		}

		accessClaims := CustomClaims{
			UserID: user.ID.Bytes,
			RegisteredClaims: jwt.RegisteredClaims{
				ExpiresAt: jwt.NewNumericDate(time.Now().Add(accessTokenDuration)),
				IssuedAt:  jwt.NewNumericDate(time.Now()),
			},
		}
		accessToken, err := jwt.NewWithClaims(jwt.SigningMethodHS256, accessClaims).SignedString(jwtSecret)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create token"})
			log_fatal(err)
			return
		}

		refreshTokenString, err := generateOpaqueToken()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create JWT token"})
			log_fatal(err)
			return
		}
		refreshExpiry := time.Now().Add(refreshTokenDuration) // A month

		err = q.CreateRefreshToken(c.Request.Context(), db.CreateRefreshTokenParams{
			UserID:    user.ID,
			Token:     refreshTokenString,
			ExpiresAt: pgtype.Timestamptz{Time: refreshExpiry, Valid: true},
		})
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save session"})
			log_fatal(err)
			return
		}
		c.SetCookie("accessToken", accessToken, int(accessTokenDurationInSeconds), "/", "localhost", true, true)
		c.SetCookie("refreshToken", refreshTokenString, int(refreshTokenDurationInSeconds), "/", "localhost", true, true) // A month

		c.JSON(http.StatusOK, gin.H{
			"userName": user.Name,
			// "accessToken":                  accessToken,
			// "accessTokenDurationInSeconds": accessTokenDurationInSeconds, // 5 minutes
			// "refreshToken":          refreshTokenString,
			// "refreshTokenDurationInSeconds": refreshTokenDurationInSeconds, // 30 days
		})
	}
}

func refreshHandler(q *db.Queries, jwtSecret []byte) gin.HandlerFunc {
	return func(c *gin.Context) {
		// var req struct {
		// 	refreshToken string `json:"refreshToken" binding:required`
		// }
		// if err := c.ShouldBindBodyWithJSON(&req); err != nil {
		// 	c.JSON(http.StatusBadRequest, gin.H{"error": "Refresh token missing"})
		// 	return
		// }
		cookieRefreshToken, err := c.Cookie("refreshToken")
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Refresh token missing. Go to register/login page"})
			return
		}

		dbRefreshToken, err := q.GetRefreshTokenByToken(c.Request.Context(), cookieRefreshToken)
		if err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid or expired session"})
			return
		}
		if time.Now().After(dbRefreshToken.ExpiresAt.Time) {
			_ = q.DeleteRefreshToken(c.Request.Context(), cookieRefreshToken)
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Session expired"})
			return
		}
		accessClaims := CustomClaims{
			UserID: dbRefreshToken.UserID.Bytes,
			RegisteredClaims: jwt.RegisteredClaims{
				ExpiresAt: jwt.NewNumericDate(time.Now().Add(5 * time.Minute)),
			},
		}
		newAccessToken, _ := jwt.NewWithClaims(jwt.SigningMethodHS256, accessClaims).SignedString(jwtSecret)

		// c.SetCookie("accessToken", newAccessToken, int(accessTokenDurationInSeconds), "/", "localhost", true, true)

		c.JSON(http.StatusOK, gin.H{
			"accessToken":                  newAccessToken,
			"accessTokenDurationInSeconds": accessTokenDurationInSeconds,
			// "expiresIn":   5 * 60, // 5 minutes
		})
	}
}

func authMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		auth := c.GetHeader("Authorization")
		tokenString := strings.TrimPrefix(auth, "Bearer ")

		token, err := jwt.ParseWithClaims(tokenString, &CustomClaims{}, func(t *jwt.Token) (interface{}, error) {
			return jwtSecret, nil
		})

		if err != nil || !token.Valid {
			c.AbortWithStatus(http.StatusUnauthorized)
			return
		}

		if claims, ok := token.Claims.(*CustomClaims); ok {
			c.Set("userID", claims.UserID)
		}

		c.Next()
	}
}
