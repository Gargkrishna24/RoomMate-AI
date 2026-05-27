import os
from sqlalchemy import create_engine
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv

load_dotenv()

_DEFAULT_SQLITE_URL = "sqlite:///./roommateai.db"
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL") or _DEFAULT_SQLITE_URL

def _connect_args_for(url: str):
    if url.startswith("sqlite"):
        return {"check_same_thread": False}
    return {}

def _make_engine(url: str):
    return create_engine(url, connect_args=_connect_args_for(url))

engine = _make_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def init_db():
    global engine, SessionLocal
    try:
        # Ensure DB is reachable before creating tables.
        with engine.connect():
            pass
    except OperationalError:
        # If Postgres isn't running but DATABASE_URL points to it, fall back to SQLite
        # so the API can still boot in local/dev.
        if SQLALCHEMY_DATABASE_URL.startswith("postgres"):
            engine = _make_engine(_DEFAULT_SQLITE_URL)
            SessionLocal.configure(bind=engine)
    Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
