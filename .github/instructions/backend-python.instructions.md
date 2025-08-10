# Backend — Python Recommendation Service Instructions

**Project Title:** Book Recommendation System  
**Objective:** Build a lightweight Python service that computes personalized recommendations. It must accept a user id/email and return a ranked list of bookids (exactly 12 unique items). Must use the specified weight breakdown:

- Categorical similarity: **7/12**
- Friend interests: **3/12**
- Most saved: **1/12**
- Highest rated: **1/12**

---

## Requirements & Stack

- Use a minimal web framework: **FastAPI** or **Flask** (FastAPI recommended for built-in docs).
- Keep dependencies small (numpy, scikit-learn optional but allowed). If scikit-learn is not desired, implement cosine similarity with pure numpy.
- The service should be stateless; it reads data from Node API or a shared DB snapshot (simpler: Node passes candidates + user profile).
- Service exposes a single endpoint:
  - `POST /recommend`  
    Body:
    ```json
    {
      "userEmail": "user@example.com",
      "userCategories": ["Fantasy", "Mystery"], // optional
      "userSaved": ["bookid1", "bookid2"], // optional
      "friendSuggestions": [
        // optional
        { "bookid": "...", "weight": 1.0 }
      ],
      "candidates": [
        // list of candidate book docs
        {
          "bookid": "",
          "categories": ["..."],
          "savesCount": 0,
          "avgRating": 4.2
        }
      ],
      "limit": 12
    }
    ```
    Response:
    ```json
    {
      "recommendations": [
        { "bookid": "...", "score": 0.823 },
        ...
      ]
    }
    ```

---

## Recommendation algorithm (KISS, repeatable, deterministic)

1. **Candidate list**: Node should provide a candidate list (all books or a filtered subset). Keep candidate list size moderate (e.g., 200).
2. **Score components**:
   - **Category similarity (weight 7)**:
     - Represent each book's categories as a binary vector over the candidate category set.
     - If user categories exist, compute cosine similarity between user category vector and book category vector.
     - If user categories are missing, derive user categories from recent saved/reviewed books (top categories).
     - Category component normalized to [0,1].
   - **Friend interest (weight 3)**:
     - If friendSuggestions exist (list of bookids friends suggested, or friend-suggested counts), add a boost to those bookids.
     - Compute friend_score = (#friends who suggested this book) / (max #friends suggesting any book).
     - Normalized to [0,1].
   - **Most saved (weight 1)**:
     - Normalize `savesCount` across candidates: saves_norm = savesCount / max(savesCount).
   - **Highest rated (weight 1)**:
     - Use `avgRating` (1–5) and normalize: (avgRating-1)/4 to map to [0,1].
3. **Weighted sum**:
   - final_score = (7*cat_sim + 3*friend_score + 1*saves_norm + 1*rating_norm) / 12
4. **Filtering & uniqueness**:
   - Remove books already saved or reviewed by the user (optional — but you may include a small percent of already saved items if desired). However, the frontend expects uniqueness among the 12 recommendations.
5. **Tie-breaking**:
   - If scores tie, prefer higher savesCount then higher avgRating then lexicographic bookid.
6. **Return top `limit` (default 12)**.

---

## Implementation notes

- Keep code readable: small functions: `build_category_vector`, `score_by_category`, `score_by_friends`, `normalize`.
- Use numpy for vector math; if not available, plain Python loops are ok for small datasets.
- Provide unit tests for the scoring calculation.
- The service must be robust to missing data (no categories, no friend suggestions).
- Cache recent recommendations per user for a short TTL (e.g., 5 minutes) if desired, but not required.

---

## Example flow (Node -> Python)

1. Node collects candidate books and user metadata.
2. Node POSTs to Python `/recommend`.
3. Python responds with ranked `bookid`s and scores.
4. Node queries Book collection for detailed book docs and returns to frontend.

---

## Deployment & running

- Provide `requirements.txt`
- Example run: `uvicorn recommender:app --port 8000`
- Keep this service separate from Node app to keep responsibilities clear.

---
