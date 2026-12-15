import json
from datetime import date, datetime
from typing import Optional

from core.database import get_db
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, ConfigDict
from services.orders import OrdersService
from sqlalchemy.ext.asyncio import AsyncSession


router = APIRouter(prefix="/api/v1/entities/orders", tags=["orders"])


class OrdersData(BaseModel):
    order_no: str
    designer_id: Optional[int] = None
    designer_name: str
    company: str
    company_id: Optional[int] = None
    category: Optional[str] = None
    level: Optional[str] = None
    monthly_salary: Optional[int] = None
    commission_rate: Optional[int] = None
    status: str
    started_on: Optional[str] = None
    trial_ends_on: Optional[str] = None
    closed_on: Optional[str] = None
    source_demand_id: Optional[int] = None
    note: Optional[str] = None


class OrdersUpdateData(BaseModel):
    order_no: Optional[str] = None
    designer_id: Optional[int] = None
    designer_name: Optional[str] = None
    company: Optional[str] = None
    company_id: Optional[int] = None
    category: Optional[str] = None
    level: Optional[str] = None
    monthly_salary: Optional[int] = None
    commission_rate: Optional[int] = None
    status: Optional[str] = None
    started_on: Optional[str] = None
    trial_ends_on: Optional[str] = None
    closed_on: Optional[str] = None
    source_demand_id: Optional[int] = None
    note: Optional[str] = None


class OrdersResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    order_no: str
    designer_id: Optional[int] = None
    designer_name: str
    company: str
    company_id: Optional[int] = None
    category: Optional[str] = None
    level: Optional[str] = None
    monthly_salary: Optional[int] = None
    commission_rate: Optional[int] = None
    status: str
    started_on: Optional[str] = None
    trial_ends_on: Optional[str] = None
    closed_on: Optional[str] = None
    source_demand_id: Optional[int] = None
    note: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class OrdersListResponse(BaseModel):
    items: list[OrdersResponse]
    total: int
    skip: int
    limit: int


def parse_query(value: str | None) -> dict | None:
    if not value:
        return None
    try:
        parsed = json.loads(value)
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=400, detail="Invalid query JSON") from exc
    if not isinstance(parsed, dict):
        raise HTTPException(status_code=400, detail="Query must be a JSON object")
    return parsed


@router.get("", response_model=OrdersListResponse)
async def query_items(
    query: str | None = Query(None),
    sort: str | None = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=2000),
    fields: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    try:
        return await OrdersService(db).get_list(
            skip=skip, limit=limit, query=parse_query(query), sort=sort, user_id=None
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/all", response_model=OrdersListResponse)
async def query_all_items(
    query: str | None = Query(None),
    sort: str | None = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=2000),
    fields: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    try:
        return await OrdersService(db).get_list(
            skip=skip, limit=limit, query=parse_query(query), sort=sort
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/{item_id}", response_model=OrdersResponse)
async def get_item(
    item_id: int,
    db: AsyncSession = Depends(get_db),
):
    item = await OrdersService(db).get_by_id(item_id, None)
    if item is None:
        raise HTTPException(status_code=404, detail="Orders not found")
    return item


@router.post("", response_model=OrdersResponse, status_code=201)
async def create_item(
    data: OrdersData,
    db: AsyncSession = Depends(get_db),
):
    return await OrdersService(db).create(data.model_dump(exclude_unset=True), None)


@router.put("/{item_id}", response_model=OrdersResponse)
async def update_item(
    item_id: int,
    data: OrdersUpdateData,
    db: AsyncSession = Depends(get_db),
):
    item = await OrdersService(db).update(
        item_id, data.model_dump(exclude_unset=True), None
    )
    if item is None:
        raise HTTPException(status_code=404, detail="Orders not found")
    return item


@router.delete("/{item_id}")
async def delete_item(
    item_id: int,
    db: AsyncSession = Depends(get_db),
):
    deleted = await OrdersService(db).delete(item_id, None)
    if not deleted:
        raise HTTPException(status_code=404, detail="Orders not found")
    return {"id": item_id, "deleted": True}
