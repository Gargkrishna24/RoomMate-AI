from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from typing import List, Optional

import models, schemas, auth, database

router = APIRouter(prefix="/messages", tags=["messages"])


@router.get("", response_model=List[schemas.MessageResponse])
def get_messages(
    with_user_id: int,
    mark_read: bool = True,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    # Only allow messages with users you are connected with
    is_connected = (
        db.query(models.Connection)
        .filter(
            models.Connection.status == "connected",
            or_(
                and_(models.Connection.sender_id == current_user.id, models.Connection.receiver_id == with_user_id),
                and_(models.Connection.sender_id == with_user_id, models.Connection.receiver_id == current_user.id),
            ),
        )
        .first()
    )
    if not is_connected:
        raise HTTPException(status_code=403, detail="Not connected to this user")

    msgs = (
        db.query(models.Message)
        .filter(
            or_(
                and_(models.Message.sender_id == current_user.id, models.Message.receiver_id == with_user_id),
                and_(models.Message.sender_id == with_user_id, models.Message.receiver_id == current_user.id),
            )
        )
        .order_by(models.Message.created_at.asc())
        .all()
    )

    if mark_read and msgs:
        db.query(models.Message).filter(
            models.Message.sender_id == with_user_id,
            models.Message.receiver_id == current_user.id,
            models.Message.is_read == False,  # noqa: E712
        ).update({"is_read": True})
        db.commit()

    return msgs


@router.post("", response_model=schemas.MessageResponse)
def send_message(
    body: schemas.MessageCreate,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    if body.receiver_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot message yourself")
    if not body.message or not body.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    # Only allow sending to connected users
    is_connected = (
        db.query(models.Connection)
        .filter(
            models.Connection.status == "connected",
            or_(
                and_(models.Connection.sender_id == current_user.id, models.Connection.receiver_id == body.receiver_id),
                and_(models.Connection.sender_id == body.receiver_id, models.Connection.receiver_id == current_user.id),
            ),
        )
        .first()
    )
    if not is_connected:
        raise HTTPException(status_code=403, detail="Not connected to this user")

    msg = models.Message(sender_id=current_user.id, receiver_id=body.receiver_id, message=body.message.strip())
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg

