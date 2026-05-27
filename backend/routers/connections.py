from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from typing import List

import models, schemas, auth, database

router = APIRouter(prefix="/connections", tags=["connections"])


@router.post("", response_model=schemas.ConnectionResponse)
def create_connection(
    body: schemas.ConnectionCreate,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    if body.receiver_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot connect to yourself")

    receiver = db.query(models.User).filter(models.User.id == body.receiver_id).first()
    if not receiver:
        raise HTTPException(status_code=404, detail="Receiver not found")

    # If there is already a connection between these users, return it.
    existing = (
        db.query(models.Connection)
        .filter(
            or_(
                and_(
                    models.Connection.sender_id == current_user.id,
                    models.Connection.receiver_id == body.receiver_id,
                ),
                and_(
                    models.Connection.sender_id == body.receiver_id,
                    models.Connection.receiver_id == current_user.id,
                ),
            )
        )
        .order_by(models.Connection.created_at.desc())
        .first()
    )
    if existing:
        return existing

    conn = models.Connection(sender_id=current_user.id, receiver_id=body.receiver_id, status="pending")
    db.add(conn)
    db.commit()
    db.refresh(conn)
    return conn


@router.get("/incoming", response_model=List[schemas.ConnectionResponse])
def incoming_requests(
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    reqs = (
        db.query(models.Connection)
        .filter(models.Connection.receiver_id == current_user.id, models.Connection.status == "pending")
        .order_by(models.Connection.created_at.desc())
        .all()
    )
    # Attach sender for UI
    for r in reqs:
        r.sender = db.query(models.User).filter(models.User.id == r.sender_id).first()
    return reqs


@router.get("/connected", response_model=List[schemas.UserResponse])
def connected_users(
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    rows = (
        db.query(models.Connection)
        .filter(
            models.Connection.status == "connected",
            or_(models.Connection.sender_id == current_user.id, models.Connection.receiver_id == current_user.id),
        )
        .order_by(models.Connection.created_at.desc())
        .all()
    )

    other_ids = []
    for r in rows:
        other_ids.append(r.receiver_id if r.sender_id == current_user.id else r.sender_id)

    if not other_ids:
        return []

    users = db.query(models.User).filter(models.User.id.in_(other_ids)).all()
    # Preserve connection order
    order = {uid: i for i, uid in enumerate(other_ids)}
    users.sort(key=lambda u: order.get(u.id, 10**9))
    return users


@router.post("/{connection_id}/accept", response_model=schemas.ConnectionResponse)
def accept_request(
    connection_id: int,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    conn = db.query(models.Connection).filter(models.Connection.id == connection_id).first()
    if not conn:
        raise HTTPException(status_code=404, detail="Connection not found")
    if conn.receiver_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed")
    if conn.status != "pending":
        return conn

    conn.status = "connected"
    db.commit()
    db.refresh(conn)
    return conn


@router.post("/{connection_id}/decline", response_model=schemas.ConnectionResponse)
def decline_request(
    connection_id: int,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    conn = db.query(models.Connection).filter(models.Connection.id == connection_id).first()
    if not conn:
        raise HTTPException(status_code=404, detail="Connection not found")
    if conn.receiver_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed")

    conn.status = "declined"
    db.commit()
    db.refresh(conn)
    return conn


@router.get("/notifications/count")
def notification_count(
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    pending = (
        db.query(models.Connection)
        .filter(models.Connection.receiver_id == current_user.id, models.Connection.status == "pending")
        .count()
    )
    unread = (
        db.query(models.Message)
        .filter(models.Message.receiver_id == current_user.id, models.Message.is_read == False)  # noqa: E712
        .count()
    )
    return {"pending_connections": pending, "unread_messages": unread, "total": pending + unread}

