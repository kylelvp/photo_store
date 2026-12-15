"""Operations console API. Every route requires a server-verified administrator."""

import logging
from datetime import datetime, timezone
from typing import Optional

from core.database import get_db
from dependencies.admin import get_admin_user
from fastapi import APIRouter, Depends, HTTPException, status
from models.activity_logs import ActivityLogs
from models.demands import Demands
from models.designers import Designers
from models.notices import Notices
from models.platform_settings import PlatformSettings
from models.works import Works
from pydantic import BaseModel, Field
from schemas.auth import UserResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/admin", tags=["admin"])

DESIGNER_STATUSES = {"active", "paused", "pending"}
WORK_STATUSES = {"approved", "pending", "rejected"}
DEMAND_STATUSES = {"matching", "recommended", "hired", "closed"}


def now_label() -> str:
    return datetime.now(timezone.utc).astimezone().strftime("%Y-%m-%d %H:%M")


def today_label() -> str:
    return datetime.now(timezone.utc).astimezone().strftime("%Y-%m-%d")


def csv_values(value: Optional[str]) -> list[str]:
    if not value:
        return []
    return [part.strip() for part in value.split(",") if part.strip()]


def csv_int_ids(value: Optional[str]) -> list[int]:
    ids: list[int] = []
    for part in csv_values(value):
        try:
            ids.append(int(part))
        except ValueError:
            continue
    return ids


async def log_activity(db: AsyncSession, actor: str, text: str) -> None:
    db.add(ActivityLogs(at=now_label(), actor=actor, text=text))


def actor_label(current_user: UserResponse) -> str:
    return current_user.name or current_user.email or "平台运营"


def admin_designer_payload(row: Designers) -> dict:
    return {
        "id": str(row.id),
        "name": row.name,
        "avatar": row.avatar or "",
        "salary": int(row.salary or 0),
        "level": row.level,
        "years": row.years or "",
        "gender": row.gender or "",
        "age": int(row.age or 0),
        "city": row.city or "",
        "education": row.education or "",
        "skills": csv_values(row.skills),
        "categories": csv_values(row.categories),
        "advantage": row.advantage or "",
        "available": bool(row.available),
        "rating": float(row.rating or 0),
        "orders": int(row.orders or 0),
        "workIds": [],
        "status": row.status,
        "joinedAt": row.joined_at or "",
        "contact": row.contact or "",
    }


def admin_work_payload(row: Works) -> dict:
    return {
        "id": str(row.id),
        "title": row.title,
        "cover": row.cover or "",
        "type": row.type,
        "categories": csv_values(row.categories),
        "tags": csv_values(row.tags),
        "authorId": str(row.designer_id) if row.designer_id is not None else "",
        "views": int(row.views or 0),
        "likes": int(row.likes or 0),
        "publishedAt": row.published_at or "",
        "intro": row.intro or "",
        "status": row.status,
        "submittedAt": row.submitted_at or "",
    }


def admin_demand_payload(row: Demands) -> dict:
    return {
        "id": str(row.id),
        "shop": row.shop,
        "category": row.category,
        "level": row.level or "",
        "scenes": csv_values(row.scenes),
        "budget": row.budget or "",
        "contact": row.contact,
        "brief": row.brief,
        "createdAt": row.created_at.astimezone().strftime("%Y-%m-%d") if row.created_at else "",
        "status": row.status,
        "recommendedIds": [str(i) for i in csv_int_ids(row.recommended_ids)],
        "hiredId": str(row.hired_id) if row.hired_id is not None else "",
    }


def admin_notice_payload(row: Notices) -> dict:
    return {
        "id": str(row.id),
        "date": row.date or "",
        "tag": row.tag or "",
        "title": row.title,
        "body": row.body,
        "published": bool(row.published),
    }


def settings_payload(row: Optional[PlatformSettings]) -> dict:
    if row is None:
        return {"commission": 8, "trialDays": 3, "autoPublishWorks": False, "notifyEmail": ""}
    return {
        "commission": int(row.commission or 0),
        "trialDays": int(row.trial_days or 0),
        "autoPublishWorks": bool(row.auto_publish_works),
        "notifyEmail": row.notify_email or "",
    }


