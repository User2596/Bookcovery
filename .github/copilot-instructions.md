# Project Title: Book Recommendation System — Objective

Develop a book recommendation system where users can discover and share book recommendations. Implement user profiles, book reviews, and a personalized recommendation engine.

---

## Purpose of these Copilot instructions

Guide GitHub Copilot to produce consistent, readable, and maintainable code across the MERN stack backend + Python recommendation service and simple React frontend. Keep code simple, testable, and easy to debug.

---

## High-level rules for Copilot

- **KISS:** Keep code short and simple. Prefer explicit, readable code over clever one-liners.
- **One responsibility per function/file:** Small modular files and functions.
- **Naming:** Use clear names: `User`, `Book`, `Review`, `Save`, `Friend`, `recommendation_service`.
- **Types & validation:** Validate inputs at API boundary. Use Mongoose schema validation and simple Express middleware. For frontend use PropTypes or TypeScript (if chosen) — prefer PropTypes unless the repo is TypeScript.
- **Security:** Do not return passwords. Hash passwords (bcrypt). Use JWT for session tokens.
- **No magic numbers:** Use constants for e.g. recommendation weights.
- **Small commits:** Encourage many small commits with clear messages: "feat: add book seed script", "fix: rating validation".
- **Tests:** Add small unit tests for recommendation scoring and one integration test for the main recommendation endpoint.
- **Docs & README:** Keep README short and include setup + run commands.
- **Error handling:** Always return useful status codes and JSON `{ error: "explain" }`.
- **Comments:** Short comments only when logic is not obvious.
- **Folder:** Keep backend and frontend in seperate folders

---

## Recommendations for Copilot suggestions

- Suggest code in small, focused blocks (max one module per suggestion).
- Prefer `async/await` over callbacks.
- Use `express` + `mongoose` on Node backend and plain `fetch` (or axios) on frontend.
- For recommendation logic, propose a separate Python microservice (e.g. Flask/FastAPI). Keep communication via HTTP JSON.
- When generating UI, keep components minimal and accessible (simple semantic HTML, buttons, labels).
- Use environment variables for secrets and configuration.
