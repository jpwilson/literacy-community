# Community for Literacy Leaders

A multi-level community platform that connects literacy leaders and school district administrators based on demographic data and shared problem statements.

## Features

- **Demographic Data Ingestion** - School district profiles with key metrics (size, FRL%, ESL%, district type)
- **Problem Statement Matching** - Pre-defined literacy challenges that members self-select
- **Member Search & Matching** - Find peers by demographic similarity and shared challenges, with computed match scores
- **Direct Messaging** - One-on-one conversations between matched members
- **Admin Moderation** - Staff can view all conversations, flag content, and enter conversations as moderators

## Tech Stack

- **Backend**: Django 4.2 + Django REST Framework
- **Frontend**: React 18 (Vite) + React Router + Axios
- **Database**: SQLite (development)
- **Messaging**: Django Channels (prepared for WebSocket upgrade)

## Setup

### Backend

```bash
cd backend

# Create and activate virtual environment
python3 -m venv venv
source venv/bin/activate   # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Seed sample data (districts, problem statements, test users)
python manage.py seed_data

# Start the server
python manage.py runserver
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server (proxies API requests to Django on :8000)
npm run dev
```

Then open http://localhost:5173

### Test Accounts

All test accounts use password: `testpass123`

| Username | Role | District |
|----------|------|----------|
| `maria_garcia` | Director of Literacy | Chicago Public Schools, IL |
| `james_wilson` | Curriculum Coordinator | Naperville CUSD 203, IL |
| `aisha_johnson` | Assistant Superintendent | Houston ISD, TX |
| `david_chen` | Literacy Coach Lead | Irvine USD, CA |
| `sarah_miller` | Reading Specialist Supervisor | Harlan County Schools, KY |
| `admin_user` | Platform Administrator | (admin/moderator account) |

## API Endpoints

### Auth
- `POST /api/auth/token/` - Obtain auth token
- `POST /api/members/register/` - Register new user

### Districts
- `GET /api/districts/` - List districts (filterable by state, type, size)

### Members
- `GET /api/members/profiles/` - List visible member profiles
- `GET /api/members/profiles/me/` - Current user's profile
- `PUT /api/members/profiles/me/` - Update profile
- `POST /api/members/profiles/me/problems/` - Update problem statement selections
- `GET /api/members/problems/` - List all problem statements

### Matching
- `GET /api/matching/` - Get match results (supports filters: district_type, min_students, max_students, problem_ids, min_score)

### Messaging
- `GET /api/messaging/conversations/` - List user's conversations
- `GET /api/messaging/conversations/{id}/messages/` - Get messages in a conversation
- `POST /api/messaging/send/` - Send a message (start new or continue existing conversation)
- `POST /api/messaging/conversations/{id}/read/` - Mark messages as read

### Moderation (admin only)
- `GET /api/moderation/conversations/` - List all conversations
- `GET /api/moderation/conversations/{id}/` - View conversation details
- `POST /api/moderation/conversations/{id}/flag/` - Flag/unflag conversation
- `POST /api/moderation/conversations/{id}/moderate/` - Send message as moderator

## Matching Algorithm

The matching engine computes a weighted similarity score between members:

1. **Demographic Similarity (40%)** - Normalized Euclidean distance across FRL%, ESL%, minority%, IEP%, plus log-scaled enrollment comparison and district type matching
2. **Problem Statement Overlap (60%)** - Jaccard similarity of selected literacy challenges

Results are sorted by overall score and capped at 50 results.
