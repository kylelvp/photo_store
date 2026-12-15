"""Enterprise operations API: orders, settlements, tickets, leads, applications, dashboard."""

import logging
import uuid
from datetime import datetime, timezone
from typing import Optional

from core.database import get_db
from dependencies.admin import get_admin_user
from fastapi import APIRouter, Depends, HTTPException, Query, status
from models.activity_logs import ActivityLogs
from models.applications import Applications
from models.companies import Companies
from models.demands import Demands
from models.designers import Designers
from models.leads import Leads
from models.orders import Orders
from models.settlements import Settlements
from models.support_tickets import SupportTickets
from models.works import Works
from pydantic import BaseModel, Field
from schemas.auth import UserResponse
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/admin/ops", tags=["admin-ops"])

ORDER_STATUSES = {"pending", "trial", "active", "finished", "cancelled"}
SETTLEMENT_STATUSES = {"pending", "paid", "failed"}
TICKET_STATUSES = {"open", "processing", "resolved", "closed"}
LEAD_STATUSES = {"new", "contacted", "qualified", "closed"}


def now_label() -> str:
    return datetime.now(timezone.utc).astimezone().strftime("%Y-%m-%d %H:%M")


def today_label() -> str:
    return datetime.now(timezone.utc).astimezone().strftime("%Y-%m-%d")


def period_label() -> str:
    return datetime.now(timezone.utc).astimezone().strftime("%Y-%m")


def business_no(prefix: str) -> str:
    stamp = datetime.now(timezone.utc).astimezone().strftime("%Y%m%d")
    return f"{prefix}-{stamp}-{uuid.uuid4().hex[:6].upper()}"


def actor_label(current_user: UserResponse) -> str:
    return current_user.name or current_user.email or "平台运营"


async def log_activity(db: AsyncSession, actor: str, text: str) -> None:
    db.add(ActivityLogs(at=now_label(), actor=actor, text=text))


def order_payload(row: Orders) -> dict:
    return {
        "id": str(row.id),
        "orderNo": row.order_no,
        "designerId": str(row.designer_id) if row.designer_id is not None else "",
        "designerName": row.designer_name,
        "company": row.company,
        "category": row.category or "",
        "level": row.level or "",
        "monthlySalary": int(row.monthly_salary or 0),
        "commissionRate": int(row.commission_rate or 0),
        "status": row.status,
        "startedOn": row.started_on or "",
        "trialEndsOn": row.trial_ends_on or "",
        "closedOn": row.closed_on or "",
        "note": row.note or "",
    }


def settlement_payload(row: Settlements) -> dict:
    return {
        "id": str(row.id),
        "settlementNo": row.settlement_no,
        "orderId": str(row.order_id),
        "orderNo": row.order_no or "",
        "period": row.period,
        "grossAmount": int(row.gross_amount or 0),
        "commissionAmount": int(row.commission_amount or 0),
        "netAmount": int(row.net_amount or 0),
        "status": row.status,
        "paidOn": row.paid_on or "",
        "remark": row.remark or "",
    }


def ticket_payload(row: SupportTickets) -> dict:
    return {
        "id": str(row.id),
        "ticketNo": row.ticket_no,
        "orderNo": row.order_no or "",
        "company": row.company or "",
        "contact": row.contact or "",
        "category": row.category or "",
        "subject": row.subject,
        "detail": row.detail or "",
        "status": row.status,
        "priority": row.priority or "normal",
        "handler": row.handler or "",
        "resolvedNote": row.resolved_note or "",
        "openedAt": row.opened_at or "",
    }


def lead_payload(row: Leads) -> dict:
    return {
        "id": str(row.id),
        "leadNo": row.lead_no,
        "name": row.name,
        "contact": row.contact,
        "company": row.company or "",
        "intent": row.intent or "",
        "message": row.message or "",
        "source": row.source or "",
        "status": row.status,
        "owner": row.owner or "",
        "createdOn": row.created_on or "",
    }


def application_payload(row: Applications) -> dict:
    return {
        "id": str(row.id),
        "applicationNo": row.application_no,
        "name": row.name,
        "phone": row.phone,
        "city": row.city or "",
        "level": row.level or "",
        "years": row.years or "",
        "categories": [c.strip() for c in (row.categories or "").split(",") if c.strip()],
        "portfolioUrl": row.portfolio_url or "",
        "expectedSalary": int(row.expected_salary or 0),
        "intro": row.intro or "",
        "status": row.status,
        "reviewer": row.reviewer or "",
        "reviewedOn": row.reviewed_on or "",
        "submittedOn": row.submitted_on or "",
    }


