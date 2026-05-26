# RoomMate AI

RoomMate AI is an intelligent roommate matching platform that uses AI to analyze compatibility based on user preferences, lifestyle habits, and budget.

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS v4, Lucide React
- **Backend:** FastAPI, PostgreSQL, SQLAlchemy, Pydantic
- **AI Integration:** Agno, Groq
- **Authentication:** JWT, bcrypt

## Recent Updates & Bug Fixes

### Frontend Improvements
- **Tailwind CSS v4 Migration:** Upgraded the frontend to utilize the latest Tailwind v4 engine using the `@tailwindcss/vite` plugin.
- **Unified Color Theme:** Overhauled the UI styling to use a consistent `#1D9E75` green theme across all components, buttons, and icons.
- **Class-based Dark Mode:** Implemented a robust Dark/Light mode toggle that correctly respects user preferences and saves to `localStorage`, powered by Tailwind's `@custom-variant dark`.

### Backend & Infrastructure Fixes
- **Docker Setup:** Resolved frozen Docker daemon issues blocking the PostgreSQL database container.
- **FastAPI Imports:** Fixed relative vs. absolute import crashing errors (`attempted relative import beyond top-level package`) across core backend files and API routers.
- **OAuth2 Authentication:** Updated the login route to correctly consume `OAuth2PasswordRequestForm` data instead of raw JSON, enabling seamless frontend-to-backend authentication.
- **Dependency Resolutions:** 
  - Upgraded the `groq` SDK for compatibility with the newer `agno` version.
  - Fixed a critical `500 Internal Server Error` during signup by downgrading `bcrypt` to version `3.2.2`, circumventing a known incompatibility with `passlib`.
  - Added the missing `email-validator` package to ensure Pydantic email schemas function correctly.
- **Git Hygiene:** Added comprehensive `.gitignore` filtering to protect API keys (`.env`) and prevent pushing heavy local environments (`venv/`, `node_modules/`).

## Getting Started

### Backend
1. Navigate to the `backend` directory.
2. Create and activate a virtual environment (`python -m venv venv`).
3. Install dependencies: `pip install -r requirements.txt`.
4. Ensure Docker is running with your Postgres container: `docker-compose up -d`.
5. Run the server: `uvicorn main:app --reload`.

### Frontend
1. Navigate to the `frontend` directory.
2. Install dependencies: `npm install`.
3. Start the dev server: `npm run dev`.
