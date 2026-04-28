from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, BackgroundTasks
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from database import get_db
from models.models import LostItem, FoundItem, Match, Notification
from jose import jwt
from fastapi.security import OAuth2PasswordBearer
from storage import upload_image
from ai_engine import get_image_embedding, get_text_embedding
from matcher import run_matching_for_found_item
from datetime import datetime
import os
import uuid
from typing import Optional

router = APIRouter(prefix="/items", tags=["Items"])

SECRET_KEY = os.getenv("SECRET_KEY", "mysecretkey123456789")
ALGORITHM = "HS256"
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload.get("sub")
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

@router.post("/lost")
async def report_lost_item(
    background_tasks: BackgroundTasks,
    category: str = Form(...),
    description: str = Form(...),
    color: str = Form(""),
    brand: str = Form(""),
    location: str = Form(...),
    lost_at: str = Form(...),
    secret_identifier: str = Form(""),
    image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user)
):
    image_url = None
    image_embedding = None
    if image and image.filename:
        contents = await image.read()
        image_url = upload_image(contents, image.filename)
        image_embedding = get_image_embedding(contents)
    full_text = f"{category} {description} {color} {brand}".strip()
    text_embedding = get_text_embedding(full_text)

    try:
        parsed_lost_at = datetime.fromisoformat(lost_at)
    except ValueError:
        raise HTTPException(status_code=400, detail="Please enter a valid lost date and time")

    new_item = LostItem(
        id=uuid.uuid4(),
        user_id=uuid.UUID(user_id),
        category=category,
        description=description,
        color=color,
        brand=brand,
        location=location,
        lost_at=parsed_lost_at,
        secret_identifier=secret_identifier,
        image_url=image_url,
        image_embedding=image_embedding,
        text_embedding=text_embedding,
        status="active"
    )

    try:
        db.add(new_item)
        db.commit()
        db.refresh(new_item)
    except SQLAlchemyError as e:
        db.rollback()
        print(f"Lost item database error: {e}")
        raise HTTPException(status_code=500, detail="Could not save the lost item. Please try again.")

    return {
        "message": "Lost item reported successfully",
        "id": str(new_item.id),
        "embeddings_generated": image_embedding is not None
    }

@router.post("/found")
async def upload_found_item(
    background_tasks: BackgroundTasks,
    category: str = Form(...),
    description: str = Form(...),
    location: str = Form(...),
    found_at: str = Form(...),
    image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user)
):
    image_url = None
    image_embedding = None
    if image and image.filename:
        contents = await image.read()
        image_url = upload_image(contents, image.filename)
        image_embedding = get_image_embedding(contents)
    full_text = f"{category} {description}".strip()
    text_embedding = get_text_embedding(full_text)

    try:
        parsed_found_at = datetime.fromisoformat(found_at)
    except ValueError:
        raise HTTPException(status_code=400, detail="Please enter a valid found date and time")

    new_item = FoundItem(
        id=uuid.uuid4(),
        finder_id=uuid.UUID(user_id),
        category=category,
        description=description,
        location=location,
        found_at=parsed_found_at,
        image_url=image_url,
        image_embedding=image_embedding,
        text_embedding=text_embedding,
        status="active"
    )

    try:
        db.add(new_item)
        db.commit()
        db.refresh(new_item)
    except SQLAlchemyError as e:
        db.rollback()
        print(f"Found item database error: {e}")
        raise HTTPException(status_code=500, detail="Could not save the found item. Please try again.")

    background_tasks.add_task(run_matching_for_found_item, str(new_item.id))
    return {
        "message": "Found item uploaded. AI matching started!",
        "id": str(new_item.id),
        "embeddings_generated": image_embedding is not None
    }

@router.get("/lost")
def get_lost_items(db: Session = Depends(get_db), user_id: str = Depends(get_current_user)):
    items = db.query(LostItem).filter(LostItem.user_id == uuid.UUID(user_id)).all()
    return [{"id": str(i.id), "category": i.category, "description": i.description, "location": i.location, "status": i.status, "lost_at": str(i.lost_at), "image_url": i.image_url} for i in items]

@router.get("/found")
def get_found_items(db: Session = Depends(get_db), user_id: str = Depends(get_current_user)):
    items = db.query(FoundItem).filter(FoundItem.finder_id == uuid.UUID(user_id)).all()
    return [{"id": str(i.id), "category": i.category, "description": i.description, "location": i.location, "status": i.status, "found_at": str(i.found_at), "image_url": i.image_url} for i in items]

@router.get("/matches")
def get_my_matches(db: Session = Depends(get_db), user_id: str = Depends(get_current_user)):
    lost_items = db.query(LostItem).filter(LostItem.user_id == uuid.UUID(user_id)).all()
    lost_ids = [i.id for i in lost_items]
    matches = db.query(Match).filter(Match.lost_item_id.in_(lost_ids)).all()
    return [{"id": str(m.id), "lost_item_id": str(m.lost_item_id), "found_item_id": str(m.found_item_id), "match_score": m.match_score, "status": m.status, "matched_at": str(m.matched_at)} for m in matches]

