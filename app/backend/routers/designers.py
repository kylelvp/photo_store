import json
from datetime import date, datetime
from typing import Optional

from core.database import get_db
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, ConfigDict
from services.designers import DesignersService
from sqlalchemy.ext.asyncio import AsyncSession


router = APIRouter(prefix="/api/v1/entities/designers", tags=["designers"])


class DesignersData(BaseModel):
    name: str
    avatar: Optional[str] = None
    salary: int
    level: str
    years: Optional[str] = None
    gender: Optional[str] = None
    age: Optional[int] = None
    city: Optional[str] = None
    education: Optional[str] = None
    skills: Optional[str] = None
    categories: Optional[str] = None
    advantage: Optional[str] = None
    available: Optional[bool] = None
    rating: Optional[float] = None
    orders: Optional[int] = None
    status: str
    contact: Optional[str] = None
    joined_at: Optional[str] = None
    seed_key: Optional[str] = None


class DesignersUpdateData(BaseModel):
    name: Optional[str] = None
    avatar: Optional[str] = None
    salary: Optional[int] = None
    level: Optional[str] = None
    years: Optional[str] = None
    gender: Optional[str] = None
    age: Optional[int] = None
    city: Optional[str] = None
    education: Optional[str] = None
    skills: Optional[str] = None
    categories: Optional[str] = None
    advantage: Optional[str] = None
    available: Optional[bool] = None
    rating: Optional[float] = None
    orders: Optional[int] = None
    status: Optional[str] = None
    contact: Optional[str] = None
    joined_at: Optional[str] = None
    seed_key: Optional[str] = None


class DesignersResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    avatar: Optional[str] = None
    salary: int
    level: str
    years: Optional[str] = None
    gender: Optional[str] = None
    age: Optional[int] = None
    city: Optional[str] = None
    education: Optional[str] = None
    skills: Optional[str] = None
    categories: Optional[str] = None
    advantage: Optional[str] = None
    available: Optional[bool] = None
    rating: Optional[float] = None
    orders: Optional[int] = None
    status: str
    contact: Optional[str] = None
    joined_at: Optional[str] = None
    seed_key: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class DesignersListResponse(BaseModel):
    items: list[DesignersResponse]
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


@router.get("", response_model=DesignersListResponse)
async def query_items(
    query: str | None = Query(None),
    sort: str | None = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=2000),
    fields: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    try:
        return await DesignersService(db).get_list(
            skip=skip, limit=limit, query=parse_query(query), sort=sort, user_id=None
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/all", response_model=DesignersListResponse)
async def query_all_items(
    query: str | None = Query(None),
    sort: str | None = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=2000),
    fields: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    try:
        return await DesignersService(db).get_list(
            skip=skip, limit=limit, query=parse_query(query), sort=sort
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/{item_id}", response_model=DesignersResponse)
async def get_item(
    item_id: int,
    db: AsyncSession = Depends(get_db),
):
    item = await DesignersService(db).get_by_id(item_id, None)
    if item is None:
        raise HTTPException(status_code=404, detail="Designers not found")
    return item


@router.post("", response_model=DesignersResponse, status_code=201)
async def create_item(
    data: DesignersData,
    db: AsyncSession = Depends(get_db),
):
    return await DesignersService(db).create(data.model_dump(exclude_unset=True), None)


@router.put("/{item_id}", response_model=DesignersResponse)
async def update_item(
    item_id: int,
    data: DesignersUpdateData,
    db: AsyncSession = Depends(get_db),
):
    item = await DesignersService(db).update(
        item_id, data.model_dump(exclude_unset=True), None
    )
    if item is None:
        raise HTTPException(status_code=404, detail="Designers not found")
    return item


@router.delete("/{item_id}")
async def delete_item(
    item_id: int,
    db: AsyncSession = Depends(get_db),
):
    deleted = await DesignersService(db).delete(item_id, None)
    if not deleted:
        raise HTTPException(status_code=404, detail="Designers not found")
    return {"id": item_id, "deleted": True}
