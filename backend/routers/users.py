from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import models, schemas, auth, database

router = APIRouter(prefix="/users", tags=["users"])

@router.get("/me", response_model=schemas.UserResponse)
def get_current_user_profile(current_user: models.User = Depends(auth.get_current_user)):
    # auth.get_current_user eager-loads preferences so this returns full data
    return current_user

@router.put("/me", response_model=schemas.UserResponse)
def update_user_profile(
    user_update: schemas.UserUpdate, 
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    update_data = user_update.model_dump(exclude_unset=True)
    
    if "preferences" in update_data:
        pref_data = update_data.pop("preferences")
        if current_user.preferences:
            for key, value in pref_data.items():
                setattr(current_user.preferences, key, value)
        else:
            new_pref = models.Preference(**pref_data, user_id=current_user.id)
            db.add(new_pref)
            
    for key, value in update_data.items():
        setattr(current_user, key, value)
        
    current_user.is_onboarded = True
        
    db.commit()
    db.refresh(current_user)
    return current_user
