# Backend — Node (Express + MongoDB) Instructions

**Project Title:** Book Recommendation System  
**Objective:** Implement REST API that handles auth, CRUD for users/books/reviews/saves/friends and integrates with Python recommendation service. Keep code simple and well-documented.

---

## Stack

- Node.js (LTS)
- Express
- Mongoose (MongoDB)
- bcrypt for password hashing
- jsonwebtoken for JWT
- dotenv for config

---

## Project structure (recommended)

```

/server
/models
user.js
book.js
/routes
auth.js
users.js
books.js
recommendations.js
/controllers
authController.js
userController.js
bookController.js
recController.js
/scripts
seedBooks.js
app.js
server.js
config.js

```

---

## Key Implementation Details

### Auth

- Signup: hash password with bcrypt, save user document with `created` timestamp.
- Login: verify password, update `lastLoggedIn`, return JWT with short expiry (e.g., 7d).
- Protect routes with `authMiddleware` that validates JWT and attaches `req.user`.

### Mongoose Schemas

Use the DB document shapes from `.github/instructions/backend-db-api.instructions.md`. Keep validation simple:

- name: required
- email: required, unique
- rating: number min 1 max 5
- savesCount: number default 0

### Important endpoints (implementation guidance)

- `POST /api/auth/signup` — create, return token + user (no password)
- `POST /api/auth/login` — return token + user
- `GET /api/users/me` — return user doc (strip sensitive fields)
- `PUT /api/users/me` — allow edit of name, bio, password
- `POST /api/users/me/friends` — body `{ friendEmail }`, add friend into `friends[]` with `friendSince`
- `POST /api/users/:email/friends/suggest` — friend shares book to friend: update friend's `friends[*].suggestedBooks` or push into friend doc `friends.suggestedBooks` (use simple method)
- `GET /api/books` — implement search by `name` and `categories` and sorting by `rating` or `savesCount`. For `rating`, compute avgRating from `ratings[]` on the fly or store `avgRating` in book doc (denormalize).
- `POST /api/books/seed` — seed books script or endpoint to populate db
- `PUT /api/books/:bookid/saves` — body `{ action: "save"|"unsave" }` and handle `user.saved` and `book.savesCount`
- `POST /api/books/:bookid/reviews` — push review into Book.ratings and into User.reviews; recalc avg rating (or update `avgRating` field)

### Recommendations integration

- `GET /api/recommendations` (auth)
  - Node collects:
    - user info (categories inferred from recent saves/reviews if userCategories not set)
    - friend suggestions (`friends.suggestedBooks` aggregated)
    - candidate books (e.g., all books or filtered list)
  - POST these to Python service `/recommend` and receive ranked bookids.
  - Fetch book docs for top N and return to frontend.
- Ensure returned recommendations are **12 unique** items.

---

## Error handling & validation

- Return `400` for bad inputs, `401` for auth failures, `404` for missing resources, `500` for server errors.
- Validate rating values between 1 and 5.

---

## Scripts

- `npm run seed` — run `scripts/seedBooks.js`
- `npm start` — run app
- Provide Postman collection or example curl commands for:
  - signup/login
  - seed
  - add review
  - save book
  - get recommendations

---

## Keep it simple (KISS)

- Minimal third-party libraries. Prefer plain JS for small logic.
- Write descriptive, minimal controllers; do not over-architect.
- Comments only where necessary.

```

---
```