@router.get("/notifications")
def get_notifications(db: Session = Depends(get_db), user_id: str = Depends(get_current_user)):
    notifs = db.query(Notification).filter(
        Notification.user_id == uuid.UUID(user_id)
    ).order_by(Notification.created_at.desc()).all()

    result = []
    for n in notifs:
        match = db.query(Match).filter(Match.id == n.match_id).first()
        found_item = None
        lost_item = None
        is_finder = False
        is_owner = False
        item_category = None

        if match:
            found_item = db.query(FoundItem).filter(FoundItem.id == match.found_item_id).first()
            lost_item = db.query(LostItem).filter(LostItem.id == match.lost_item_id).first()
            if found_item:
                is_finder = str(found_item.finder_id) == user_id
            if lost_item:
                is_owner = str(lost_item.user_id) == user_id
                item_category = lost_item.category

        result.append({
            "id": str(n.id),
            "message": n.message,
            "is_read": n.is_read,
            "created_at": str(n.created_at),
            "match_id": str(n.match_id),
            "match_status": match.status if match else None,
            "is_finder": is_finder,
            "is_owner": is_owner,
            "can_verify": bool(match and match.status == "pending" and is_owner),
            "found_item_image_url": found_item.image_url if found_item else None,
            "found_item_description": found_item.description if found_item else None,
            "found_item_location": found_item.location if found_item else None,
            "item_category": item_category  # ← NEW: needed for Verify page
        })
    return result

@router.patch("/notifications/{notification_id}/read")
def mark_notification_read(notification_id: str, db: Session = Depends(get_db), user_id: str = Depends(get_current_user)):
    notif = db.query(Notification).filter(
        Notification.id == uuid.UUID(notification_id),
        Notification.user_id == uuid.UUID(user_id)
    ).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    notif.is_read = True
    db.commit()
    return {"message": "Marked as read"}

@router.post("/verify/{match_id}")
def verify_ownership(
    match_id: str,
    secret_identifier: str = Form(...),
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user)
):
    match = db.query(Match).filter(Match.id == uuid.UUID(match_id)).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")

    lost_item = db.query(LostItem).filter(LostItem.id == match.lost_item_id).first()
    if not lost_item:
        raise HTTPException(status_code=404, detail="Lost item not found")

    if str(lost_item.user_id) != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")

    claim_message = secret_identifier.strip()
    if not claim_message:
        raise HTTPException(status_code=400, detail="Please enter a verification message for the finder")

    match.status = "owner_verified"
    lost_item.status = "pending_handover"

    found_item = db.query(FoundItem).filter(FoundItem.id == match.found_item_id).first()
    if found_item:
        finder_notification = Notification(
            id=uuid.uuid4(),
            user_id=found_item.finder_id,
            match_id=match.id,
            message=(
                f"Someone is claiming the {lost_item.category} you found. "
                f"Their verification message is: \"{claim_message}\". "
                "Please review this message and accept or decline the handover request."
            ),
            is_read=False,
            created_at=datetime.utcnow()
        )
        db.add(finder_notification)

    db.commit()
    return {"message": "Your verification message was sent to the finder. They must accept before you can chat.", "match_id": match_id}

@router.post("/handover/{match_id}/accept")
def accept_handover(
    match_id: str,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user)
):
    match = db.query(Match).filter(Match.id == uuid.UUID(match_id)).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
    if match.status != "owner_verified":
        raise HTTPException(status_code=400, detail="This match is not awaiting handover acceptance")

    found_item = db.query(FoundItem).filter(FoundItem.id == match.found_item_id).first()
    if not found_item or str(found_item.finder_id) != user_id:
        raise HTTPException(status_code=403, detail="Only the finder can accept this handover")

    match.status = "confirmed"
    found_item.status = "handed_over"

    lost_item = db.query(LostItem).filter(LostItem.id == match.lost_item_id).first()
    if lost_item:
        lost_item.status = "recovered"
        owner_notification = Notification(
            id=uuid.uuid4(),
            user_id=lost_item.user_id,
            match_id=match.id,
            message=f"Great news! The finder accepted your handover request for your {lost_item.category}. You can now chat to arrange pickup.",
            is_read=False,
            created_at=datetime.utcnow()
        )
        db.add(owner_notification)

    db.commit()
    return {"message": "Handover accepted! Chat is now unlocked."}

@router.post("/handover/{match_id}/decline")
def decline_handover(
    match_id: str,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user)
):
    match = db.query(Match).filter(Match.id == uuid.UUID(match_id)).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
    if match.status != "owner_verified":
        raise HTTPException(status_code=400, detail="This match is not awaiting handover acceptance")

    found_item = db.query(FoundItem).filter(FoundItem.id == match.found_item_id).first()
    if not found_item or str(found_item.finder_id) != user_id:
        raise HTTPException(status_code=403, detail="Only the finder can decline this handover")

    match.status = "declined"

    lost_item = db.query(LostItem).filter(LostItem.id == match.lost_item_id).first()
    if lost_item:
        lost_item.status = "active"
        owner_notification = Notification(
            id=uuid.uuid4(),
            user_id=lost_item.user_id,
            match_id=match.id,
            message=f"Unfortunately the finder declined the handover request for your {lost_item.category}. Keep looking!",
            is_read=False,
            created_at=datetime.utcnow()
        )
        db.add(owner_notification)

    db.commit()
    return {"message": "Handover declined."}