def resolve_work_status(category: str, auto_publish: bool) -> str:
    return "approved" if auto_publish else "pending"


class DesignerStatusPatch(BaseModel):
    status: str


class WorkStatusPatch(BaseModel):
    status: str


class DemandAssignPatch(BaseModel):
    designer_ids: list[int] = Field(default_factory=list)


class DemandHirePatch(BaseModel):
    designer_id: int


class NoticeCreate(BaseModel):
    date: str = Field(min_length=4, max_length=20)
    tag: str = Field(min_length=1, max_length=20)
    title: str = Field(min_length=2, max_length=120)
    body: str = Field(min_length=2, max_length=4000)
    published: bool = False


class SettingsPatch(BaseModel):
    commission: Optional[int] = Field(default=None, ge=0, le=100)
    trial_days: Optional[int] = Field(default=None, ge=0, le=90)
    auto_publish_works: Optional[bool] = None
    notify_email: Optional[str] = Field(default=None, max_length=120)


@router.get("/overview")
async def get_overview(
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    designers = list((await db.scalars(select(Designers).order_by(Designers.id.asc()))).all())
    works = list((await db.scalars(select(Works).order_by(Works.id.asc()))).all())
    demands = list((await db.scalars(select(Demands).order_by(Demands.id.desc()))).all())
    activities = list(
        (await db.scalars(select(ActivityLogs).order_by(ActivityLogs.id.desc()).limit(40))).all()
    )
    return {
        "designers": [admin_designer_payload(row) for row in designers],
        "works": [admin_work_payload(row) for row in works],
        "demands": [admin_demand_payload(row) for row in demands],
        "notices": [
            admin_notice_payload(row)
            for row in (await db.scalars(select(Notices).order_by(Notices.date.desc(), Notices.id.desc()))).all()
        ],
        "activities": [
            {"id": str(row.id), "at": row.at, "actor": row.actor, "text": row.text}
            for row in activities
        ],
        "settings": settings_payload(await db.get(PlatformSettings, 1)),
        "viewer": {"name": actor_label(current_user), "email": current_user.email},
    }


@router.patch("/designers/{designer_id}")
async def patch_designer(
    designer_id: int,
    data: DesignerStatusPatch,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    if data.status not in DESIGNER_STATUSES:
        raise HTTPException(status_code=400, detail="无效的设计师状态")
    row = await db.get(Designers, designer_id)
    if row is None:
        raise HTTPException(status_code=404, detail="设计师不存在")

    row.status = data.status
    row.available = data.status == "active"
    action = "恢复" if data.status == "active" else "暂停"
    await log_activity(db, actor_label(current_user), f"{action}设计师「{row.name}」的接单状态")
    await db.commit()
    return admin_designer_payload(row)


@router.post("/designers/{designer_id}/approve")
async def approve_designer(
    designer_id: int,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    row = await db.get(Designers, designer_id)
    if row is None:
        raise HTTPException(status_code=404, detail="设计师不存在")
    if row.status != "pending":
        raise HTTPException(status_code=409, detail="该申请不在待审核状态")

    row.status = "active"
    row.available = True
    if not row.joined_at:
        row.joined_at = today_label()
    await log_activity(db, actor_label(current_user), f"审核通过设计师「{row.name}」的入驻申请")
    await db.commit()
    return admin_designer_payload(row)


@router.post("/designers/{designer_id}/reject")
async def reject_designer(
    designer_id: int,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    row = await db.get(Designers, designer_id)
    if row is None:
        raise HTTPException(status_code=404, detail="设计师不存在")
    if row.status != "pending":
        raise HTTPException(status_code=409, detail="该申请不在待审核状态")

    name = row.name
    await db.delete(row)
    await log_activity(db, actor_label(current_user), f"驳回设计师「{name}」的入驻申请")
    await db.commit()
    return {"id": str(designer_id), "deleted": True}


@router.patch("/works/{work_id}")
async def patch_work(
    work_id: int,
    data: WorkStatusPatch,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    if data.status not in WORK_STATUSES:
        raise HTTPException(status_code=400, detail="无效的作品状态")
    row = await db.get(Works, work_id)
    if row is None:
        raise HTTPException(status_code=404, detail="作品不存在")

    row.status = data.status
    label = {"approved": "通过", "rejected": "驳回"}.get(data.status, "重置")
    await log_activity(db, actor_label(current_user), f"{label}作品「{row.title}」")
    await db.commit()
    return admin_work_payload(row)


@router.patch("/demands/{demand_id}/recommend")
async def recommend_demand(
    demand_id: int,
    data: DemandAssignPatch,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    row = await db.get(Demands, demand_id)
    if row is None:
        raise HTTPException(status_code=404, detail="需求单不存在")

    designer_ids = [int(i) for i in data.designer_ids]
    if designer_ids:
        existing = set((await db.scalars(select(Designers.id).where(Designers.id.in_(designer_ids)))).all())
        missing = [i for i in designer_ids if i not in existing]
        if missing:
            raise HTTPException(status_code=400, detail="推荐名单包含不存在的设计师")

    row.recommended_ids = ",".join(str(i) for i in designer_ids)
    row.status = "recommended" if designer_ids else "matching"
    await log_activity(
        db,
        actor_label(current_user),
        f"为需求单「{row.shop}」推荐 {len(designer_ids)} 位设计师",
    )
    await db.commit()
    return admin_demand_payload(row)


@router.patch("/demands/{demand_id}/hire")
async def hire_demand(
    demand_id: int,
    data: DemandHirePatch,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    row = await db.get(Demands, demand_id)
    if row is None:
        raise HTTPException(status_code=404, detail="需求单不存在")
    designer = await db.get(Designers, data.designer_id)
    if designer is None:
        raise HTTPException(status_code=400, detail="设计师不存在")

    row.status = "hired"
    row.hired_id = designer.id
    await log_activity(db, actor_label(current_user), f"需求单「{row.shop}」已雇佣「{designer.name}」")
    await db.commit()
    return admin_demand_payload(row)


@router.patch("/demands/{demand_id}/close")
async def close_demand(
    demand_id: int,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    row = await db.get(Demands, demand_id)
    if row is None:
        raise HTTPException(status_code=404, detail="需求单不存在")

    row.status = "closed"
    await log_activity(db, actor_label(current_user), f"关闭需求单「{row.shop}」")
    await db.commit()
    return admin_demand_payload(row)


@router.post("/notices", status_code=status.HTTP_201_CREATED)
async def create_notice(
    data: NoticeCreate,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    row = Notices(
        date=data.date,
        tag=data.tag,
        title=data.title,
        body=data.body,
        published=data.published,
    )
    db.add(row)
    await db.flush()
    await log_activity(
        db,
        actor_label(current_user),
        f"{'发布' if data.published else '保存草稿'}公告「{data.title}」",
    )
    await db.commit()
    return admin_notice_payload(row)


@router.patch("/notices/{notice_id}/publish")
async def toggle_notice(
    notice_id: int,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    row = await db.get(Notices, notice_id)
    if row is None:
        raise HTTPException(status_code=404, detail="公告不存在")

    row.published = not bool(row.published)
    await log_activity(
        db,
        actor_label(current_user),
        f"{'撤回' if not row.published else '发布'}公告「{row.title}」",
    )
    await db.commit()
    return admin_notice_payload(row)


@router.patch("/settings")
async def patch_settings(
    data: SettingsPatch,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    row = await db.get(PlatformSettings, 1)
    if row is None:
        row = PlatformSettings(id=1, commission=8, trial_days=3, auto_publish_works=False, notify_email="")
        db.add(row)
        await db.flush()

    if data.commission is not None:
        row.commission = data.commission
    if data.trial_days is not None:
        row.trial_days = data.trial_days
    if data.auto_publish_works is not None:
        row.auto_publish_works = data.auto_publish_works
    if data.notify_email is not None:
        row.notify_email = data.notify_email.strip()

    await log_activity(db, actor_label(current_user), "更新平台规则设置")
    await db.commit()
    return settings_payload(row)
