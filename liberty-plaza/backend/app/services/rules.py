from datetime import date, datetime
from sqlalchemy.orm import Session
from .. import models


def evaluate_rent_status(payment: models.RentPayment, today: date | None = None) -> dict:
    today = today or date.today()
    is_paid = payment.status == "paid"
    days_overdue = (today - payment.due_date).days if (not is_paid and payment.due_date < today) else 0
    is_overdue = days_overdue > 0
    return {
        "is_overdue": is_overdue,
        "days_overdue": days_overdue,
        "display_status": "overdue" if is_overdue else payment.status,
    }


def evaluate_maintenance(req: models.MaintenanceRequest, now: datetime | None = None) -> dict:
    now = now or datetime.utcnow()
    age_days = max(0, (now - req.created_at).days)
    is_open = req.status != "resolved"
    needs_attention = is_open and (req.priority in ("urgent", "high") or age_days >= 3)
    return {
        "age_days": age_days,
        "needs_attention": needs_attention,
        "attention_reason": (
            f"{req.priority.upper()} priority" if req.priority in ("urgent", "high") else f"Open for {age_days} days"
        ) if needs_attention else None,
    }


def build_plaza_snapshot(db: Session) -> dict:
    today = date.today()
    now = datetime.utcnow()

    floors = db.query(models.Floor).order_by(models.Floor.level).all()
    shops = db.query(models.Shop).all()
    tenants = db.query(models.Tenant).filter(models.Tenant.is_active == True).all()
    payments = db.query(models.RentPayment).all()
    requests = db.query(models.MaintenanceRequest).all()

    active_shop_ids = {t.shop_id for t in tenants if t.shop_id is not None}
    vacant_shops = [s for s in shops if s.id not in active_shop_ids]
    occupied_shops = [s for s in shops if s.id in active_shop_ids]

    overdue_items = []
    paid_total = 0.0
    paid_count = 0
    unpaid_total = 0.0
    overdue_total = 0.0
    for p in payments:
        info = evaluate_rent_status(p, today)
        if p.status == "paid":
            paid_total += p.amount
            paid_count += 1
        else:
            unpaid_total += p.amount
        if info["is_overdue"]:
            overdue_total += p.amount
            overdue_items.append({
                "payment_id": p.id,
                "shop_code": p.shop.shop_code if p.shop else "N/A",
                "tenant_name": p.tenant.full_name if p.tenant else "Unknown",
                "business_name": p.tenant.business_name if p.tenant else "",
                "month_label": p.month_label,
                "amount": p.amount,
                "due_date": str(p.due_date),
                "days_overdue": info["days_overdue"],
            })

    overdue_items.sort(key=lambda x: x["days_overdue"], reverse=True)

    attention_maintenance = []
    open_count = 0
    for r in requests:
        if r.status != "resolved":
            open_count += 1
        info = evaluate_maintenance(r, now)
        if info["needs_attention"]:
            attention_maintenance.append({
                "id": r.id,
                "title": r.title,
                "shop_code": r.shop.shop_code if r.shop else (r.location_label or "Common Area"),
                "priority": r.priority,
                "status": r.status,
                "age_days": info["age_days"],
                "attention_reason": info["attention_reason"],
            })

    priority_rank = {"urgent": 0, "high": 1, "medium": 2, "low": 3}
    attention_maintenance.sort(key=lambda x: (priority_rank.get(x["priority"], 9), -x["age_days"]))

    total_shops = len(shops)
    occupancy_rate = round((len(occupied_shops) / total_shops) * 100, 1) if total_shops else 0.0

    return {
        "as_of": str(today),
        "totals": {
            "floors": len(floors),
            "shops": total_shops,
            "occupied_shops": len(occupied_shops),
            "vacant_shops": len(vacant_shops),
            "occupancy_rate": occupancy_rate,
            "active_tenants": len(tenants),
            "overdue_rent_count": len(overdue_items),
            "overdue_rent_amount": round(overdue_total, 2),
            "unpaid_rent_amount": round(unpaid_total, 2),
            "paid_rent_count": paid_count,
            "paid_rent_amount": round(paid_total, 2),
            "total_billed_amount": round(paid_total + unpaid_total, 2),
            "open_maintenance_count": open_count,
            "attention_maintenance_count": len(attention_maintenance),
        },
        "vacant_shops": [
            {
                "id": s.id,
                "shop_code": s.shop_code,
                "floor": s.floor.name if s.floor else "",
                "monthly_rent": s.monthly_rent,
                "area_sqft": s.area_sqft,
            }
            for s in vacant_shops
        ],
        "overdue_rent": overdue_items,
        "attention_maintenance": attention_maintenance,
    }