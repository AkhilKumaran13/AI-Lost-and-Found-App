# FOUND — AI-Powered Campus Lost & Found App

[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org)
[![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=flat-square&logo=pytorch&logoColor=white)](https://pytorch.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL+pgvector-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://github.com/pgvector/pgvector)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com)
[![Python](https://img.shields.io/badge/Python_3.11+-3776AB?style=flat-square&logo=python&logoColor=white)](https://python.org)

A campus platform that automatically matches lost and found items using AI — with ownership verification and in-app messaging to coordinate safe handovers.

---

## Table of Contents

- [About the Project](#about-the-project)
- [How the AI Matcher Works](#how-the-ai-matcher-works)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)

---

## About the Project

University students lose items every day — earphones, keys, IDs, bags, and laptops. Current solutions like WhatsApp groups and notice boards are slow and disorganized.

**FOUND** automates this process:

1. A student reports a **lost item** with a photo, description, and a private *secret identifier* (e.g. a sticker or engraving only the owner knows).
2. When someone reports a **found item**, the AI immediately compares it against all active lost items.
3. If the similarity score is high enough, the lost item owner gets a **notification**.
4. The owner verifies their identity by answering the secret identifier question.
5. Once verified, a **direct chat** opens between the finder and owner to arrange a campus handover.

---

## How the AI Matcher Works

When a found item is submitted, a background worker scores it against every active lost item using a weighted formula:

```
Score = 0.50 × Image Similarity
      + 0.30 × Text Similarity
      + 0.10 × Location Match
      + 0.10 × Time Decay
      + 0.15  Category Bonus (if categories match exactly)

Capped at 1.0. Matches with score >= 0.35 trigger a notification.
```

| Factor | Weight | Method |
|---|---|---|
| Image Similarity | 50% | OpenAI CLIP `ViT-B/32` — 512-dim cosine similarity |
| Text Similarity | 30% | Sentence Transformers `all-MiniLM-L6-v2` — 384-dim cosine similarity |
| Location Match | 10% | Keyword token overlap (e.g. "Library 2F") |
| Time Decay | 10% | Exponential decay based on hours between lost and found |
| Category Bonus | +15% | Applied when both items share the same category |

---

## Tech Stack

**Frontend**
- React 19 with React Router v7
- Axios for API requests with JWT interceptors
- Lucide React for icons
- React Hot Toast for notifications

**Backend**
- FastAPI with Uvicorn
- SQLAlchemy 2.0 ORM
- PyTorch + OpenAI CLIP (image embeddings)
- Sentence Transformers (text embeddings)
- python-jose (JWT auth) + Passlib bcrypt

**Database & Storage**
- PostgreSQL with `pgvector` extension for vector similarity
- Supabase Storage for item images

---

## Project Structure

```
found-app/
├── backend/
│   ├── main.py            # FastAPI app setup and CORS
│   ├── database.py        # SQLAlchemy engine and session
│   ├── ai_engine.py       # CLIP and Sentence Transformer embedding logic
│   ├── matcher.py         # AI scoring algorithm and background matching task
│   ├── storage.py         # Supabase image upload
│   ├── requirements.txt   # Python dependencies
│   ├── .env.example       # Environment variable template
│   ├── models/
│   │   └── models.py      # Database table definitions
│   ├── schemas/
│   │   └── schemas.py     # Pydantic request/response schemas
│   └── routers/
│       ├── auth.py        # Register, login, profile endpoints
│       ├── items.py       # Lost/found reports, matching, verification
│       └── chat.py        # Match messaging endpoints
└── frontend/
    └── src/
        ├── App.js         # Route definitions and auth guards
        ├── api/api.js     # Axios client and all API calls
        ├── components/    # BottomNav and shared components
        └── pages/         # Login, Register, Dashboard, ReportLost,
                           # ReportFound, Notifications, MyItems,
                           # Profile, Verify, Chat
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- Python 3.10 or 3.11
- A PostgreSQL database with `pgvector` enabled (Supabase free tier works great)

### 1. Clone the repository

```bash
git clone https://github.com/AkhilKumaran13/AI-Lost-and-Found-App.git
cd AI-Lost-and-Found-App
```

### 2. Enable pgvector on your database

Run this once in your PostgreSQL database (or Supabase SQL Editor):

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

Also create a **public** Supabase Storage bucket named `found-images`.

### 3. Set up the backend

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
.\venv\Scripts\Activate.ps1

# Activate (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create your .env file
cp .env.example .env

# Start the server
uvicorn main:app --reload --port 8000
```

API docs will be at `http://localhost:8000/docs`

### 4. Set up the frontend

```bash
cd frontend
npm install
npm start
```

App will open at `http://localhost:3000`

---

## Environment Variables

Create a `backend/.env` file using `backend/.env.example` as a template:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (must have pgvector enabled) |
| `SECRET_KEY` | Random secret used to sign JWT tokens |
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_KEY` | Supabase anon/public API key |

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new student account |
| POST | `/auth/login` | Login and receive a JWT token |
| GET | `/auth/me` | Get current user profile |

### Items
| Method | Endpoint | Description |
|---|---|---|
| POST | `/items/lost` | Report a lost item (with optional image) |
| POST | `/items/found` | Report a found item (triggers AI matching) |
| GET | `/items/lost` | View your reported lost items |
| GET | `/items/found` | View your reported found items |
| GET | `/items/matches` | View matches for your items |
| GET | `/items/notifications` | View your notifications |
| PATCH | `/items/notifications/{id}/read` | Mark a notification as read |
| POST | `/items/verify/{match_id}` | Submit secret identifier to verify ownership |
| POST | `/items/handover/{match_id}/accept` | Accept handover and close the item |
| POST | `/items/handover/{match_id}/decline` | Decline the claim |

### Chat
| Method | Endpoint | Description |
|---|---|---|
| GET | `/chat/{match_id}` | Get messages for a verified match |
| POST | `/chat/send` | Send a message in a match chat |

---

## License

MIT License — feel free to use and build on this project.
