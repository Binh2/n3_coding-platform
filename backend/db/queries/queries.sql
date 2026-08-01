-- name: CreateUser :one
INSERT INTO users (username, hashed_password, name)
VALUES ($1, $2, $3)
RETURNING id, username, name;

-- name: GetUser :one
SELECT * FROM users
WHERE id = $1 LIMIT 1;

-- name: GetUserByUsername :one
SELECT id, username, hashed_password, name FROM users
WHERE username = $1 LIMIT 1;

-- -- name: ListUsers :many
-- SELECT * FROM users
-- ORDER BY id;


-- -- name: CreateSessionToken :one
-- INSERT INTO session_tokens (user_id, expires_at)
-- VALUES ($1, $2)
-- RETURNING *;

-- -- name: GetSessionTokenById :one
-- SELECT * FROM session_tokens
-- WHERE id = $1
-- LIMIT 1;


-- name: CreateRefreshToken :exec
INSERT INTO refresh_tokens (user_id, token, expires_at)
VALUES ($1, $2, $3);

-- name: GetRefreshTokenByToken :one
SELECT user_id, expires_at FROM refresh_tokens
WHERE token = $1 LIMIT 1;

-- name: DeleteRefreshToken :exec
DELETE FROM refresh_tokens WHERE token = $1;


-- name: CreateProblem :one
INSERT INTO problems (title, content, test_input, test_output)
VALUES ($1, $2, $3, $4)
RETURNING *;

-- name: GetProblem :one
SELECT id, title, content FROM problems
WHERE id = $1 LIMIT 1;

-- name: ListProblems :many
SELECT id, title FROM problems
ORDER BY id ASC
LIMIT $1 OFFSET $2;


-- name: CreateSubmission :one
INSERT INTO submissions (user_id, problem_id, content)
VALUES ($1, $2, $3)
RETURNING *;

-- name: ListSubmissions :many
SELECT content, created_at FROM submissions
WHERE user_id = $1 AND problem_id = $2
ORDER BY created_at DESC
LIMIT $3 OFFSET $4;


-- name: CreateTopLevelComment :one
INSERT INTO comments (problem_id, user_id, content)
VALUES ($1, $2, $3)
RETURNING *;

-- name: CreateCommentReply :one
INSERT INTO comments (problem_id, parent_id, user_id, content)
VALUES ($1, $2, $3, $4)
RETURNING *;

-- name: ListTopLevelComments :many
SELECT * FROM comments
LEFT JOIN users ON
comments.user_id = users.id
WHERE comments.problem_id = $1 AND comments.parent_id IS NULL
LIMIT 10;

-- name: ListComentReplies :many
SELECT * FROM comments
LEFT JOIN users ON
comments.user_id = users.id
WHERE comments.problem_id = $1 AND comments.parent_id = $2
LIMIT 10;



