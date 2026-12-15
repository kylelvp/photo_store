from core.database import get_db
from dependencies.auth import get_current_user
from fastapi import Depends, HTTPException, status
from models.admin_members import AdminMembers
from schemas.auth import UserResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession


async def get_admin_user(
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> UserResponse:
    """Require a platform administrator.

    Platform-managed admins carry role=admin in the JWT. Everyone else must be
    granted explicitly through the admin_members allowlist.
    """
    if current_user.role == "admin":
        return current_user

    member = await db.scalar(select(AdminMembers).where(AdminMembers.member_sub == current_user.id))
    if member is None:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="需要平台管理员权限")
    return current_user
