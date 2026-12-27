from datetime import date, datetime, timedelta
from sqlalchemy.orm import Session
from . import models


def seed_database(db: Session):
    if db.query(models.Floor).count() > 0:
        return

    today = date.today()
    now = datetime.utcnow()

    gf = models.Floor(name="Ground Floor", level=0, description="High-footfall retail storefronts")
    ff = models.Floor(name="First Floor", level=1, description="Apparel, electronics & cafes")
    sf = models.Floor(name="Second Floor", level=2, description="Offices & service studios")
    db.add_all([gf, ff, sf])
    db.flush()

    shops = [
        models.Shop(shop_code="GF-101", floor_id=gf.id, area_sqft=650, monthly_rent=95000),
        models.Shop(shop_code="GF-102", floor_id=gf.id, area_sqft=500, monthly_rent=80000),
        models.Shop(shop_code="GF-103", floor_id=gf.id, area_sqft=550, monthly_rent=85000),
        models.Shop(shop_code="FF-201", floor_id=ff.id, area_sqft=450, monthly_rent=60000),
        models.Shop(shop_code="FF-202", floor_id=ff.id, area_sqft=400, monthly_rent=55000),
        models.Shop(shop_code="FF-203", floor_id=ff.id, area_sqft=500, monthly_rent=65000),
        models.Shop(shop_code="SF-301", floor_id=sf.id, area_sqft=700, monthly_rent=70000),
        models.Shop(shop_code="SF-302", floor_id=sf.id, area_sqft=400, monthly_rent=45000),
    ]
    db.add_all(shops)
    db.flush()
    s = {sh.shop_code: sh for sh in shops}

    tenants = [
        models.Tenant(full_name="Tariq Mahmood", business_name="Prime Pharmacy", phone="0300-1122334", email="tariq@primepharma.pk", shop_id=s["GF-101"].id, lease_start=today - timedelta(days=300)),
        models.Tenant(full_name="Sanaullah Khan", business_name="Aura Perfumes Studio", phone="0301-4455667", email="sana@aurastudio.pk", shop_id=s["GF-102"].id, lease_start=today - timedelta(days=200)),
        models.Tenant(full_name="Bilal Ahmed", business_name="City Opticals", phone="0312-9988776", email="bilal@cityopticals.pk", shop_id=s["GF-103"].id, lease_start=today - timedelta(days=150)),
        models.Tenant(full_name="Hina Raza", business_name="Velvet Boutique", phone="0333-5566778", email="hina@velvet.pk", shop_id=s["FF-201"].id, lease_start=today - timedelta(days=120)),
        models.Tenant(full_name="Usman Farooq", business_name="TechZone Mobiles", phone="0345-2233445", email="usman@techzone.pk", shop_id=s["FF-202"].id, lease_start=today - timedelta(days=90)),
        models.Tenant(full_name="Kamran Siddiqui", business_name="Apex Digital Solutions", phone="0302-7788990", email="kamran@apexdigital.pk", shop_id=s["SF-301"].id, lease_start=today - timedelta(days=180)),
    ]
    db.add_all(tenants)
    db.flush()
    t = {tn.shop_id: tn for tn in tenants}

    payments = [
        models.RentPayment(shop_id=s["GF-101"].id, tenant_id=t[s["GF-101"].id].id, month_label="Dec 2026", amount=95000, due_date=today - timedelta(days=10), paid_date=today - timedelta(days=12), status="paid"),
        models.RentPayment(shop_id=s["GF-102"].id, tenant_id=t[s["GF-102"].id].id, month_label="Dec 2026", amount=80000, due_date=today - timedelta(days=15), status="unpaid"),
        models.RentPayment(shop_id=s["GF-103"].id, tenant_id=t[s["GF-103"].id].id, month_label="Dec 2026", amount=85000, due_date=today + timedelta(days=5), status="unpaid"),
        models.RentPayment(shop_id=s["FF-201"].id, tenant_id=t[s["FF-201"].id].id, month_label="Nov 2026", amount=60000, due_date=today - timedelta(days=40), status="unpaid"),
        models.RentPayment(shop_id=s["FF-202"].id, tenant_id=t[s["FF-202"].id].id, month_label="Dec 2026", amount=55000, due_date=today - timedelta(days=7), status="partial"),
        models.RentPayment(shop_id=s["SF-301"].id, tenant_id=t[s["SF-301"].id].id, month_label="Dec 2026", amount=70000, due_date=today - timedelta(days=5), paid_date=today - timedelta(days=6), status="paid"),
    ]
    db.add_all(payments)

    maintenance = [
        models.MaintenanceRequest(shop_id=s["GF-101"].id, title="Main AC water leakage near entrance", description="Water dripping onto the pharmacy floor from ceiling AC duct.", priority="urgent", status="open", created_at=now - timedelta(days=2)),
        models.MaintenanceRequest(shop_id=s["FF-202"].id, title="Flickering electrical breaker panel", description="Shop sub-panel trips twice a day under normal load.", priority="high", status="in_progress", created_at=now - timedelta(days=4)),
        models.MaintenanceRequest(shop_id=None, location_label="Second Floor Corridor", title="Two LED hallway lights out", description="Dim corridor near SF-301 and SF-302.", priority="medium", status="open", created_at=now - timedelta(days=6)),
        models.MaintenanceRequest(shop_id=s["GF-103"].id, title="Shutter grease & alignment", description="Rolling shutter is noisy when closing at night.", priority="low", status="resolved", created_at=now - timedelta(days=10)),
    ]
    db.add_all(maintenance)
    db.commit()