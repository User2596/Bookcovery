# Book Recommendation System

A comprehensive full-stack book recommendation platform built with modern web technologies. The system provides personalized book recommendations using advanced algorithms that consider user preferences, friend suggestions, ratings, and social trends.

## 🎯 Features

- **Intelligent Recommendations**: Multi-tier algorithm with friend suggestions, category matching, and quality-based discovery
- **Social Network**: Connect with friends, share book suggestions, and discover through your network
- **User Reviews**: 5-star rating system with detailed reviews and feedback
- **Personal Library**: Save and organize your favorite books with smart categorization
- **Real-time Updates**: Dynamic content with instant feedback and seamless interactions
- **Responsive Design**: Mobile-first approach optimized for all devices

## 🏗️ Architecture

```
Frontend (React.js) ←→ Backend API (Node.js/Express) ←→ ML Service (Python/FastAPI)
                              ↓
                        Database (MongoDB)
```

- **Frontend**: React.js with Tailwind CSS for responsive UI
- **Backend**: Node.js/Express REST API with JWT authentication
- **Database**: MongoDB with Mongoose ODM
- **ML Service**: Python FastAPI for recommendation algorithms
- **Authentication**: JWT-based secure user management

## 📁 Project Structure

```
├── backend/                 # Node.js Express API server
│   ├── controllers/        # Business logic and API handlers
│   ├── models/            # MongoDB schemas and data models
│   ├── routes/            # API endpoint definitions
│   ├── middleware/        # Authentication and validation middleware
│   └── scripts/           # Database seeding and utilities
├── frontend/              # React.js client application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Main page components
│   │   ├── context/       # React context for state management
│   │   └── utils/         # API utilities and helpers
└── recommendation-service/ # Python ML recommendation engine
    ├── main.py           # FastAPI application
    └── scoring.py        # Recommendation algorithms
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v16+)
- Python (v3.8+)
- MongoDB (local or Atlas)

### Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd book-recommendation-system
   ```

2. **Configure Environment Variables**
   ```bash
   # Backend configuration
   cd backend
   # Copy and configure backend/.env.example with your settings:
   # - MONGO_URI: Your MongoDB connection string
   # - JWT_SECRET: A secure secret key
   # - RECOMMENDATION_SERVICE_URL: ML service URL (default: http://localhost:8000)
   
   # ML Service configuration  
   cd ../recommendation-service
   # Copy and configure recommendation-service/.env.example:
   # - PORT: Service port (default: 8000)
   # - HOST: Service host (default: 0.0.0.0)
   # - ENVIRONMENT: development or production
   ```

3. **Quick Start (All Services)**
   ```bash
   # Windows
   start-servers.bat
   
   # Linux/macOS
   ./start-servers.sh
   ```
   
   **OR Manual Setup:**

4. **Setup Backend**
   ```bash
   cd backend
   npm install
   npm run seed          # Seed database with sample data
   npm start            # Start on http://localhost:5000
   ```

5. **Setup Frontend**
   ```bash
   cd frontend
   npm install
   npm start            # Start on http://localhost:3000
   ```

6. **Setup ML Service (Optional)**
   ```bash
   cd recommendation-service
   pip install -r requirements.txt
   python main.py       # Start on configured port (default: 8000)
   ```

## 🔧 API Endpoints

### Authentication

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Books

- `GET /api/books` - Get all books with filtering
- `GET /api/books/:bookid` - Get specific book details
- `POST /api/books/save` - Save/unsave book
- `POST /api/books/review` - Add/update review

### Users & Social

- `GET /api/users/me` - Current user profile
- `GET /api/users/profile/:email` - User profile by email
- `POST /api/users/friend-request` - Send friend request
- `POST /api/users/respond-request` - Respond to friend request

### Recommendations

- `GET /api/recommendations` - Get personalized recommendations

## 🤖 Recommendation Algorithm

The system uses a sophisticated multi-tier recommendation algorithm:

### Tier 1: Friend Suggestions (Score: 8.0-10.0)

- Highest priority for books suggested by friends
- Promotes social discovery and community engagement

### Tier 2: Category Matches (Score: 5.0-7.9)

- Books matching user's preferred categories
- Based on reading history and saved books

### Tier 3: Quality Recommendations (Score: 3.0-4.9)

- Highly rated books (≥4.0 stars) for discovery
- Quality-focused recommendations

### Tier 4: Discovery Picks (Score: 0.0-2.9)

- Diverse recommendations with anti-popularity bias
- Promotes lesser-known quality content

## 🎨 User Interface

