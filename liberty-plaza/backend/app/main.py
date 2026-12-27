from datetime import date, datetime
from typing import Optional
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .config import settings
from .database import Base, engine, get_db, SessionLocal
from . import models, schemas
from .seed import seed_database
from .services.rules import build_plaza_snapshot, evaluate_rent_status, evaluate_maintenance
from .services.groq_ai import (
    ask_plaza_assistant,
    generate_management_summary,
    suggest_maintenance_priority,
)

Base.metadata.create_all(bind=engine)
with SessionLocal() as db:
    seed_database(db)

app = FastAPI(title="LibertyPlaza API", version="1.0.0")

origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TenantUpdate(BaseModel):
    full_name: Optional[str] = None
    business_name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    shop_id: Optional[int] = None
    is_active: Optional[bool] = None


@app.get("/")
def root():
    return {"name": "LibertyPlaza API", "docs": "/docs", "health": "/api/health"}


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "LibertyPlaza API"}


@app.get("/api/dashboard")
def get_dashboard(db: Session = Depends(get_db)):
    return build_plaza_snapshot(db)


# ---------- FLOORS & SHOPS ----------
@app.get("/api/floors")
def list_floors(db: Session = Depends(get_db)):
    floors = db.query(models.Floor).order_by(models.Floor.level).all()
    tenants = db.query(models.Tenant).filter(models.Tenant.is_active == True).all()
    tenant_by_shop = {t.shop_id: t for t in tenants if t.shop_id is not None}

    return [
        {
            "id": f.id,
            "name": f.name,
            "level": f.level,
            "description": f.description,
            "shops": [
                {
                    "id": s.id,
                    "shop_code": s.shop_code,
                    "floor_id": s.floor_id,
                    "area_sqft": s.area_sqft,
                    "monthly_rent": s.monthly_rent,
                    "status": "occupied" if s.id in tenant_by_shop else "vacant",
                    "tenant_name": tenant_by_shop[s.id].business_name if s.id in tenant_by_shop else None,
                }
                for s in f.shops
            ],
        }
        for f in floors
    ]


@app.post("/api/floors")
def create_floor(payload: schemas.FloorCreate, db: Session = Depends(get_db)):
    floor = models.Floor(**payload.model_dump())
    try:
        db.add(floor)
        db.commit()
        db.refresh(floor)
        return floor
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Floor name or level already exists")


@app.get("/api/shops")
def list_shops(db: Session = Depends(get_db)):
    shops = db.query(models.Shop).all()
    tenants = db.query(models.Tenant).filter(models.Tenant.is_active == True).all()
    tenant_by_shop = {t.shop_id: t for t in tenants if t.shop_id is not None}
    return [
        {
            "id": s.id,
            "shop_code": s.shop_code,
            "floor_id": s.floor_id,
            "floor_name": s.floor.name if s.floor else "",
            "area_sqft": s.area_sqft,
            "monthly_rent": s.monthly_rent,
            "status": "occupied" if s.id in tenant_by_shop else "vacant",
            "tenant_id": tenant_by_shop[s.id].id if s.id in tenant_by_shop else None,
            "tenant_name": tenant_by_shop[s.id].full_name if s.id in tenant_by_shop else None,
            "business_name": tenant_by_shop[s.id].business_name if s.id in tenant_by_shop else None,
        }
        for s in shops
    ]


@app.post("/api/shops")
def create_shop(payload: schemas.ShopCreate, db: Session = Depends(get_db)):
    if not db.query(models.Floor).filter(models.Floor.id == payload.floor_id).first():
        raise HTTPException(status_code=404, detail="Floor not found")
    shop = models.Shop(**payload.model_dump())
    try:
        db.add(shop)
        db.commit()
        db.refresh(shop)
        return shop
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Shop code already exists")


# ---------- TENANTS ----------
@app.get("/api/tenants")
def list_tenants(db: Session = Depends(get_db)):
    tenants = db.query(models.Tenant).order_by(models.Tenant.id.desc()).all()
    return [
        {
            "id": t.id,
            "full_name": t.full_name,
            "business_name": t.business_name,
            "phone": t.phone,
            "email": t.email,
            "shop_id": t.shop_id,
            "shop_code": t.shop.shop_code if t.shop else None,
            "is_active": t.is_active,
            "lease_start": str(t.lease_start),
        }
        for t in tenants
    ]


@app.post("/api/tenants")
def create_tenant(payload: schemas.TenantCreate, db: Session = Depends(get_db)):
    data = payload.model_dump()
    if data.get("lease_start") is None:
        data["lease_start"] = date.today()
    if data.get("shop_id") is not None:
        if not db.query(models.Shop).filter(models.Shop.id == data["shop_id"]).first():
            raise HTTPException(status_code=404, detail="Assigned shop not found")
    tenant = models.Tenant(**data)
    db.add(tenant)
    db.commit()
    db.refresh(tenant)
    return tenant


