from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class PreferenceBase(BaseModel):
    sleep_time: str
    cleanliness: int
    food_pref: str
    guests_allowed: bool
    smoker: bool

class UserUpdate(BaseModel):
    city: Optional[str] = None
    company: Optional[str] = None
    college: Optional[str] = None
    joining_date: Optional[str] = None
    budget_min: Optional[int] = None
    budget_max: Optional[int] = None
    room_status: Optional[str] = None
    preferences: Optional[PreferenceBase] = None

class PreferenceResponse(PreferenceBase):
    id: int
    user_id: int
    
    class Config:
        from_attributes = True

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    city: Optional[str]
    company: Optional[str]
    college: Optional[str]
    joining_date: Optional[str]
    budget_min: Optional[int]
    budget_max: Optional[int]
    room_status: Optional[str]
    is_verified: bool
    preferences: Optional[PreferenceResponse]

    class Config:
        from_attributes = True

class MatchResponse(BaseModel):
    id: int
    user1_id: int
    user2_id: int
    compatibility_score: int
    explanation: str
    status: str
    created_at: datetime
    matched_user: Optional[UserResponse] = None

    class Config:
        from_attributes = True
