"""Public site API: published content, search, and real inbound submissions."""

import logging
import uuid
from datetime import datetime, timezone
from typing import Optional

from core.database import get_db
from fastapi import APIRouter, Depends, HTTPException, Query, status
from models.activity_logs import ActivityLogs
from models.applications import Applications
from models.cms_pages import CmsPages
from models.demands import Demands
from models.designers import Designers
from models.leads import Leads
from models.notices import Notices
from models.platform_settings import PlatformSettings
from models.works import Works
from pydantic import BaseModel, Field
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/site", tags=["site"])

DESIGNER_STATUS_ACTIVE = "active"
WORK_STATUS_APPROVED = "approved"


def csv_values(value: Optional[str]) -> list[str]:
    if not value:
        return []
    return [part.strip() for part in value.split(",") if part.strip()]


def now_label() -> str:
    return datetime.now(timezone.utc).astimezone().strftime("%Y-%m-%d %H:%M")


def today_label() -> str:
    return datetime.now(timezone.utc).astimezone().strftime("%Y-%m-%d")


def business_no(prefix: str) -> str:
    """Human-readable, collision-safe business reference such as L-20261215-8F3A2C."""
    stamp = datetime.now(timezone.utc).astimezone().strftime("%Y%m%d")
    return f"{prefix}-{stamp}-{uuid.uuid4().hex[:6].upper()}"


def designer_payload(row: Designers, work_ids: list[str]) -> dict:
    return {
        "id": str(row.id),
        "name": row.name,
        "avatar": row.avatar or "",
        "salary": int(row.salary or 0),
        "level": row.level,
        "years": row.years or "",
        "gender": row.gender or "男",
        "age": int(row.age or 0),
        "city": row.city or "",
        "education": row.education or "",
        "skills": csv_values(row.skills),
        "categories": csv_values(row.categories),
        "advantage": row.advantage or "",
        "available": bool(row.available),
        "rating": float(row.rating or 0),
        "orders": int(row.orders or 0),
        "workIds": work_ids,
    }


def work_payload(row: Works) -> dict:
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
    }


def notice_payload(row: Notices) -> dict:
    return {
        "id": str(row.id),
        "date": row.date or "",
        "tag": row.tag or "",
        "title": row.title,
        "body": row.body,
    }


def page_payload(row: CmsPages) -> dict:
    return {
        "slug": row.slug,
        "title": row.title,
        "summary": row.summary or "",
        "body": row.body or "",
        "kind": row.kind,
        "seoTitle": row.seo_title or row.title,
        "seoDescription": row.seo_description or row.summary or "",
        "updatedOn": row.updated_on or "",
    }


async def approved_works(db: AsyncSession) -> list[Works]:
    rows = await db.scalars(
        select(Works)
        .where(Works.status == WORK_STATUS_APPROVED)
        .order_by(Works.published_at.desc(), Works.id.desc())
    )
    return list(rows.all())


def group_work_ids(works: list[Works]) -> dict[int, list[str]]:
    grouped: dict[int, list[str]] = {}
    for work in works:
        if work.designer_id is None:
            continue
        grouped.setdefault(work.designer_id, []).append(str(work.id))
    return grouped


class DemandCreate(BaseModel):
    shop: str = Field(min_length=2, max_length=80)
    category: str = Field(min_length=1, max_length=40)
    level: str = Field(min_length=1, max_length=40)
    scenes: list[str] = Field(default_factory=list)
    budget: str = Field(default="", max_length=40)
    contact: str = Field(min_length=5, max_length=80)
    brief: str = Field(default="", max_length=2000)


class LeadCreate(BaseModel):
    name: str = Field(min_length=1, max_length=40)
    contact: str = Field(min_length=5, max_length=80)
    company: str = Field(default="", max_length=80)
    intent: str = Field(default="雇佣设计", max_length=40)
    message: str = Field(default="", max_length=2000)
    source: str = Field(default="contact_form", max_length=40)


class ApplicationCreate(BaseModel):
    name: str = Field(min_length=1, max_length=40)
    phone: str = Field(min_length=5, max_length=40)
    city: str = Field(default="", max_length=40)
    level: str = Field(default="", max_length=40)
    years: str = Field(default="", max_length=40)
    categories: list[str] = Field(default_factory=list)
    portfolio_url: str = Field(default="", max_length=300)
    expected_salary: int = Field(default=0, ge=0, le=100000)
    intro: str = Field(default="", max_length=2000)


@router.get("/designers")
async def list_designers(
    q: Optional[str] = Query(None, max_length=60),
    category: Optional[str] = Query(None, max_length=40),
    level: Optional[str] = Query(None, max_length=40),
    available_only: bool = Query(False),
    skip: int = Query(0, ge=0),
    limit: int = Query(60, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Designers).where(Designers.status == DESIGNER_STATUS_ACTIVE)
    if category:
        stmt = stmt.where(Designers.categories.contains(category))
    if level:
        stmt = stmt.where(Designers.level == level)
    if available_only:
        stmt = stmt.where(Designers.available.is_(True))
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(
                Designers.name.like(like),
                Designers.city.like(like),
                Designers.skills.like(like),
                Designers.categories.like(like),
            )
        )

    total = int(await db.scalar(select(func.count()).select_from(stmt.subquery())) or 0)
    rows = list((await db.scalars(stmt.order_by(Designers.id.asc()).offset(skip).limit(limit))).all())
    grouped = group_work_ids(await approved_works(db))
    return {
        "items": [designer_payload(row, grouped.get(row.id, [])) for row in rows],
        "total": total,
        "skip": skip,
        "limit": limit,
    }


