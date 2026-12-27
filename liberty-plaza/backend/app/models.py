from datetime import date, datetime
from sqlalchemy import Column, Integer, String, Float, Date, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship
from .database import Base


class Floor(Base):
    __tablename__ = "floors"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, unique=True)
    level = Column(Integer, nullable=False, unique=True)
    description = Column(String(255), nullable=True)

    shops = relationship("Shop", back_populates="floor", cascade="all, delete-orphan")


class Shop(Base):
    __tablename__ = "shops"

    id = Column(Integer, primary_key=True, index=True)
    shop_code = Column(String(30), nullable=False, unique=True, index=True)
    floor_id = Column(Integer, ForeignKey("floors.id", ondelete="CASCADE"), nullable=False)
    area_sqft = Column(Float, nullable=True)
    monthly_rent = Column(Float, nullable=False, default=0.0)
    notes = Column(String(255), nullable=True)

    floor = relationship("Floor", back_populates="shops")
    tenants = relationship("Tenant", back_populates="shop")
    rent_payments = relationship("RentPayment", back_populates="shop", cascade="all, delete-orphan")
    maintenance_requests = relationship("MaintenanceRequest", back_populates="shop", cascade="all, delete-orphan")


class Tenant(Base):
    __tablename__ = "tenants"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    business_name = Column(String(150), nullable=False)
    phone = Column(String(40), nullable=False)
    email = Column(String(120), nullable=True)
    shop_id = Column(Integer, ForeignKey("shops.id", ondelete="SET NULL"), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    lease_start = Column(Date, default=date.today, nullable=False)

    shop = relationship("Shop", back_populates="tenants")
    rent_payments = relationship("RentPayment", back_populates="tenant", cascade="all, delete-orphan")


class RentPayment(Base):
    __tablename__ = "rent_payments"

    id = Column(Integer, primary_key=True, index=True)
    shop_id = Column(Integer, ForeignKey("shops.id", ondelete="CASCADE"), nullable=False)
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    month_label = Column(String(30), nullable=False)
    amount = Column(Float, nullable=False)
    due_date = Column(Date, nullable=False)
    paid_date = Column(Date, nullable=True)
    status = Column(String(20), nullable=False, default="unpaid")  # paid | unpaid | partial

    shop = relationship("Shop", back_populates="rent_payments")
    tenant = relationship("Tenant", back_populates="rent_payments")


class MaintenanceRequest(Base):
    __tablename__ = "maintenance_requests"

    id = Column(Integer, primary_key=True, index=True)
    shop_id = Column(Integer, ForeignKey("shops.id", ondelete="SET NULL"), nullable=True)
    location_label = Column(String(120), nullable=True)
    title = Column(String(150), nullable=False)
    description = Column(Text, nullable=False)
    priority = Column(String(20), nullable=False, default="medium")  # low | medium | high | urgent
    status = Column(String(25), nullable=False, default="open")      # open | in_progress | resolved
    ai_suggested_priority = Column(String(20), nullable=True)
    ai_reason = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    shop = relationship("Shop", back_populates="maintenance_requests")