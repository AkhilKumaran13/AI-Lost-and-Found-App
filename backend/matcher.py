from database import SessionLocal
from models.models import LostItem, FoundItem, Match, Notification
from datetime import datetime
import uuid
import math

def location_score(loc1: str, loc2: str) -> float:
    if not loc1 or not loc2:
        return 0.3
    loc1_words = set(loc1.lower().split())
    loc2_words = set(loc2.lower().split())
    common = loc1_words.intersection(loc2_words)
    if len(common) > 0:
        return 0.8 + (0.2 * len(common) / max(len(loc1_words), len(loc2_words)))
    return 0.2

def time_decay_score(lost_at: datetime, found_at: datetime) -> float:
    try:
        diff_hours = abs((found_at - lost_at).total_seconds()) / 3600
        return float(math.exp(-0.005 * diff_hours))
    except:
        return 0.5

def calculate_match_score(lost_item, found_item) -> dict:
    from ai_engine import cosine_similarity
    scores = {}

    # Image similarity (weight: 0.50)
    try:
        if lost_item.image_embedding is not None and found_item.image_embedding is not None:
            lost_img = list(lost_item.image_embedding)
            found_img = list(found_item.image_embedding)
            scores['image'] = cosine_similarity(lost_img, found_img)
        else:
            scores['image'] = 0.0
    except:
        scores['image'] = 0.0

    # Text similarity (weight: 0.30)
    try:
        if lost_item.text_embedding is not None and found_item.text_embedding is not None:
            lost_txt = list(lost_item.text_embedding)
            found_txt = list(found_item.text_embedding)
            scores['text'] = cosine_similarity(lost_txt, found_txt)
        else:
            scores['text'] = 0.0
    except:
        scores['text'] = 0.0

    # Location similarity (weight: 0.10)
    scores['location'] = location_score(
        lost_item.location, found_item.location
    )

    # Time decay (weight: 0.10)
    try:
        if lost_item.lost_at and found_item.found_at:
            scores['time'] = time_decay_score(
                lost_item.lost_at, found_item.found_at
            )
        else:
            scores['time'] = 0.5
    except:
        scores['time'] = 0.5

    # Category bonus
    category_match = 0.0
    try:
        if lost_item.category and found_item.category:
            if lost_item.category.lower() == found_item.category.lower():
                category_match = 0.15
    except:
        pass

    # Final weighted score
    final_score = (
        scores['image']    * 0.50 +
        scores['text']     * 0.30 +
        scores['location'] * 0.10 +
        scores['time']     * 0.10 +
        category_match
    )

    final_score = min(final_score, 1.0)

    return {
        'final': round(final_score, 4),
        'image': round(scores['image'], 4),
        'text': round(scores['text'], 4),
        'location': round(scores['location'], 4),
        'time': round(scores['time'], 4),
    }

def run_matching_for_found_item(found_item_id: str):
    db = SessionLocal()
    MATCH_THRESHOLD = 0.35

    try:
        found_item = db.query(FoundItem).filter(
            FoundItem.id == uuid.UUID(found_item_id)
        ).first()

        if not found_item:
            print(f"Found item {found_item_id} not found")
            return

        print(f"Running AI matching for found item: {found_item.category} at {found_item.location}")

        lost_items = db.query(LostItem).filter(
            LostItem.status == "active"
        ).all()

        print(f"Comparing against {len(lost_items)} active lost items...")

        matches_found = 0

        for lost_item in lost_items:
            scores = calculate_match_score(lost_item, found_item)
            final_score = scores['final']

            print(f"  Lost: {lost_item.category} → Score: {final_score:.2%}")
            print(f"    Image: {scores['image']:.2%} | Text: {scores['text']:.2%} | Location: {scores['location']:.2%} | Time: {scores['time']:.2%}")

            if final_score >= MATCH_THRESHOLD:
                existing = db.query(Match).filter(
                    Match.lost_item_id == lost_item.id,
                    Match.found_item_id == found_item.id
                ).first()

                if not existing:
                    match = Match(
                        id=uuid.uuid4(),
                        lost_item_id=lost_item.id,
                        found_item_id=found_item.id,
                        match_score=final_score,
                        status="pending",
                        matched_at=datetime.utcnow()
                    )
                    db.add(match)

                    notification = Notification(
                        id=uuid.uuid4(),
                        user_id=lost_item.user_id,
                        match_id=match.id,
                        message=f"AI found a {round(final_score*100)}% match for your lost {lost_item.category}! Tap to verify.",
                        is_read=False,
                        created_at=datetime.utcnow()
                    )
                    db.add(notification)
                    matches_found += 1
                    print(f"  ✓ Match saved! Score: {final_score:.2%}")

        db.commit()
        print(f"Matching complete. {matches_found} matches found.")

    except Exception as e:
        print(f"Matching error: {e}")
        db.rollback()
    finally:
        db.close()