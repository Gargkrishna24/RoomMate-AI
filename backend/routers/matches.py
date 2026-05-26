from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import models, schemas, auth, database, matcher

router = APIRouter(prefix="/matches", tags=["matches"])

@router.get("/", response_model=List[schemas.MatchResponse])
def get_matches(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    matches = db.query(models.Match).filter(
        (models.Match.user1_id == current_user.id) | (models.Match.user2_id == current_user.id)
    ).all()
    
    response = []
    for m in matches:
        other_user_id = m.user2_id if m.user1_id == current_user.id else m.user1_id
        other_user = db.query(models.User).filter(models.User.id == other_user_id).first()
        
        match_dict = m.__dict__.copy()
        match_dict["matched_user"] = other_user
        response.append(match_dict)
        
    return response

@router.post("/generate")
def generate_matches(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    if not current_user.preferences:
        raise HTTPException(status_code=400, detail="Complete your preferences first")
        
    # Find potential matches (e.g., in the same city, opposite room status)
    query = db.query(models.User).filter(models.User.id != current_user.id)
    
    if current_user.city:
        query = query.filter(models.User.city == current_user.city)
        
    if current_user.room_status == 'have_room':
        query = query.filter(models.User.room_status == 'looking')
    elif current_user.room_status == 'looking':
        # Can match with 'have_room' or 'looking'
        pass
        
    potential_users = query.all()
    
    new_matches = []
    for user in potential_users:
        if not user.preferences:
            continue
            
        # Check if match already exists
        existing = db.query(models.Match).filter(
            ((models.Match.user1_id == current_user.id) & (models.Match.user2_id == user.id)) |
            ((models.Match.user1_id == user.id) & (models.Match.user2_id == current_user.id))
        ).first()
        
        if existing:
            continue
            
        # Get AI match score and explanation
        match_result = matcher.get_ai_match(current_user, current_user.preferences, user, user.preferences)
        
        new_match = models.Match(
            user1_id=current_user.id,
            user2_id=user.id,
            compatibility_score=match_result.score,
            explanation=match_result.explanation
        )
        db.add(new_match)
        new_matches.append(new_match)
        
    db.commit()
    return {"message": f"Generated {len(new_matches)} new matches."}
