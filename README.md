# 🎓 Personalized Learning System

A **production-ready hackathon-level MERN full-stack application** with AI assistant, JWT authentication, progress tracking, gamification, and personalized recommendations.

## 🚀 Tech Stack
- **Frontend**: React (Vite) + Tailwind CSS v4 + React Router
- **Backend**: Node.js + Express.js + MongoDB + Mongoose
- **Auth**: JWT tokens stored in HTTP-only cookies
- **AI**: Smart built-in knowledge base (BCA, DSA, Web Dev, AI/ML, Interview Prep)

## 📁 Project Structure
```
learning system/
├── server/          # Express backend
│   ├── config/      # MongoDB connection
│   ├── models/      # Mongoose models (User, Course, Progress, Note, ChatHistory)
│   ├── routes/      # API routes
│   ├── controllers/ # Business logic
│   ├── middleware/  # JWT auth, error handler
│   └── scripts/     # DB seeder
└── client/          # Vite + React frontend
    └── src/
        ├── pages/       # All page components
        ├── components/  # Reusable components
        ├── context/     # Auth + Theme context
        └── services/    # Axios API client
```

## ⚡ Quick Start

### Prerequisites
- Node.js v18+
- MongoDB running locally on port 27017

### 1. Start MongoDB
```bash
mongod
```

### 2. Setup Backend
```bash
cd server
npm install
npm run seed        # Seed 18+ courses
npm run dev         # Start on http://localhost:5000
```

### 3. Setup Frontend
```bash
cd client
npm install
npm run dev         # Start on http://localhost:5173
```

### 4. Open Browser
Navigate to **http://localhost:5173** and create an account!

## 🎯 Features
- ✅ JWT Authentication (HTTP-only cookies)
- ✅ 18+ curated courses (BCA, Web Dev, DSA, AI/ML)
- ✅ YouTube video player with progress tracking
- ✅ Smart recommendations based on interests
- ✅ AI Assistant with domain expertise
- ✅ Gamification (badges, points, daily streaks)
- ✅ Dark/Light mode toggle
- ✅ Notes system per video
- ✅ Bookmark courses
- ✅ Analytics dashboard with circular progress chart
- ✅ Search + filter courses
- ✅ Responsive mobile-first design

## 📡 API Endpoints
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Current user |
| GET | `/api/courses` | All courses (search/filter) |
| GET | `/api/courses/recommended` | Smart recommendations |
| GET | `/api/courses/:id` | Course detail |
| GET | `/api/progress` | All user progress |
| POST | `/api/progress/update` | Mark video complete |
| GET | `/api/progress/analytics` | Dashboard analytics |
| GET | `/api/notes/:courseId` | Get notes |
| POST | `/api/notes` | Create note |
| POST | `/api/ai/chat` | AI chat |
