import json
from datetime import date, datetime
from typing import Optional

from core.database import get_db
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, ConfigDict
from services.demands import DemandsService
from sqlalchemy.ext.asyncio import AsyncSession


router = APIRouter(prefix="/api/v1/entities/demands", tags=["demands"])


class DemandsData(BaseModel):
    shop: str
    category: str
    level: Optional[str] = None
    scenes: Optional[str] = None
    budget: Optional[str] = None
    contact: str
    brief: str
    status: str
    recommended_ids: Optional[str] = None
    hired_id: Optional[int] = None
    seed_key: Optional[str] = None


class DemandsUpdateData(BaseModel):
    shop: Optional[str] = None
    category: Optional[str] = None
    level: Optional[str] = None
    scenes: Optional[str] = None
    budget: Optional[str] = None
    contact: Optional[str] = None
    brief: Optional[str] = None
    status: Optional[str] = None
    recommended_ids: Optional[str] = None
    hired_id: Optional[int] = None
    seed_key: Optional[str] = None


class DemandsResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    shop: str
    category: str
    level: Optional[str] = None
    scenes: Optional[str] = None
    budget: Optional[str] = None
    contact: str
    brief: str
    status: str
    recommended_ids: Optional[str] = None
    hired_id: Optional[int] = None
    seed_key: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class DemandsListResponse(BaseModel):
    items: list[DemandsResponse]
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


@router.get("", response_model=DemandsListResponse)
async def query_items(
    query: str | None = Query(None),
    sort: str | None = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=2000),
    fields: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    try:
        return await DemandsService(db).get_list(
            skip=skip, limit=limit, query=parse_query(query), sort=sort, user_id=None
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/all", response_model=DemandsListResponse)
async def query_all_items(
    query: str | None = Query(None),
    sort: str | None = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=2000),
    fields: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    try:
        return await DemandsService(db).get_list(
            skip=skip, limit=limit, query=parse_query(query), sort=sort
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/{item_id}", response_model=DemandsResponse)
async def get_item(
    item_id: int,
    db: AsyncSession = Depends(get_db),
):
    item = await DemandsService(db).get_by_id(item_id, None)
    if item is None:
        raise HTTPException(status_code=404, detail="Demands not found")
    return item


@router.post("", response_model=DemandsResponse, status_code=201)
async def create_item(
    data: DemandsData,
    db: AsyncSession = Depends(get_db),
):
    return await DemandsService(db).create(data.model_dump(exclude_unset=True), None)


@router.put("/{item_id}", response_model=DemandsResponse)
async def update_item(
    item_id: int,
    data: DemandsUpdateData,
    db: AsyncSession = Depends(get_db),
):
    item = await DemandsService(db).update(
        item_id, data.model_dump(exclude_unset=True), None
    )
    if item is None:
        raise HTTPException(status_code=404, detail="Demands not found")
    return item


@router.delete("/{item_id}")
async def delete_item(
    item_id: int,
    db: AsyncSession = Depends(get_db),
):
    deleted = await DemandsService(db).delete(item_id, None)
    if not deleted:
        raise HTTPException(status_code=404, detail="Demands not found")
    return {"id": item_id, "deleted": True}