- **Dashboard**: Personal stats, friend suggestions, and recommendations
- **Book Discovery**: Search, filter, and browse books by category
- **Social Features**: Friend management, profile viewing, book sharing
- **Reviews**: Rate and review books with detailed feedback
- **Responsive Design**: Optimized for desktop, tablet, and mobile

## ⚙️ Configuration

### Environment Variables

**Backend (.env.example)**
```bash
MONGO_URI=mongodb://localhost:27017/bookrec
JWT_SECRET=your_super_secret_jwt_key_here  
JWT_EXPIRY=7d
PORT=5000
RECOMMENDATION_SERVICE_URL=http://localhost:8000
```

**ML Service (.env.example)**  
```bash
PORT=8000
HOST=0.0.0.0
ENVIRONMENT=development
```

### Startup Scripts

- **Windows**: `start-servers.bat` - Automatically stops existing processes and starts all services
- **Linux/macOS**: `./start-servers.sh` - Cross-platform startup with process management

## 📊 Sample Data

The system comes pre-loaded with:

- **40 diverse books** across multiple categories
- **7 sample users** with realistic profiles and connections
- **Friend network** with book suggestions and relationships
- **Balanced data** ensuring effective algorithm testing

## 🛠️ Technology Stack

**Frontend:**

- React.js 18+ with Hooks
- Tailwind CSS for styling
- React Router for navigation
- Context API for state management

**Backend:**

- Node.js with Express.js framework
- MongoDB with Mongoose ODM
- JWT for authentication
- bcrypt for password security

**ML Service:**

- Python with FastAPI
- NumPy for numerical computations
- scikit-learn for similarity calculations

## 🔐 Demo Credentials

```
Email: mia@example.com | Password: demo123
Email: jack@example.com | Password: demo123
Email: adam@example.com | Password: demo123
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Built with ❤️ for book lovers and recommendation system enthusiasts**

4. Seed the database:

   ```bash
   npm run seed
   ```

5. Start the server:
   ```bash
   npm start
   ```
   Server runs on http://localhost:5000

### Recommendation Service Setup

1. Navigate to recommendation service directory:

   ```bash
   cd recommendation-service
   ```

2. Install Python dependencies:

   ```bash
   pip install -r requirements.txt
   ```

3. Start the service:

   ```bash
   python main.py
   ```

   Service runs on http://localhost:8000

4. Run tests:
   ```bash
   python test_scoring.py
   ```

### Frontend Setup

1. Navigate to frontend directory:

   ```bash
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```
   App runs on http://localhost:3000

## API Endpoints

### Authentication

- `POST /api/auth/signup` - Create new user account
- `POST /api/auth/login` - Login user

### Users

- `GET /api/users/me` - Get current user profile
- `PUT /api/users/me` - Update user profile
- `POST /api/users/me/friends` - Add friend
- `POST /api/users/:email/friends/suggest` - Suggest book to friend

### Books

- `GET /api/books` - Search/filter books
- `GET /api/books/:bookid` - Get book details
- `PUT /api/books/:bookid/saves` - Save/unsave book
- `POST /api/books/:bookid/reviews` - Add/update review

### Recommendations

- `GET /api/recommendations` - Get personalized recommendations

## Recommendation Algorithm

The system uses a weighted scoring approach:

- **Category Similarity (7/12)**: Cosine similarity between user preferences and book categories
- **Friend Interests (3/12)**: Boost from friend suggestions
- **Most Saved (1/12)**: Normalized popularity by save count
- **Highest Rated (1/12)**: Normalized average rating

Returns exactly 12 unique recommendations, deterministically ranked.

## Database Schema

### Users Collection

- User profile, authentication, friends list
- Embedded reviews and saved books
- Friend suggestions within friendship documents

### Books Collection

- Book metadata from Google Books API
- Embedded ratings/reviews
- Category tags and save counts

## Technologies Used

- **Backend**: Node.js, Express, Mongoose, JWT, bcrypt
- **Frontend**: React, React Router, PropTypes
- **Recommendation**: Python, FastAPI, NumPy
- **Database**: MongoDB
- **Styling**: CSS with utility classes

## Development Guidelines

- Keep code simple and readable (KISS principle)
- Use clear naming conventions
- Validate inputs at API boundaries
- Secure user data (hash passwords, JWT auth)
- Use environment variables for configuration
- Write unit tests for core recommendation logic
- Make small, focused commits

## Contributing

1. Fork the repository
2. Create a feature branch
3. Follow the coding guidelines in `.github/copilot-instructions.md`
4. Add tests for new functionality
5. Submit a pull request

## License

This project is licensed under the MIT License.
