# Frontend Instructions

**Project Title:** Book Recommendation System  
**Objective:** Build a simple React UI for users to browse, save, review, add friends, and see personalized recommendations (12 unique items). Keep the interface minimal and easy to debug.

---

## Stack & Tools

- React (create-react-app or Vite)
- React Router for routing
- State: local component state + Context for auth & user
- Fetch or axios for API calls
- Styling: minimal CSS or CSS modules (no UI frameworks required)
- Keep UI simple and accessible
- CSS: Tailwind and postcss

---

## Pages (logged-in: 8 pages; logged-out: 2 pages)

1. Dashboard (logged in)
   - Top: Friend-shared items (a horizontal list) and recommendations (12 items, unique, in order).
   - Search bar at top (search by name & category, sort options).
   - Layout: 1 page showing recommendations as a **4 row × 3 column** grid (12 items). Each item is unique.
2. Your Reviews (list user's reviews)
3. Your Saves (list user's saved/bookmarked books)
4. Friends List (see friends and recently shared books)
5. Search Results page (from search bar)
6. Book Details page (save/bookmark, share to friends, add/edit review)
7. Profile View (name, email, bio, latest reviews (max 3), latest saves (max 3))
8. Edit Profile (name, bio, password editable; not email)

Logged-out:

- Home (landing page)
- About

---

## UI Components (minimal)

- `NavBar` (shows login status, search)
- `RecommendationGrid` (12 unique items; accepts `items[]`, renders 4×3)
- `BookCard` (thumbnail, title, rating stars, saves)
- `BookDetails` (description, categories[], review form, save button)
- `FriendList` (email + since, shared books preview)
- `ReviewList` and `SaveList`
- `Profile` & `ProfileEdit`
- `Auth` pages (Login, Signup) — keep forms minimal

---

## Behavior & UX rules

- Ratings displayed as stars (1–5). When writing, users pick star value.
- Search: allow name & category filter; sort by `rating` or `savesCount`.
- Bookmark/save action should optimistically update UI then confirm with backend.
- On Dashboard, show friend-shared items at the very top (if any), then the 12-item recommendation grid.
- Recommendation grid: exactly 12 unique items — ensure no duplicates.
- Keep forms small; show concise validation messages.

---

## API usage (examples)

- Auth: `POST /api/auth/signup`, `POST /api/auth/login` -> returns JWT.
- Books: `GET /api/books?search=...&category=...&sort=rating|saves`
- Book details: `GET /api/books/:bookId`
- Reviews: `POST /api/books/:bookId/reviews` (auth)
- Saves: `POST /api/books/:bookId/save`
- Friends: `POST /api/users/:userEmail/friends` (body: friendEmail)
- Recommendations: `GET /api/recommendations` (auth) -> returns 12 unique items

---

## Data display note

- `thumbnail` is an absolute URL to an image (seeded).
- Book `bookid` is the Google Books API id where possible.

---

## Tests & Debugging

- Add a small test to ensure `RecommendationGrid` renders 12 unique items.
- Keep console logs minimal and descriptive for debug only.