class OrderCreate(BaseModel):
    designer_id: int
    company: str = Field(min_length=1, max_length=80)
    category: str = Field(default="", max_length=40)
    level: str = Field(default="", max_length=40)
    monthly_salary: int = Field(ge=0, le=200000)
    commission_rate: int = Field(default=8, ge=0, le=100)
    note: str = Field(default="", max_length=2000)
    source_demand_id: Optional[int] = None


class OrderStatusPatch(BaseModel):
    status: str
    note: Optional[str] = Field(default=None, max_length=2000)


class SettlementCreate(BaseModel):
    order_id: int
    period: Optional[str] = Field(default=None, max_length=20)


class SettlementPatch(BaseModel):
    status: str
    remark: Optional[str] = Field(default=None, max_length=2000)


class TicketPatch(BaseModel):
    status: str
    resolved_note: Optional[str] = Field(default=None, max_length=2000)


class LeadPatch(BaseModel):
    status: str
    owner: Optional[str] = Field(default=None, max_length=60)


class ApplicationReview(BaseModel):
    action: str = Field(description="approve 或 reject")


async def count_of(db: AsyncSession, model) -> int:
    return int(await db.scalar(select(func.count()).select_from(model)) or 0)


@router.get("/dashboard")
async def dashboard(
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    active_designers = int(
        await db.scalar(
            select(func.count()).select_from(Designers).where(Designers.status == "active")
        )
        or 0
    )
    pending_designers = int(
        await db.scalar(
            select(func.count()).select_from(Designers).where(Designers.status == "pending")
        )
        or 0
    )
    active_orders = int(
        await db.scalar(
            select(func.count()).select_from(Orders).where(Orders.status.in_(["trial", "active"]))
        )
        or 0
    )
    open_tickets = int(
        await db.scalar(
            select(func.count()).select_from(SupportTickets).where(
                SupportTickets.status.in_(["open", "processing"])
            )
        )
        or 0
    )
    new_leads = int(
        await db.scalar(select(func.count()).select_from(Leads).where(Leads.status == "new")) or 0
    )
    pending_applications = int(
        await db.scalar(
            select(func.count()).select_from(Applications).where(Applications.status == "pending")
        )
        or 0
    )
    gmv = int(
        await db.scalar(
            select(func.coalesce(func.sum(Settlements.gross_amount), 0)).where(
                Settlements.status == "paid"
            )
        )
        or 0
    )
    commission = int(
        await db.scalar(
            select(func.coalesce(func.sum(Settlements.commission_amount), 0)).where(
                Settlements.status == "paid"
            )
        )
        or 0
    )
    pending_payout = int(
        await db.scalar(
            select(func.coalesce(func.sum(Settlements.net_amount), 0)).where(
                Settlements.status == "pending"
            )
        )
        or 0
    )
    unmatched_demands = int(
        await db.scalar(
            select(func.count()).select_from(Demands).where(Demands.status == "matching")
        )
        or 0
    )
    approved_works = int(
        await db.scalar(select(func.count()).select_from(Works).where(Works.status == "approved")) or 0
    )
    return {
        "activeDesigners": active_designers,
        "pendingDesigners": pending_designers,
        "activeOrders": active_orders,
        "openTickets": open_tickets,
        "newLeads": new_leads,
        "pendingApplications": pending_applications,
        "unmatchedDemands": unmatched_demands,
        "approvedWorks": approved_works,
        "paidGmv": gmv,
        "paidCommission": commission,
        "pendingPayout": pending_payout,
    }


@router.get("/orders")
async def list_orders(
    status_filter: Optional[str] = Query(None, alias="status", max_length=20),
    db: AsyncSession = Depends(get_db),
    current_user: UserResponse = Depends(get_admin_user),
):
    stmt = select(Orders)
    if status_filter:
        stmt = stmt.where(Orders.status == status_filter)
    rows = await db.scalars(stmt.order_by(Orders.id.desc()))
    return {"items": [order_payload(row) for row in rows.all()]}


@router.post("/orders", status_code=status.HTTP_201_CREATED)
async def create_order(
    data: OrderCreate,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    designer = await db.get(Designers, data.designer_id)
    if designer is None:
        raise HTTPException(status_code=400, detail="设计师不存在")
    if designer.status != "active":
        raise HTTPException(status_code=409, detail="该设计师当前不可接单，无法下单")

    order_no = business_no("O")
    record = Orders(
        order_no=order_no,
        designer_id=designer.id,
        designer_name=designer.name,
        company=data.company.strip(),
        category=data.category.strip() or (designer.categories or "").split(",")[0],
        level=data.level.strip() or designer.level,
        monthly_salary=data.monthly_salary,
        commission_rate=data.commission_rate,
        status="trial",
        started_on=today_label(),
        source_demand_id=data.source_demand_id,
        note=data.note.strip(),
    )
    db.add(record)
    await db.flush()

    if data.source_demand_id:
        demand = await db.get(Demands, data.source_demand_id)
        if demand is not None:
            demand.status = "hired"
            demand.hired_id = designer.id

    designer.available = False
    await log_activity(
        db,
        actor_label(current_user),
        f"为「{record.company}」开通订单 {order_no}，雇佣设计师「{designer.name}」",
    )
    await db.commit()
    return order_payload(record)


@router.patch("/orders/{order_id}")
async def patch_order(
    order_id: int,
    data: OrderStatusPatch,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    if data.status not in ORDER_STATUSES:
        raise HTTPException(status_code=400, detail="无效的订单状态")
    row = await db.get(Orders, order_id)
    if row is None:
        raise HTTPException(status_code=404, detail="订单不存在")

    row.status = data.status
    if data.status in {"finished", "cancelled"}:
        row.closed_on = today_label()
        if row.designer_id:
            designer = await db.get(Designers, row.designer_id)
            if designer is not None:
                designer.available = True
    if data.status == "active":
        row.trial_ends_on = ""
    if data.note is not None:
        row.note = data.note

    label = {
        "trial": "进入试用",
        "active": "转正",
        "finished": "完结",
        "cancelled": "终止",
        "pending": "重置为待开始",
    }.get(data.status, "更新")
    await log_activity(db, actor_label(current_user), f"订单 {row.order_no} {label}")
    await db.commit()
    return order_payload(row)


@router.get("/settlements")
async def list_settlements(
    db: AsyncSession = Depends(get_db),
    current_user: UserResponse = Depends(get_admin_user),
):
    rows = await db.scalars(select(Settlements).order_by(Settlements.id.desc()))
    return {"items": [settlement_payload(row) for row in rows.all()]}


@router.post("/settlements", status_code=status.HTTP_201_CREATED)
async def create_settlement(
    data: SettlementCreate,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    order = await db.get(Orders, data.order_id)
    if order is None:
        raise HTTPException(status_code=404, detail="订单不存在")
    if order.status not in {"trial", "active"}:
        raise HTTPException(status_code=409, detail="仅试用中或在岗订单可生成结算单")

    period = (data.period or period_label()).strip()
    existing = await db.scalar(
        select(Settlements).where(
            Settlements.order_id == order.id, Settlements.period == period
        )
    )
    if existing is not None:
        raise HTTPException(status_code=409, detail=f"该订单 {period} 账期已生成结算单")

    gross = int(order.monthly_salary or 0)
    rate = int(order.commission_rate or 0)
    commission = gross * rate // 100
    record = Settlements(
        settlement_no=business_no("S"),
        order_id=order.id,
        order_no=order.order_no,
        period=period,
        gross_amount=gross,
        commission_amount=commission,
        net_amount=gross - commission,
        status="pending",
    )
    db.add(record)
    await db.flush()
    await log_activity(
        db, actor_label(current_user), f"生成绩效结算单 {record.settlement_no}（{period}）"
    )
    await db.commit()
    return settlement_payload(record)


@router.patch("/settlements/{settlement_id}")
async def patch_settlement(
    settlement_id: int,
    data: SettlementPatch,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    if data.status not in SETTLEMENT_STATUSES:
        raise HTTPException(status_code=400, detail="无效的结算状态")
    row = await db.get(Settlements, settlement_id)
    if row is None:
        raise HTTPException(status_code=404, detail="结算单不存在")

    row.status = data.status
    if data.status == "paid":
        row.paid_on = today_label()
    if data.remark is not None:
        row.remark = data.remark
    await log_activity(
        db,
        actor_label(current_user),
        f"结算单 {row.settlement_no} 标记为{'已发放' if data.status == 'paid' else data.status}",
    )
    await db.commit()
    return settlement_payload(row)


@router.get("/tickets")
async def list_tickets(
    db: AsyncSession = Depends(get_db),
    current_user: UserResponse = Depends(get_admin_user),
):
    rows = await db.scalars(select(SupportTickets).order_by(SupportTickets.id.desc()))
    return {"items": [ticket_payload(row) for row in rows.all()]}


@router.patch("/tickets/{ticket_id}")
async def patch_ticket(
    ticket_id: int,
    data: TicketPatch,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    if data.status not in TICKET_STATUSES:
        raise HTTPException(status_code=400, detail="无效的工单状态")
    row = await db.get(SupportTickets, ticket_id)
    if row is None:
        raise HTTPException(status_code=404, detail="工单不存在")

    row.status = data.status
    row.handler = actor_label(current_user)
    if data.resolved_note is not None:
        row.resolved_note = data.resolved_note
    await log_activity(
        db, actor_label(current_user), f"工单 {row.ticket_no} 状态更新为 {data.status}"
    )
    await db.commit()
    return ticket_payload(row)


@router.get("/leads")
async def list_leads(
    db: AsyncSession = Depends(get_db),
    current_user: UserResponse = Depends(get_admin_user),
):
    rows = await db.scalars(select(Leads).order_by(Leads.id.desc()))
    return {"items": [lead_payload(row) for row in rows.all()]}


@router.patch("/leads/{lead_id}")
async def patch_lead(
    lead_id: int,
    data: LeadPatch,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    if data.status not in LEAD_STATUSES:
        raise HTTPException(status_code=400, detail="无效的线索状态")
    row = await db.get(Leads, lead_id)
    if row is None:
        raise HTTPException(status_code=404, detail="线索不存在")

    row.status = data.status
    if data.owner is not None:
        row.owner = data.owner
    await log_activity(db, actor_label(current_user), f"线索 {row.lead_no} 跟进状态更新为 {data.status}")
    await db.commit()
    return lead_payload(row)


@router.get("/applications")
async def list_applications(
    db: AsyncSession = Depends(get_db),
    current_user: UserResponse = Depends(get_admin_user),
):
    rows = await db.scalars(select(Applications).order_by(Applications.id.desc()))
    return {"items": [application_payload(row) for row in rows.all()]}


@router.patch("/applications/{application_id}")
async def review_application(
    application_id: int,
    data: ApplicationReview,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    if data.action not in {"approve", "reject"}:
        raise HTTPException(status_code=400, detail="action 只能是 approve 或 reject")
    row = await db.get(Applications, application_id)
    if row is None:
        raise HTTPException(status_code=404, detail="申请不存在")
    if row.status != "pending":
        raise HTTPException(status_code=409, detail="该申请已处理")

    row.status = "approved" if data.action == "approve" else "rejected"
    row.reviewer = actor_label(current_user)
    row.reviewed_on = today_label()

    if data.action == "approve":
        existing = await db.scalar(select(Designers).where(Designers.name == row.name))
        if existing is None:
            db.add(
                Designers(
                    name=row.name,
                    avatar="",
                    salary=int(row.expected_salary or 0),
                    level=row.level or "中级设计师",
                    years=row.years or "",
                    city=row.city or "",
                    skills="",
                    categories=row.categories or "",
                    advantage=row.intro or "",
                    available=True,
                    rating=0,
                    orders=0,
                    status="active",
                    contact=row.phone,
                    joined_at=today_label(),
                )
            )

    await log_activity(
        db,
        actor_label(current_user),
        f"{'通过' if data.action == 'approve' else '驳回'}设计师入驻申请「{row.name}」",
    )
    await db.commit()
    return application_payload(row)


@router.get("/companies")
async def list_companies(
    db: AsyncSession = Depends(get_db),
    current_user: UserResponse = Depends(get_admin_user),
):
    rows = await db.scalars(select(Companies).order_by(Companies.id.desc()))
    return {
        "items": [
            {
                "id": str(row.id),
                "name": row.name,
                "industry": row.industry or "",
                "contactName": row.contact_name or "",
                "contactPhone": row.contact_phone or "",
                "city": row.city or "",
                "scale": row.scale or "",
                "status": row.status,
                "firstSeenOn": row.first_seen_on or "",
            }
            for row in rows.all()
        ]
    }
