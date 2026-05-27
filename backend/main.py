from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import init_db
from routers import auth, users, matches
from routers import connections, messages

app = FastAPI(title="RoommateMatch AI Backend")

@app.on_event("startup")
def _startup():
    init_db()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, set this to the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(matches.router)
app.include_router(connections.router)
app.include_router(messages.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to RoommateMatch AI API"}
