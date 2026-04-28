from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class UserCreate(BaseModel):
    full_name: str
    college_email: str
    student_id: str
    phone: Optional[str] = None
    password: str

class UserLogin(BaseModel):
    college_email: str
    password: str

class UserResponse(BaseModel):
    id: str
    full_name: str
    college_email: str
    student_id: str

    class Config:
        from_attributes = True

class LostItemCreate(BaseModel):
    category: str
    description: Optional[str] = None
    color: Optional[str] = None
    brand: Optional[str] = None
    location: str
    lost_at: datetime
    secret_identifier: Optional[str] = None

class FoundItemCreate(BaseModel):
    category: str
    description: Optional[str] = None
    location: str
    found_at: datetime

class Token(BaseModel):
    access_token: str
    token_type: str