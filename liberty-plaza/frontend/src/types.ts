export interface DashboardSnapshot {
  as_of: string;
  totals: {
    floors: number;
    shops: number;
    occupied_shops: number;
    vacant_shops: number;
    occupancy_rate: number;
    active_tenants: number;
    overdue_rent_count: number;
    overdue_rent_amount: number;
    unpaid_rent_amount: number;
    open_maintenance_count: number;
    attention_maintenance_count: number;
  };
  vacant_shops: {
    id: number;
    shop_code: string;
    floor: string;
    monthly_rent: number;
    area_sqft: number | null;
  }[];
  overdue_rent: {
    payment_id: number;
    shop_code: string;
    tenant_name: string;
    business_name: string;
    month_label: string;
    amount: number;
    due_date: string;
    days_overdue: number;
  }[];
  attention_maintenance: {
    id: number;
    title: string;
    shop_code: string;
    priority: string;
    status: string;
    age_days: number;
    attention_reason: string | null;
  }[];
}

export interface FloorItem {
  id: number;
  name: string;
  level: number;
  description: string | null;
  shops: {
    id: number;
    shop_code: string;
    floor_id: number;
    area_sqft: number | null;
    monthly_rent: number;
    status: 'occupied' | 'vacant';
    tenant_name: string | null;
  }[];
}

export interface ShopItem {
  id: number;
  shop_code: string;
  floor_id: number;
  floor_name: string;
  area_sqft: number | null;
  monthly_rent: number;
  status: 'occupied' | 'vacant';
  tenant_id: number | null;
  tenant_name: string | null;
  business_name: string | null;
}

export interface TenantItem {
  id: number;
  full_name: string;
  business_name: string;
  phone: string;
  email: string | null;
  shop_id: number | null;
  shop_code: string | null;
  is_active: boolean;
  lease_start: string;
}

export interface RentItem {
  id: number;
  shop_id: number;
  shop_code: string;
  tenant_id: number;
  tenant_name: string;
  business_name: string;
  month_label: string;
  amount: number;
  due_date: string;
  paid_date: string | null;
  status: 'paid' | 'unpaid' | 'partial';
  is_overdue: boolean;
  days_overdue: number;
  display_status: string;
}

export interface MaintenanceItem {
  id: number;
  shop_id: number | null;
  shop_code: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved';
  ai_suggested_priority: string | null;
  ai_reason: string | null;
  created_at: string;
  age_days: number;
  needs_attention: boolean;
  attention_reason: string | null;
}