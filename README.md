# Introduction

A simple coding platform, where you can code and debug your code.

## Demo

Check out my website at [https://binh2.github.io/n3_coding-platform/](https://binh2.github.io/n3_coding-platform/)

Screenshot of the demo website: 

![Screenshot of how normal gameplay looks like](https://github.com/Binh2/n3_coding-platform/blob/main/demo-normal.png?raw=true "Normal")


## Features

* CRUD operation with users, submissions, comments, tests, and code problems.
* Local cache to store your unfinished code.
* Code submission and parsing.
* Online debugging experience.
* Import Leetcode problem (only locally cause I don't want to steal too much from Leetcode).

## Future features (If I decided to do this project again)



# How to run this project locally

`pnpm install` to install all the frontend dependencies
`pnpm run dev` to dev the frontend
`pnpm run build` to build the frontend so the backend can understand

Open a new terminal to run the backend
`cd backend` to change to the backend folder
`go mod download` to install all the Go dependencies
`go mod tidy` (Optional) to clean the cache and verify that dependencies match the go.sum file

`go run main` to run the backend
or
`air` to watch for changes and run the backend

Install PostgreSQL and start the PostgreSQL database (Figure it out yourself)
Install [golang-migrate/migrate](https://github.com/golang-migrate/migrate)
`migrate -path db/migrations -database "postgres://USERNAME:PASSWORD@localhost:5432/postgres?sslmode=disable" up` to create tables on the PostgreSQL database (USERNAME is likely postgres)

`sqlc generate` to generate Go type-safe code for querying the database

# What I learned



# Technologies used

* Go Gin (for backend)
* Svelte (for frontend)

# Time to complete



# Contributors

[Binh2](https://github.com/Binh2)