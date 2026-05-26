from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import auth, users, matches

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="RoommateMatch AI Backend")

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

@app.get("/")
def read_root():
    return {"message": "Welcome to RoommateMatch AI API"}
