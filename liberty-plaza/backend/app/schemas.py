from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, Field


class FloorCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    level: int
    description: Optional[str] = None


class ShopCreate(BaseModel):
    shop_code: str = Field(..., min_length=1, max_length=30)
    floor_id: int
    area_sqft: Optional[float] = None
    monthly_rent: float = Field(..., ge=0)
    notes: Optional[str] = None


class TenantCreate(BaseModel):
    full_name: str
    business_name: str
    phone: str
    email: Optional[str] = None
    shop_id: Optional[int] = None
    lease_start: Optional[date] = None


class RentCreate(BaseModel):
    shop_id: int
    tenant_id: int
    month_label: str
    amount: float = Field(..., gt=0)
    due_date: date
    status: str = "unpaid"


class RentUpdate(BaseModel):
    status: str  # paid | unpaid | partial
    paid_date: Optional[date] = None


class MaintenanceCreate(BaseModel):
    shop_id: Optional[int] = None
    location_label: Optional[str] = None
    title: str
    description: str
    priority: str = "medium"  # low | medium | high | urgent


class MaintenanceUpdate(BaseModel):
    status: Optional[str] = None
    priority: Optional[str] = None


class AIAskRequest(BaseModel):
    question: str


class AIMaintenanceAnalyzeRequest(BaseModel):
    title: str
    description: str
    location: Optional[str] = None