@router.get("/designers/{designer_id}")
async def get_designer(designer_id: int, db: AsyncSession = Depends(get_db)):
    row = await db.get(Designers, designer_id)
    if row is None or row.status != DESIGNER_STATUS_ACTIVE:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="设计师不存在或已下线")
    grouped = group_work_ids(await approved_works(db))
    return designer_payload(row, grouped.get(row.id, []))


@router.get("/works")
async def list_works(
    q: Optional[str] = Query(None, max_length=60),
    category: Optional[str] = Query(None, max_length=40),
    work_type: Optional[str] = Query(None, max_length=40),
    skip: int = Query(0, ge=0),
    limit: int = Query(60, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Works).where(Works.status == WORK_STATUS_APPROVED)
    if category:
        stmt = stmt.where(Works.categories.contains(category))
    if work_type:
        stmt = stmt.where(Works.type == work_type)
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(Works.title.like(like), Works.intro.like(like), Works.tags.like(like))
        )

    total = int(await db.scalar(select(func.count()).select_from(stmt.subquery())) or 0)
    rows = list(
        (
            await db.scalars(
                stmt.order_by(Works.published_at.desc(), Works.id.desc()).offset(skip).limit(limit)
            )
        ).all()
    )
    return {"items": [work_payload(row) for row in rows], "total": total, "skip": skip, "limit": limit}


@router.get("/works/{work_id}")
async def get_work(work_id: int, db: AsyncSession = Depends(get_db)):
    row = await db.get(Works, work_id)
    if row is None or row.status != WORK_STATUS_APPROVED:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="作品不存在或未上展")
    return work_payload(row)


@router.get("/notices")
async def list_notices(db: AsyncSession = Depends(get_db)):
    rows = await db.scalars(
        select(Notices).where(Notices.published.is_(True)).order_by(Notices.date.desc(), Notices.id.desc())
    )
    return {"items": [notice_payload(row) for row in rows.all()]}


@router.get("/pages")
async def list_pages(kind: Optional[str] = Query(None, max_length=30), db: AsyncSession = Depends(get_db)):
    stmt = select(CmsPages).where(CmsPages.published.is_(True))
    if kind:
        stmt = stmt.where(CmsPages.kind == kind)
    rows = await db.scalars(stmt.order_by(CmsPages.id.asc()))
    return {"items": [page_payload(row) for row in rows.all()]}


@router.get("/pages/{slug}")
async def get_page(slug: str, db: AsyncSession = Depends(get_db)):
    row = await db.scalar(
        select(CmsPages).where(CmsPages.slug == slug, CmsPages.published.is_(True))
    )
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="页面不存在")
    return page_payload(row)


@router.get("/settings")
async def get_public_settings(db: AsyncSession = Depends(get_db)):
    row = await db.get(PlatformSettings, 1)
    if row is None:
        return {"commission": 8, "trialDays": 3, "autoPublishWorks": False}
    return {
        "commission": int(row.commission or 0),
        "trialDays": int(row.trial_days or 0),
        "autoPublishWorks": bool(row.auto_publish_works),
    }


@router.post("/demands", status_code=status.HTTP_201_CREATED)
async def create_demand(data: DemandCreate, db: AsyncSession = Depends(get_db)):
    """Store an employer brief and leave an operations trail entry."""
    scenes = [scene.strip() for scene in data.scenes if scene.strip()]
    record = Demands(
        shop=data.shop.strip(),
        category=data.category.strip(),
        level=data.level.strip(),
        scenes=",".join(scenes),
        budget=data.budget.strip(),
        contact=data.contact.strip(),
        brief=data.brief.strip(),
        status="matching",
        recommended_ids="",
    )
    db.add(record)
    await db.flush()

    db.add(
        ActivityLogs(
            at=now_label(),
            actor="网站访客",
            text=f"收到需求单「{record.shop}」，类目 {record.category}，职级 {record.level}",
        )
    )
    await db.commit()
    logger.info("Demand %s created for shop %s", record.id, record.shop)
    return {"id": str(record.id), "shop": record.shop, "status": record.status}


@router.post("/leads", status_code=status.HTTP_201_CREATED)
async def create_lead(data: LeadCreate, db: AsyncSession = Depends(get_db)):
    """Store an inbound consultation so sales can follow up."""
    lead_no = business_no("L")
    record = Leads(
        lead_no=lead_no,
        name=data.name.strip(),
        contact=data.contact.strip(),
        company=data.company.strip(),
        intent=data.intent.strip(),
        message=data.message.strip(),
        source=data.source.strip(),
        status="new",
        created_on=today_label(),
    )
    db.add(record)
    await db.flush()
    db.add(
        ActivityLogs(
            at=now_label(),
            actor="网站访客",
            text=f"收到咨询线索「{record.name}」，意向 {record.intent}",
        )
    )
    await db.commit()
    return {"leadNo": lead_no, "status": record.status}


@router.post("/applications", status_code=status.HTTP_201_CREATED)
async def create_application(data: ApplicationCreate, db: AsyncSession = Depends(get_db)):
    """Store a designer onboarding application for review."""
    application_no = business_no("A")
    record = Applications(
        application_no=application_no,
        name=data.name.strip(),
        phone=data.phone.strip(),
        city=data.city.strip(),
        level=data.level.strip(),
        years=data.years.strip(),
        categories=",".join(c for c in data.categories if c.strip()),
        portfolio_url=data.portfolio_url.strip(),
        expected_salary=data.expected_salary,
        intro=data.intro.strip(),
        status="pending",
        submitted_on=today_label(),
    )
    db.add(record)
    await db.flush()
    db.add(
        ActivityLogs(
            at=now_label(),
            actor="入驻申请",
            text=f"收到设计师「{record.name}」的入驻申请",
        )
    )
    await db.commit()
    return {"applicationNo": application_no, "status": record.status}
