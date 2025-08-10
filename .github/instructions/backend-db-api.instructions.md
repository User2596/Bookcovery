# Backend (DB & REST API) Instructions

**Project Title:** Book Recommendation System  
**Objective:** Implement database schema and a clear REST API to support the MERN frontend and Python recommendation service. Keep models and endpoints simple and well-documented.

---

## Stack

- MongoDB (document DB)
- Node.js + Express for REST API
- Mongoose for models & validation
- Auth: JWT (stateless)
- Passwords: bcrypt
- Recommendation engine: separate Python service (communicates via HTTP)

---

## Database design (documents)

### User (collection: users)

```
{
  _id: ObjectId,
  name: String,
  email: String, // unique
  bio: String,
  passwordHash: String,
  created: Date,
  lastLoggedIn: Date,
  friends: [
    {
      email: String,
      friendSince: Date,
      suggestedBooks: [
        { bookid: String, thumbnail: String, name: String }
      ]
    }
  ],
  reviews: [
    {
      bookid: String,
      thumbnail: String,
      name: String,
      rating: Number, // 1-5
      review: String | null,
      created: Date
    }
  ],
  saved: [
    {
      bookid: String,
      thumbnail: String,
      name: String,
      savedAt: Date
    }
  ]
}
```

### Book (collection: books)

```
{
  _id: ObjectId,
  bookid: String, // Google Books API id (unique)
  thumbnail: String, // seed: url link
  name: String,
  description: String,
  categories: [String],
  ratings: [
    {
      id: ObjectId, // rating doc id
      username: String,
      useremail: String,
      rating: Number, // 1-5
      review: String | null,
      created: Date
    }
  ],
  savesCount: Number
}
```
