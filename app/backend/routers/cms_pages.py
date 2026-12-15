import json
from datetime import date, datetime
from typing import Optional

from core.database import get_db
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, ConfigDict
from services.cms_pages import CmsPagesService
from sqlalchemy.ext.asyncio import AsyncSession


router = APIRouter(prefix="/api/v1/entities/cms_pages", tags=["cms_pages"])


class CmsPagesData(BaseModel):
    slug: str
    title: str
    summary: Optional[str] = None
    body: Optional[str] = None
    kind: str
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    published: bool
    updated_on: Optional[str] = None


class CmsPagesUpdateData(BaseModel):
    slug: Optional[str] = None
    title: Optional[str] = None
    summary: Optional[str] = None
    body: Optional[str] = None
    kind: Optional[str] = None
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    published: Optional[bool] = None
    updated_on: Optional[str] = None


class CmsPagesResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    slug: str
    title: str
    summary: Optional[str] = None
    body: Optional[str] = None
    kind: str
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    published: bool
    updated_on: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class CmsPagesListResponse(BaseModel):
    items: list[CmsPagesResponse]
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


@router.get("", response_model=CmsPagesListResponse)
async def query_items(
    query: str | None = Query(None),
    sort: str | None = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=2000),
    fields: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    try:
        return await CmsPagesService(db).get_list(
            skip=skip, limit=limit, query=parse_query(query), sort=sort, user_id=None
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/all", response_model=CmsPagesListResponse)
async def query_all_items(
    query: str | None = Query(None),
    sort: str | None = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=2000),
    fields: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    try:
        return await CmsPagesService(db).get_list(
            skip=skip, limit=limit, query=parse_query(query), sort=sort
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/{item_id}", response_model=CmsPagesResponse)
async def get_item(
    item_id: int,
    db: AsyncSession = Depends(get_db),
):
    item = await CmsPagesService(db).get_by_id(item_id, None)
    if item is None:
        raise HTTPException(status_code=404, detail="CmsPages not found")
    return item


@router.post("", response_model=CmsPagesResponse, status_code=201)
async def create_item(
    data: CmsPagesData,
    db: AsyncSession = Depends(get_db),
):
    return await CmsPagesService(db).create(data.model_dump(exclude_unset=True), None)


@router.put("/{item_id}", response_model=CmsPagesResponse)
async def update_item(
    item_id: int,
    data: CmsPagesUpdateData,
    db: AsyncSession = Depends(get_db),
):
    item = await CmsPagesService(db).update(
        item_id, data.model_dump(exclude_unset=True), None
    )
    if item is None:
        raise HTTPException(status_code=404, detail="CmsPages not found")
    return item


@router.delete("/{item_id}")
async def delete_item(
    item_id: int,
    db: AsyncSession = Depends(get_db),
):
    deleted = await CmsPagesService(db).delete(item_id, None)
    if not deleted:
        raise HTTPException(status_code=404, detail="CmsPages not found")
    return {"id": item_id, "deleted": True}
