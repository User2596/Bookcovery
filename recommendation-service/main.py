# Python Recommendation Service for Book Recommendation System
from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Optional, Dict
import numpy as np
from collections import Counter

app = FastAPI(title="Book Recommendation Service")

class BookCandidate(BaseModel):
    bookid: str
    categories: List[str]
    savesCount: int
    avgRating: float

class FriendSuggestion(BaseModel):
    bookid: str
    weight: float

class RecommendationRequest(BaseModel):
    userEmail: str
    userCategories: Optional[List[str]] = []
    userSaved: Optional[List[str]] = []
    friendSuggestions: Optional[List[FriendSuggestion]] = []
    candidates: List[BookCandidate]
    limit: int = 12

class RecommendationResponse(BaseModel):
    bookid: str
    score: float

def build_category_vector(categories: List[str], all_categories: List[str]) -> np.ndarray:
    """Build binary vector for book categories"""
    vector = np.zeros(len(all_categories))
    for i, category in enumerate(all_categories):
        if category in categories:
            vector[i] = 1
    return vector

def cosine_similarity(vec1: np.ndarray, vec2: np.ndarray) -> float:
    """Calculate cosine similarity between two vectors"""
    if np.linalg.norm(vec1) == 0 or np.linalg.norm(vec2) == 0:
        return 0
    return np.dot(vec1, vec2) / (np.linalg.norm(vec1) * np.linalg.norm(vec2))

def score_by_category(user_categories: List[str], book_categories: List[str], all_categories: List[str]) -> float:
    """Score book based on category similarity to user preferences"""
    if not user_categories or not book_categories:
        return 0
    
    user_vector = build_category_vector(user_categories, all_categories)
    book_vector = build_category_vector(book_categories, all_categories)
    
    return cosine_similarity(user_vector, book_vector)

def score_by_friends(bookid: str, friend_suggestions: List[FriendSuggestion]) -> float:
    """Score book based on friend suggestions"""
    if not friend_suggestions:
        return 0
    
    suggestion_counts = Counter(fs.bookid for fs in friend_suggestions)
    max_suggestions = max(suggestion_counts.values()) if suggestion_counts else 1
    
    return suggestion_counts.get(bookid, 0) / max_suggestions

def normalize_saves(saves_count: int, max_saves: int) -> float:
    """Normalize saves count to [0,1]"""
    if max_saves == 0:
        return 0
    return saves_count / max_saves

def normalize_rating(avg_rating: float) -> float:
    """Normalize rating from 1-5 scale to [0,1]"""
    if avg_rating <= 1:
        return 0
    return (avg_rating - 1) / 4

@app.post("/recommend", response_model=List[RecommendationResponse])
async def recommend_books(request: RecommendationRequest):
    """Generate personalized book recommendations"""
    
    # Extract all categories from candidates
    all_categories = list(set(cat for book in request.candidates for cat in book.categories))
    
    # If user categories not provided, derive from saved books (this would need Node integration)
    user_categories = request.userCategories or []
    
    # Get max values for normalization
    max_saves = max((book.savesCount for book in request.candidates), default=1)
    
    # Calculate scores for each candidate
    scored_books = []
    
    for book in request.candidates:
        # Skip books user already saved
        if book.bookid in request.userSaved:
            continue
        
        # Category similarity (weight 7/12)
        cat_score = score_by_category(user_categories, book.categories, all_categories)
        
        # Friend interest (weight 3/12)
        friend_score = score_by_friends(book.bookid, request.friendSuggestions)
        
        # Most saved (weight 1/12)
        saves_score = normalize_saves(book.savesCount, max_saves)
        
        # Highest rated (weight 1/12)
        rating_score = normalize_rating(book.avgRating)
        
        # Weighted final score
        final_score = (7 * cat_score + 3 * friend_score + 1 * saves_score + 1 * rating_score) / 12
        
        scored_books.append({
            'bookid': book.bookid,
            'score': final_score,
            'saves': book.savesCount,
            'rating': book.avgRating
        })
    
    # Sort by score (desc), then by saves (desc), then by rating (desc), then by bookid (asc)
    scored_books.sort(key=lambda x: (-x['score'], -x['saves'], -x['rating'], x['bookid']))
    
    # Return top N recommendations
    recommendations = [
        RecommendationResponse(bookid=book['bookid'], score=book['score'])
        for book in scored_books[:request.limit]
    ]
    
    return recommendations

@app.get("/")
async def root():
    return {
        "message": "📚 Book Recommendation Service is running!",
        "status": "healthy",
        "version": "1.0.0",
        "endpoints": {
            "health": "/health",
            "recommendations": "/recommend",
            "docs": "/docs"
        }
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "Book Recommendation Service",
        "version": "1.0.0",
        "message": "🐍 Python ML service is ready!"
    }

if __name__ == "__main__":
    import uvicorn
    import sys
    import os
    from dotenv import load_dotenv
    
    # Load environment variables
    load_dotenv()
    
    # Get configuration from environment variables
    HOST = os.getenv("HOST", "0.0.0.0")
    PORT = int(os.getenv("PORT", 8000))
    ENVIRONMENT = os.getenv("ENVIRONMENT", "development")
    
    # Clear screen and show startup message
    os.system('cls' if os.name == 'nt' else 'clear')
    
    print("=" * 60)
    print("   🐍 Book Recommendation Service Starting...")
    print("=" * 60)
    print("🔧 FastAPI Service")
    print(f"🌐 Host: {HOST}:{PORT}")
    print(f"📊 API Docs: http://localhost:{PORT}/docs")
    print(f"🩺 Health: http://localhost:{PORT}/health")
    print(f"🛠️  Environment: {ENVIRONMENT}")
    print("=" * 60)
    
    uvicorn.run(
        app, 
        host=HOST, 
        port=PORT,
        log_level="info",
        reload=(ENVIRONMENT == "development")
    )