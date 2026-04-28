from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.models import Chat, Match, LostItem, FoundItem, User
from jose import jwt
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel
from datetime import datetime
import os, uuid

router = APIRouter(prefix="/chat", tags=["Chat"])
SECRET_KEY = os.getenv("SECRET_KEY", "mysecretkey123456789")
ALGORITHM = "HS256"
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload.get("sub")
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

class MessageCreate(BaseModel):
    match_id: str
    message: str

@router.post("/send")
def send_message(data: MessageCreate, db: Session = Depends(get_db), user_id: str = Depends(get_current_user)):
    match = db.query(Match).filter(Match.id == uuid.UUID(data.match_id)).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")

    # Only allow chat if finder has accepted (status = confirmed)
    if match.status != "confirmed":
        raise HTTPException(status_code=403, detail="Chat is locked. The finder must accept the handover request first.")

    # Make sure the sender is either the owner or the finder
    lost_item = db.query(LostItem).filter(LostItem.id == match.lost_item_id).first()
    found_item = db.query(FoundItem).filter(FoundItem.id == match.found_item_id).first()
    allowed_users = []
    if lost_item:
        allowed_users.append(str(lost_item.user_id))
    if found_item:
        allowed_users.append(str(found_item.finder_id))
    if user_id not in allowed_users:
        raise HTTPException(status_code=403, detail="You are not part of this match")

    new_msg = Chat(
        id=uuid.uuid4(),
        match_id=uuid.UUID(data.match_id),
        sender_id=uuid.UUID(user_id),
        message=data.message,
        sent_at=datetime.utcnow(),
        is_read=False
    )
    db.add(new_msg)
    db.commit()
    db.refresh(new_msg)
    return {
        "id": str(new_msg.id),
        "message": new_msg.message,
        "sent_at": str(new_msg.sent_at),
        "sender_id": str(new_msg.sender_id),
        "is_mine": True
    }

@router.get("/{match_id}")
def get_messages(match_id: str, db: Session = Depends(get_db), user_id: str = Depends(get_current_user)):
    match = db.query(Match).filter(Match.id == uuid.UUID(match_id)).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")

    # Make sure sender is part of this match
    lost_item = db.query(LostItem).filter(LostItem.id == match.lost_item_id).first()
    found_item = db.query(FoundItem).filter(FoundItem.id == match.found_item_id).first()
    allowed_users = []
    if lost_item:
        allowed_users.append(str(lost_item.user_id))
    if found_item:
        allowed_users.append(str(found_item.finder_id))
    if user_id not in allowed_users:
        raise HTTPException(status_code=403, detail="You are not part of this match")

    messages = db.query(Chat).filter(Chat.match_id == uuid.UUID(match_id)).order_by(Chat.sent_at.asc()).all()
    return [
        {
            "id": str(m.id),
            "message": m.message,
            "sent_at": str(m.sent_at),
            "sender_id": str(m.sender_id),
            "is_mine": str(m.sender_id) == user_id
        }
        for m in messages
    ]