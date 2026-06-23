# Scribe — Blog Platform

A full-stack blogging platform with user auth, post CRUD, comments, and likes.

## Stack
- **Backend**: Node.js + Express + SQLite (better-sqlite3) + JWT auth
- **Frontend**: React 18 + React Router v6

## Project Structure
```
scribe-blog/
├── backend/
│   ├── server.js           # Express entry point
│   ├── models/db.js        # SQLite setup & schema
│   ├── middleware/auth.js  # JWT middleware
│   └── routes/
│       ├── auth.js         # /api/auth/*
│       ├── posts.js        # /api/posts/*
│       └── comments.js     # /api/comments/*
├── frontend/
│   └── src/
│       ├── App.js          # Router + layout
│       ├── context/AuthContext.js
│       ├── components/Navbar.js
│       └── pages/
│           ├── Auth.js     # Login / register
│           ├── Feed.js     # Post listing
│           ├── PostDetail.js
│           └── Editor.js   # Create / edit post
└── README.md
```

## Setup & Run

### 1. Backend
```bash
cd backend
npm install
npm start       # runs on http://localhost:5000
# or: npm run dev  (with auto-reload via nodemon)
```

### 2. Frontend
```bash
cd frontend
npm install
npm start       # runs on http://localhost:3000
```

The frontend proxies `/api/*` requests to `localhost:5000` automatically (set in `package.json`).

## API Reference

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Login, returns JWT |
| GET  | /api/auth/me | Get current user (auth required) |

### Posts
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/posts | List all posts |
| GET | /api/posts/:id | Get single post |
| POST | /api/posts | Create post (auth) |
| PUT | /api/posts/:id | Update post (owner only) |
| DELETE | /api/posts/:id | Delete post (owner only) |
| POST | /api/posts/:id/like | Toggle like (auth) |
| GET | /api/posts/:id/liked | Check if liked (auth) |

### Comments
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/comments?post_id=X | Get comments for a post |
| POST | /api/comments | Add comment (auth) |
| DELETE | /api/comments/:id | Delete comment (owner only) |

## Environment Variables
Create `backend/.env` to override defaults:
```
PORT=5000
JWT_SECRET=your-secret-key-here
```

## Features
- ✅ User registration and login with bcrypt password hashing
- ✅ JWT authentication with 7-day expiry
- ✅ Create, edit, delete blog posts (author-only)
- ✅ Category tags on posts
- ✅ Like / unlike posts
- ✅ Comments with delete (owner-only)
- ✅ Persistent SQLite database (scribe.db auto-created)
- ✅ Protected routes on frontend

## Windows Note
This project uses `sqlite3` (not `better-sqlite3`) for full Windows compatibility — no C++ build tools or Visual Studio required.

Node.js v18+ recommended. Tested on Windows 10/11 with Node v18, v20, v22, and v24.
