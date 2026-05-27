from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    password_hash = Column(String)
    city = Column(String)
    company = Column(String, nullable=True)
    college = Column(String, nullable=True)
    joining_date = Column(String, nullable=True)
    budget_min = Column(Integer, default=5000)
    budget_max = Column(Integer, default=25000)
    room_status = Column(String) # 'have_room' or 'looking'
    is_verified = Column(Boolean, default=False)
    is_onboarded = Column(Boolean, default=False)
    
    preferences = relationship("Preference", back_populates="user", uselist=False)

class Preference(Base):
    __tablename__ = "preferences"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    sleep_time = Column(String) # 'early', 'late'
    cleanliness = Column(Integer) # 1-5
    food_pref = Column(String) # 'veg', 'non-veg', 'any'
    guests_allowed = Column(Boolean)
    smoker = Column(Boolean)

    user = relationship("User", back_populates="preferences")

class Match(Base):
    __tablename__ = "matches"

    id = Column(Integer, primary_key=True, index=True)
    user1_id = Column(Integer, ForeignKey("users.id"))
    user2_id = Column(Integer, ForeignKey("users.id"))
    compatibility_score = Column(Integer) # 0-100
    explanation = Column(String)
    status = Column(String, default="pending") # 'pending', 'accepted', 'rejected'
    created_at = Column(DateTime, default=datetime.utcnow)

class Connection(Base):
    __tablename__ = "connections"

    id = Column(Integer, primary_key=True, index=True)
    sender_id = Column(Integer, ForeignKey("users.id"), index=True)
    receiver_id = Column(Integer, ForeignKey("users.id"), index=True)
    status = Column(String, default="pending")  # pending | connected | declined
    created_at = Column(DateTime, default=datetime.utcnow)

class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    sender_id = Column(Integer, ForeignKey("users.id"), index=True)
    receiver_id = Column(Integer, ForeignKey("users.id"), index=True)
    message = Column(Text)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
