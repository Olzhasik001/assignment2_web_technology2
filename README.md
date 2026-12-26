# Assignment 2: Recipes API with Express

Olzhas Joldygulov, group SE-2533, last digit of student ID: 3, variant 3 (recipes).

## Run
    npm install
    npm start      # http://localhost:3000 (or PORT)
    npm run dev    # restarts on changes

## Endpoints
- `GET /` API info
- `GET /api/recipes` list, optional `?difficulty=easy|medium|hard`
- `GET /api/recipes/:id` one recipe
- `POST /api/recipes` create
- `PUT /api/recipes/:id` replace
- `PATCH /api/recipes/:id` partial update
- `DELETE /api/recipes/:id` delete

## Architecture
Each request first gets an ID and is registered by the logger, then `express.json()` parses its body. The router matches the method and path and, for POST, PUT and PATCH, runs the validation middleware with the rules from the model. The controller reads `req`, calls the model and sends the JSON response. The model works with `data/recipes.json` through `fs/promises`. Unknown paths go to the not-found middleware, and errors go to the central error handler.

## What Express replaced
1. My own `matchPath()` and route table: `express.Router()` and `:id` parameters.
2. My `parseBody()` stream reading: `express.json()`.
3. My `sendJson()` with manual headers and `Content-Length`: `res.status().json()`.
4. Parsing the query string with `new URL()`: `req.query`.
5. The try/catch around all handlers: Express 5 passes async errors to the error handler.

## AI usage statement
I used Claude (Anthropic) to explain the assignment and to generate the Express version of my Assignment 1 code, this README and the Postman collection.
