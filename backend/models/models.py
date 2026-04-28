from sqlalchemy import Column, String, Float, DateTime, Boolean, Text, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from pgvector.sqlalchemy import Vector
from database import Base
import uuid
from datetime import datetime

class User(Base):
    __tablename__ = "users"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    full_name = Column(String, nullable=False)
    college_email = Column(String, unique=True, nullable=False)
    student_id = Column(String, unique=True, nullable=False)
    phone = Column(String)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    lost_items = relationship("LostItem", back_populates="owner")
    found_items = relationship("FoundItem", back_populates="finder")

class LostItem(Base):
    __tablename__ = "lost_items"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    category = Column(String, nullable=False)
    description = Column(Text)
    color = Column(String)
    brand = Column(String)
    location = Column(String)
    lost_at = Column(DateTime)
    secret_identifier = Column(String)
    image_url = Column(String)
    image_embedding = Column(Vector(512), nullable=True)
    text_embedding = Column(Vector(384), nullable=True)
    status = Column(String, default="active")
    created_at = Column(DateTime, default=datetime.utcnow)

    owner = relationship("User", back_populates="lost_items")

class FoundItem(Base):
    __tablename__ = "found_items"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    finder_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    category = Column(String)
    description = Column(Text)
    location = Column(String)
    found_at = Column(DateTime)
    image_url = Column(String)
    image_embedding = Column(Vector(512), nullable=True)
    text_embedding = Column(Vector(384), nullable=True)
    status = Column(String, default="active")
    created_at = Column(DateTime, default=datetime.utcnow)

    finder = relationship("User", back_populates="found_items")

class Match(Base):
    __tablename__ = "matches"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    lost_item_id = Column(UUID(as_uuid=True), ForeignKey("lost_items.id"))
    found_item_id = Column(UUID(as_uuid=True), ForeignKey("found_items.id"))
    match_score = Column(Float)
    status = Column(String, default="pending")
    matched_at = Column(DateTime, default=datetime.utcnow)

class Notification(Base):
    __tablename__ = "notifications"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    match_id = Column(UUID(as_uuid=True), ForeignKey("matches.id"))
    message = Column(Text)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class Chat(Base):
    __tablename__ = "chats"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    match_id = Column(UUID(as_uuid=True), ForeignKey("matches.id"))
    sender_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    message = Column(Text, nullable=False)
    sent_at = Column(DateTime, default=datetime.utcnow)
    is_read = Column(Boolean, default=False)