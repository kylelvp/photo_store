"""Administrator access: identity check and one-time first-admin bootstrap."""

import logging
from datetime import datetime, timezone

from core.database import get_db
from dependencies.auth import get_current_user
from fastapi import APIRouter, Depends, HTTPException, status
from models.admin_members import AdminMembers
from schemas.auth import UserResponse
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/admin/access", tags=["admin-access"])


async def admin_count(db: AsyncSession) -> int:
    return int(await db.scalar(select(func.count()).select_from(AdminMembers)) or 0)


async def is_member(db: AsyncSession, user_id: str) -> bool:
    row = await db.scalar(select(AdminMembers).where(AdminMembers.member_sub == user_id))
    return row is not None


@router.get("/whoami")
async def whoami(
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Report whether the caller may use the operations console."""
    is_admin = current_user.role == "admin" or await is_member(db, current_user.id)
    total = await admin_count(db)
    return {
        "is_admin": is_admin,
        "can_claim": not is_admin and total == 0,
        "name": current_user.name or "",
        "email": current_user.email or "",
    }


@router.post("/claim")
async def claim(
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Bootstrap the very first administrator, then close the door permanently."""
    if current_user.role == "admin" or await is_member(db, current_user.id):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="当前账号已是管理员")
    if await admin_count(db) > 0:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="平台已有管理员，请联系其开通权限")

    db.add(
        AdminMembers(
            member_sub=current_user.id,
            email=current_user.email or "",
            name=current_user.name or current_user.email or "",
            role="admin",
            granted_at=datetime.now(timezone.utc).astimezone().strftime("%Y-%m-%d %H:%M"),
        )
    )
    await db.commit()
    logger.info("Bootstrapped first administrator %s", current_user.id)
    return {"is_admin": True, "can_claim": False}