@app.patch("/api/tenants/{tenant_id}")
def update_tenant(tenant_id: int, payload: TenantUpdate, db: Session = Depends(get_db)):
    t = db.query(models.Tenant).filter(models.Tenant.id == tenant_id).first()
    if not t:
        raise HTTPException(status_code=404, detail="Tenant not found")
    data = payload.model_dump(exclude_unset=True)
    if "shop_id" in data and data["shop_id"] is not None:
        if not db.query(models.Shop).filter(models.Shop.id == data["shop_id"]).first():
            raise HTTPException(status_code=404, detail="Assigned shop not found")
    for k, v in data.items():
        setattr(t, k, v)
    db.commit()
    db.refresh(t)
    return t


# ---------- RENT ----------
@app.get("/api/rent")
def list_rent(db: Session = Depends(get_db)):
    payments = db.query(models.RentPayment).order_by(models.RentPayment.due_date.asc()).all()
    result = []
    for p in payments:
        eval_info = evaluate_rent_status(p)
        result.append({
            "id": p.id,
            "shop_id": p.shop_id,
            "shop_code": p.shop.shop_code if p.shop else "N/A",
            "tenant_id": p.tenant_id,
            "tenant_name": p.tenant.full_name if p.tenant else "Unknown",
            "business_name": p.tenant.business_name if p.tenant else "",
            "month_label": p.month_label,
            "amount": p.amount,
            "due_date": str(p.due_date),
            "paid_date": str(p.paid_date) if p.paid_date else None,
            "status": p.status,
            **eval_info,
        })
    return result


@app.post("/api/rent")
def create_rent(payload: schemas.RentCreate, db: Session = Depends(get_db)):
    payment = models.RentPayment(**payload.model_dump())
    db.add(payment)
    db.commit()
    db.refresh(payment)
    return payment


@app.patch("/api/rent/{payment_id}")
def update_rent(payment_id: int, payload: schemas.RentUpdate, db: Session = Depends(get_db)):
    p = db.query(models.RentPayment).filter(models.RentPayment.id == payment_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Rent record not found")
    p.status = payload.status
    p.paid_date = payload.paid_date or (date.today() if payload.status == "paid" else None)
    db.commit()
    db.refresh(p)
    return p


@app.delete("/api/rent/{payment_id}")
def delete_rent(payment_id: int, db: Session = Depends(get_db)):
    p = db.query(models.RentPayment).filter(models.RentPayment.id == payment_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Rent record not found")
    db.delete(p)
    db.commit()
    return {"ok": True, "deleted_id": payment_id}


# ---------- MAINTENANCE ----------
@app.get("/api/maintenance")
def list_maintenance(db: Session = Depends(get_db)):
    reqs = db.query(models.MaintenanceRequest).order_by(models.MaintenanceRequest.created_at.desc()).all()
    return [
        {
            "id": r.id,
            "shop_id": r.shop_id,
            "shop_code": r.shop.shop_code if r.shop else (r.location_label or "Common Area"),
            "title": r.title,
            "description": r.description,
            "priority": r.priority,
            "status": r.status,
            "ai_suggested_priority": r.ai_suggested_priority,
            "ai_reason": r.ai_reason,
            "created_at": r.created_at.isoformat(),
            **evaluate_maintenance(r),
        }
        for r in reqs
    ]


@app.post("/api/maintenance")
def create_maintenance(payload: schemas.MaintenanceCreate, db: Session = Depends(get_db)):
    req = models.MaintenanceRequest(**payload.model_dump())
    db.add(req)
    db.commit()
    db.refresh(req)
    return req


@app.patch("/api/maintenance/{req_id}")
def update_maintenance(req_id: int, payload: schemas.MaintenanceUpdate, db: Session = Depends(get_db)):
    req = db.query(models.MaintenanceRequest).filter(models.MaintenanceRequest.id == req_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Maintenance request not found")
    if payload.status:
        req.status = payload.status
    if payload.priority:
        req.priority = payload.priority
    req.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(req)
    return req


# ---------- GROQ AI ----------
@app.post("/api/ai/ask")
def ai_ask(payload: schemas.AIAskRequest, db: Session = Depends(get_db)):
    snapshot = build_plaza_snapshot(db)
    return ask_plaza_assistant(payload.question, snapshot)


@app.get("/api/ai/summary")
def ai_summary(db: Session = Depends(get_db)):
    snapshot = build_plaza_snapshot(db)
    return generate_management_summary(snapshot)


@app.post("/api/ai/analyze-maintenance")
def ai_analyze_maintenance(payload: schemas.AIMaintenanceAnalyzeRequest):
    return suggest_maintenance_priority(payload.title, payload.description, payload.location or "")