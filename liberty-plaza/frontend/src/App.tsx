import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard,
  Building2,
  Users,
  Receipt,
  Wrench,
  Sparkles,
  Menu,
  X,
  AlertTriangle,
  CheckCircle2,
  Send,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Bell,
  ChevronDown,
  User,
  MapPin,
  Copy,
  Check,
  ArrowUpRight,
  Settings,
} from 'lucide-react';
import { api } from './api/client';
import type {
  DashboardSnapshot,
  FloorItem,
  ShopItem,
  TenantItem,
  RentItem,
  MaintenanceItem,
} from './types';

type Tab = 'dashboard' | 'floors' | 'tenants' | 'rent' | 'maintenance' | 'ai';
type ThemeId = 'ivory' | 'noir' | 'slate' | 'emerald' | 'indigo';

const THEME_STORAGE_KEY = 'libertyplaza_theme_v1';

const THEMES: Record<
  ThemeId,
  {
    name: string;
    swatch: string;
    appBg: string;
    textMain: string;
    textMuted: string;
    sidebarBg: string;
    sidebarBorder: string;
    sidebarHover: string;
    activeNav: string;
    brandBadge: string;
    surface: string;
    surfaceSoft: string;
    border: string;
    divider: string;
    inputBg: string;
    primaryBtn: string;
    accentText: string;
    accentChip: string;
    tableHead: string;
  }
> = {
  ivory: {
    name: 'Light Ivory',
    swatch: '#f8fafc',
    appBg: 'bg-slate-50',
    textMain: 'text-slate-900',
    textMuted: 'text-slate-500',
    sidebarBg: 'bg-slate-900 text-slate-100',
    sidebarBorder: 'border-slate-800',
    sidebarHover: 'hover:bg-slate-800 hover:text-white',
    activeNav: 'bg-amber-400 text-slate-950 shadow-sm',
    brandBadge: 'bg-amber-400 text-slate-950',
    surface: 'bg-white',
    surfaceSoft: 'bg-slate-50/80',
    border: 'border-slate-200/90',
    divider: 'divide-slate-100',
    inputBg: 'bg-slate-50',
    primaryBtn: 'bg-slate-900 text-white hover:bg-slate-800',
    accentText: 'text-amber-700',
    accentChip: 'bg-amber-50 text-amber-900 border-amber-200',
    tableHead: 'bg-slate-50 text-slate-500',
  },
  noir: {
    name: 'Gold & Noir',
    swatch: '#d4af37',
    appBg: 'bg-neutral-950',
    textMain: 'text-neutral-100',
    textMuted: 'text-neutral-400',
    sidebarBg: 'bg-black text-neutral-100',
    sidebarBorder: 'border-amber-500/20',
    sidebarHover: 'hover:bg-neutral-900 hover:text-amber-300',
    activeNav: 'bg-amber-400 text-neutral-950 shadow-sm',
    brandBadge: 'bg-amber-400 text-neutral-950',
    surface: 'bg-neutral-900',
    surfaceSoft: 'bg-neutral-950/80',
    border: 'border-amber-500/25',
    divider: 'divide-neutral-800',
    inputBg: 'bg-neutral-950',
    primaryBtn: 'bg-amber-400 text-neutral-950 hover:bg-amber-300',
    accentText: 'text-amber-400',
    accentChip: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    tableHead: 'bg-neutral-950 text-neutral-400',
  },
  slate: {
    name: 'Slate Dark',
    swatch: '#1e293b',
    appBg: 'bg-slate-950',
    textMain: 'text-slate-100',
    textMuted: 'text-slate-400',
    sidebarBg: 'bg-slate-950 text-slate-100',
    sidebarBorder: 'border-slate-800',
    sidebarHover: 'hover:bg-slate-800 hover:text-white',
    activeNav: 'bg-sky-400 text-slate-950 shadow-sm',
    brandBadge: 'bg-sky-400 text-slate-950',
    surface: 'bg-slate-900',
    surfaceSoft: 'bg-slate-950/70',
    border: 'border-slate-700/80',
    divider: 'divide-slate-800',
    inputBg: 'bg-slate-950',
    primaryBtn: 'bg-sky-400 text-slate-950 hover:bg-sky-300',
    accentText: 'text-sky-400',
    accentChip: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    tableHead: 'bg-slate-950 text-slate-400',
  },
  emerald: {
    name: 'Emerald Exec',
    swatch: '#10b981',
    appBg: 'bg-emerald-50/50',
    textMain: 'text-slate-900',
    textMuted: 'text-slate-600',
    sidebarBg: 'bg-emerald-950 text-emerald-50',
    sidebarBorder: 'border-emerald-800/70',
    sidebarHover: 'hover:bg-emerald-900 hover:text-white',
    activeNav: 'bg-emerald-400 text-emerald-950 shadow-sm',
    brandBadge: 'bg-emerald-400 text-emerald-950',
    surface: 'bg-white',
    surfaceSoft: 'bg-emerald-50/60',
    border: 'border-emerald-200/90',
    divider: 'divide-emerald-100',
    inputBg: 'bg-emerald-50/50',
    primaryBtn: 'bg-emerald-700 text-white hover:bg-emerald-800',
    accentText: 'text-emerald-700',
    accentChip: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    tableHead: 'bg-emerald-50/70 text-emerald-900',
  },
  indigo: {
    name: 'Royal Indigo',
    swatch: '#4f46e5',
    appBg: 'bg-indigo-50/40',
    textMain: 'text-slate-900',
    textMuted: 'text-slate-500',
    sidebarBg: 'bg-indigo-950 text-indigo-50',
    sidebarBorder: 'border-indigo-800/70',
    sidebarHover: 'hover:bg-indigo-900 hover:text-white',
    activeNav: 'bg-indigo-400 text-indigo-950 shadow-sm',
    brandBadge: 'bg-indigo-400 text-indigo-950',
    surface: 'bg-white',
    surfaceSoft: 'bg-indigo-50/50',
    border: 'border-indigo-200/80',
    divider: 'divide-indigo-100',
    inputBg: 'bg-indigo-50/40',
    primaryBtn: 'bg-indigo-600 text-white hover:bg-indigo-700',
    accentText: 'text-indigo-700',
    accentChip: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    tableHead: 'bg-indigo-50/70 text-indigo-900',
  },
};

const fmtPKR = (n: number) => `PKR ${Number(n || 0).toLocaleString()}`;

const cleanText = (text: string) =>
  text
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/^\* /gm, '• ')
    .replace(/`/g, '');

function Badge({
  text,
  tone = 'slate',
}: {
  text: string;
  tone?: 'red' | 'amber' | 'green' | 'blue' | 'slate';
}) {
  const styles = {
    red: 'bg-red-50 text-red-700 border-red-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[tone]}`}>
      {text}
    </span>
  );
}

export default function App() {
  const [theme, setTheme] = useState<ThemeId>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY) as ThemeId | null;
      return saved && saved in THEMES ? saved : 'ivory';
    } catch {
      return 'ivory';
    }
  });
  const tTheme = THEMES[theme];
  const isDarkTheme = theme === 'noir' || theme === 'slate';

  const [tab, setTab] = useState<Tab>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ msg: string; tone?: 'ok' | 'err' } | null>(null);

  const [dashboard, setDashboard] = useState<DashboardSnapshot | null>(null);
  const [floors, setFloors] = useState<FloorItem[]>([]);
  const [shops, setShops] = useState<ShopItem[]>([]);
  const [tenants, setTenants] = useState<TenantItem[]>([]);
  const [rent, setRent] = useState<RentItem[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceItem[]>([]);

  // Delete Modal State
  const [deleteTarget, setDeleteTarget] = useState<RentItem | null>(null);
  const [deletingRent, setDeletingRent] = useState(false);

  // Header Popovers & Profile Modal
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [dismissedNotifIds, setDismissedNotifIds] = useState<string[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const [copiedBriefing, setCopiedBriefing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('');

  const headerRef = useRef<HTMLDivElement>(null);

  // Search & Filters
  const [search, setSearch] = useState('');
  const [rentFilter, setRentFilter] = useState<'all' | 'overdue' | 'unpaid' | 'paid'>('all');
  const [maintFilter, setMaintFilter] = useState<'all' | 'open' | 'in_progress' | 'resolved'>('all');

  // AI States
  const [summary, setSummary] = useState<{ ok: boolean; model?: string; answer: string } | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [question, setQuestion] = useState('Which tenants have overdue rent and what needs attention today?');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'ai'; text: string; ok?: boolean; model?: string }[]>([]);
  const [chatLoading, setChatLoading] = useState(false);

  // Forms
  const [floorForm, setFloorForm] = useState({ name: '', level: 3, description: '' });
  const [shopForm, setShopForm] = useState({ shop_code: '', floor_id: 1, area_sqft: 500, monthly_rent: 60000 });
  const [tenantForm, setTenantForm] = useState({ full_name: '', business_name: '', phone: '', email: '', shop_id: '' });
  const [rentForm, setRentForm] = useState({
    shop_id: '',
    tenant_id: '',
    month_label: 'Jan 2027',
    amount: 75000,
    due_date: '2027-01-10',
    status: 'unpaid',
  });
  const [maintForm, setMaintForm] = useState({
    shop_id: '',
    location_label: '',
    title: '',
    description: '',
    priority: 'medium',
  });
  const [aiSuggestion, setAiSuggestion] = useState<{ priority: string; reason: string; ok?: boolean } | null>(null);
  const [analyzingMaint, setAnalyzingMaint] = useState(false);

  const showToast = (msg: string, tone: 'ok' | 'err' = 'ok') => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 3400);
  };

  const selectTheme = (nextTheme: ThemeId) => {
    setTheme(nextTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // ignore storage errors
    }
    showToast(`Theme switched to ${THEMES[nextTheme].name}`);
  };

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [d, f, s, t, r, m] = await Promise.all([
        api.get('/api/dashboard'),
        api.get('/api/floors'),
        api.get('/api/shops'),
        api.get('/api/tenants'),
        api.get('/api/rent'),
        api.get('/api/maintenance'),
      ]);
      setDashboard(d.data);
      setFloors(f.data);
      if (f.data.length > 0 && !shopForm.shop_code) {
        setShopForm((prev) => ({ ...prev, floor_id: f.data[0].id }));
      }
      setShops(s.data);
      setTenants(t.data);
      setRent(r.data);
      setMaintenance(m.data);
      setLastSyncedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch {
      showToast('Backend unreachable. Confirm FastAPI is running on port 8000.', 'err');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const notifications = useMemo(() => {
    const items: { id: string; title: string; meta: string; tone: 'red' | 'amber' | 'blue'; targetTab: Tab }[] = [];

    rent
      .filter((r) => r.is_overdue)
      .forEach((r) => {
        items.push({
          id: `rent-${r.id}`,
          title: `Overdue Rent: ${r.shop_code} (${r.business_name})`,
          meta: `${fmtPKR(r.amount)} • ${r.days_overdue}d late`,
          tone: 'red',
          targetTab: 'rent',
        });
      });

    maintenance
      .filter((m) => m.status !== 'resolved' && (m.needs_attention || m.priority === 'urgent'))
      .forEach((m) => {
        items.push({
          id: `maint-${m.id}`,
          title: `Maintenance: ${m.title}`,
          meta: `${m.shop_code} • ${m.priority.toUpperCase()}`,
          tone: m.priority === 'urgent' ? 'red' : 'amber',
          targetTab: 'maintenance',
        });
      });

    const vacantCount = shops.filter((s) => s.status === 'vacant').length;
    if (vacantCount > 0) {
      items.push({
        id: 'vacant-shops',
        title: `${vacantCount} Vacant Shop${vacantCount > 1 ? 's' : ''} Available`,
        meta: 'Ready for tenant leasing',
        tone: 'blue',
        targetTab: 'floors',
      });
    }

    return items;
  }, [rent, maintenance, shops]);

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !dismissedNotifIds.includes(n.id)),
    [notifications, dismissedNotifIds]
  );

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    const out: { label: string; sub: string; targetTab: Tab }[] = [];

    shops
      .filter((s) => s.shop_code.toLowerCase().includes(q) || (s.business_name || '').toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((s) => out.push({ label: `Shop ${s.shop_code}`, sub: `${s.status.toUpperCase()} • ${fmtPKR(s.monthly_rent)}/mo`, targetTab: 'floors' }));

    tenants
      .filter((t) => t.full_name.toLowerCase().includes(q) || t.business_name.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((t) => out.push({ label: t.full_name, sub: `${t.business_name} • ${t.shop_code || 'Unassigned'}`, targetTab: 'tenants' }));

    rent
      .filter((r) => r.shop_code.toLowerCase().includes(q) || r.business_name.toLowerCase().includes(q) || r.month_label.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((r) => out.push({ label: `Rent ${r.shop_code} (${r.month_label})`, sub: `${fmtPKR(r.amount)} • ${r.status.toUpperCase()}`, targetTab: 'rent' }));

    maintenance
      .filter((m) => m.title.toLowerCase().includes(q) || m.shop_code.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((m) => out.push({ label: m.title, sub: `${m.shop_code} • ${m.priority.toUpperCase()}`, targetTab: 'maintenance' }));

    return out.slice(0, 8);
  }, [search, shops, tenants, rent, maintenance]);

  const confirmDeleteRent = async () => {
    if (!deleteTarget) return;
    setDeletingRent(true);
    try {
      await api.delete(`/api/rent/${deleteTarget.id}`);
      showToast('Rent record deleted');
      setDeleteTarget(null);
      await loadAll();
    } catch {
      showToast('Could not delete rent record', 'err');
    } finally {
      setDeletingRent(false);
    }
  };

  const handleMarkRentPaid = async (paymentId: number) => {
    try {
      await api.patch(`/api/rent/${paymentId}`, { status: 'paid' });
      showToast('Marked as Paid');
      await loadAll();
    } catch {
      showToast('Could not mark rent as paid', 'err');
    }
  };

  const fetchSummary = async () => {
    setSummaryLoading(true);
    try {
      const res = await api.get('/api/ai/summary');
      setSummary({ ok: res.data.ok, model: res.data.model, answer: res.data.answer });
    } catch {
      setSummary({ ok: false, answer: 'Summary endpoint error. Rule-based dashboard remains active.' });
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleCopyBriefing = async () => {
    if (!summary?.answer) return;
    try {
      await navigator.clipboard.writeText(cleanText(summary.answer));
      setCopiedBriefing(true);
      showToast('Briefing copied to clipboard');
      setTimeout(() => setCopiedBriefing(false), 2000);
    } catch {
      showToast('Could not copy briefing', 'err');
    }
  };

  const sendQuestion = async (qText: string) => {
    const q = qText.trim();
    if (!q) return;
    setChatHistory((prev) => [...prev, { role: 'user', text: q }]);
    setQuestion('');
    setChatLoading(true);
    try {
      const res = await api.post('/api/ai/ask', { question: q });
      setChatHistory((prev) => [
        ...prev,
        { role: 'ai', text: res.data.answer, ok: res.data.ok, model: res.data.model },
      ]);
    } catch {
      setChatHistory((prev) => [...prev, { role: 'ai', text: 'Groq request failed.', ok: false }]);
    } finally {
      setChatLoading(false);
    }
  };

  const askAI = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendQuestion(question);
  };

  const handleAnalyzeMaintenance = async () => {
    if (!maintForm.title.trim() || !maintForm.description.trim()) {
      showToast('Enter both title and description first.', 'err');
      return;
    }
    setAnalyzingMaint(true);
    try {
      const shopCode = shops.find((s) => String(s.id) === maintForm.shop_id)?.shop_code || maintForm.location_label;
      const res = await api.post('/api/ai/analyze-maintenance', {
        title: maintForm.title,
        description: maintForm.description,
        location: shopCode,
      });
      setAiSuggestion({ priority: res.data.priority, reason: res.data.reason, ok: res.data.ok });
      setMaintForm((f) => ({ ...f, priority: res.data.priority }));
    } finally {
      setAnalyzingMaint(false);
    }
  };

  const filteredRent = useMemo(() => {
    return rent.filter((r) => {
      const matchesFilter =
        rentFilter === 'all' ||
        (rentFilter === 'overdue' && r.is_overdue) ||
        (rentFilter === 'unpaid' && r.status !== 'paid') ||
        (rentFilter === 'paid' && r.status === 'paid');
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        r.shop_code.toLowerCase().includes(q) ||
        r.business_name.toLowerCase().includes(q) ||
        r.month_label.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [rent, rentFilter, search]);

  const revenueStats = useMemo(() => {
    const paidRows = rent.filter((r) => r.status === 'paid');
    const overdueRows = rent.filter((r) => r.is_overdue);
    const unpaidRows = rent.filter((r) => r.status !== 'paid');
    const collected = paidRows.reduce((sum, r) => sum + Number(r.amount || 0), 0);
    const pending = unpaidRows.reduce((sum, r) => sum + Number(r.amount || 0), 0);
    const overdueAmt = overdueRows.reduce((sum, r) => sum + Number(r.amount || 0), 0);
    const total = collected + pending;
    const collectedPct = total > 0 ? Math.round((collected / total) * 1000) / 10 : 0;
    return {
      collected,
      paidCount: paidRows.length,
      unpaidCount: unpaidRows.length,
      overdueCount: overdueRows.length,
      overdueAmt,
      pending,
      total,
      collectedPct,
    };
  }, [rent]);

  const filteredMaintenance = useMemo(() => {
    return maintenance.filter((m) => {
      const matchesFilter = maintFilter === 'all' || m.status === maintFilter;
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.shop_code.toLowerCase().includes(q) ||
        m.priority.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [maintenance, maintFilter, search]);

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
    { id: 'floors', label: 'Floors & Shops', icon: <Building2 className="w-4 h-4 shrink-0" /> },
    { id: 'tenants', label: 'Tenants', icon: <Users className="w-4 h-4 shrink-0" /> },
    { id: 'rent', label: 'Rent Ledger', icon: <Receipt className="w-4 h-4 shrink-0" /> },
    { id: 'maintenance', label: 'Maintenance', icon: <Wrench className="w-4 h-4 shrink-0" /> },
    { id: 'ai', label: 'Groq AI Copilot', icon: <Sparkles className="w-4 h-4 shrink-0" /> },
  ];

  const donutRadius = 38;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const paidArc = (revenueStats.collectedPct / 100) * donutCircumference;

  const inputClass = `px-3 py-2 rounded-xl border text-sm ${tTheme.inputBg} ${tTheme.border} ${tTheme.textMain}`;

  return (
    <div className={`h-screen overflow-hidden flex flex-col lg:flex-row ${tTheme.appBg} ${tTheme.textMain}`}>
      {/* Mobile Header */}
      <header className={`lg:hidden shrink-0 sticky top-0 z-30 border-b px-4 py-3 flex items-center justify-between ${tTheme.surface} ${tTheme.border}`}>
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-lg font-bold flex items-center justify-center ${tTheme.brandBadge}`}>LP</div>
          <div>
            <p className="font-semibold text-sm leading-tight">LibertyPlaza</p>
            <p className={`text-[11px] ${tTheme.textMuted}`}>AI Operations Suite</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileNav((v) => !v)}
          className="p-2 rounded-lg"
          aria-label="Toggle navigation"
          title="Toggle navigation"
        >
          {mobileNav ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${mobileNav ? 'fixed inset-0 z-40 bg-black/60 lg:static lg:bg-transparent' : 'hidden lg:block lg:shrink-0 lg:h-screen'}`}
        onClick={() => setMobileNav(false)}
      >
        <div
          className={`${sidebarCollapsed ? 'w-20' : 'w-64'} h-full p-3.5 flex flex-col justify-between overflow-y-auto transition-all duration-200 ${tTheme.sidebarBg}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div>
            <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'justify-between'} px-1 py-2 mb-6`}>
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={`w-9 h-9 rounded-xl font-extrabold flex items-center justify-center shrink-0 ${tTheme.brandBadge}`}>
                  LP
                </div>
                {!sidebarCollapsed && (
                  <div className="min-w-0">
                    <h1 className="font-bold text-base tracking-tight truncate">LibertyPlaza</h1>
                    <p className="text-xs opacity-70 truncate">Groq AI + Rule Engine</p>
                  </div>
                )}
              </div>
              {!sidebarCollapsed && (
                <button
                  type="button"
                  onClick={() => setSidebarCollapsed(true)}
                  className={`hidden lg:inline-flex p-1.5 rounded-lg opacity-75 ${tTheme.sidebarHover}`}
                  title="Collapse sidebar"
                  aria-label="Collapse sidebar"
                >
                  <Menu className="w-4 h-4" />
                </button>
              )}
            </div>

            {sidebarCollapsed && (
              <button
                type="button"
                onClick={() => setSidebarCollapsed(false)}
                className={`hidden lg:flex w-full items-center justify-center p-2 mb-3 rounded-xl ${tTheme.sidebarHover}`}
                title="Expand sidebar"
                aria-label="Expand sidebar"
              >
                <Menu className="w-4 h-4" />
              </button>
            )}

            <nav className="space-y-1">
              {navItems.map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      setMobileNav(false);
                    }}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center px-2' : 'gap-3 px-3'} py-2.5 rounded-xl text-sm font-medium transition ${
                      active ? tTheme.activeNav : `opacity-85 ${tTheme.sidebarHover}`
                    }`}
                  >
                    {item.icon}
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className={`border-t pt-3 px-1 text-xs opacity-80 space-y-1 ${tTheme.sidebarBorder}`}>
            <p className={`font-medium text-emerald-400 flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-1.5'}`}>
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              {!sidebarCollapsed && 'Rule Engine Independent'}
            </p>
            {!sidebarCollapsed && <p>AI suggestions are clearly separated from DB facts.</p>}
          </div>
        </div>
      </aside>

      {/* Main Scrollable Area */}
      <main className="flex-1 h-full overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl w-full mx-auto space-y-6">
          {/* Top Utility Bar (Normal flow) */}
          <div ref={headerRef} className={`rounded-2xl border shadow-sm px-4 py-3.5 flex flex-col gap-3 ${tTheme.surface} ${tTheme.border}`}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 flex-1 min-w-0">
                <button
                  type="button"
                  onClick={() => setSidebarCollapsed((v) => !v)}
                  className={`hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-xl border shrink-0 ${tTheme.border} ${tTheme.surfaceSoft}`}
                  title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                  aria-label="Toggle sidebar"
                >
                  <Menu className="w-4 h-4" />
                </button>

                <div className="relative flex-1 max-w-md">
                  <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${tTheme.textMuted}`} />
                  <input
                    value={search}
                    onFocus={() => setSearchFocused(true)}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setSearchFocused(true);
                    }}
                    placeholder="Search shops, tenants, rent, maintenance..."
                    className={`w-full pl-9 pr-8 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 ${tTheme.inputBg} ${tTheme.border} ${tTheme.textMain}`}
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      className={`absolute right-2.5 top-1/2 -translate-y-1/2 ${tTheme.textMuted}`}
                      aria-label="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {searchFocused && search.trim() && (
                    <div className={`absolute left-0 right-0 mt-1.5 rounded-2xl border shadow-xl z-30 overflow-hidden ${tTheme.surface} ${tTheme.border}`}>
                      {searchResults.length === 0 ? (
                        <p className={`px-4 py-3 text-xs ${tTheme.textMuted}`}>No matching records found.</p>
                      ) : (
                        <div className={`divide-y ${tTheme.divider}`}>
                          {searchResults.map((res, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setTab(res.targetTab);
                                setSearchFocused(false);
                              }}
                              className="w-full px-4 py-2.5 text-left hover:opacity-85 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-medium truncate">{res.label}</p>
                                <p className={`text-xs truncate ${tTheme.textMuted}`}>{res.sub}</p>
                              </div>
                              <span className={`text-[11px] font-semibold uppercase shrink-0 ${tTheme.accentText}`}>
                                {res.targetTab}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {/* Theme Settings Gear */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen((v) => !v);
                      setNotifOpen(false);
                      setProfileOpen(false);
                    }}
                    className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border ${tTheme.border} ${tTheme.surfaceSoft}`}
                    title="Theme settings"
                    aria-label="Theme settings"
                  >
                    <Settings className={`w-4 h-4 transition-transform duration-300 ${settingsOpen ? 'rotate-90' : ''}`} />
                  </button>

                  {settingsOpen && (
                    <div className={`absolute right-0 mt-2 w-64 rounded-2xl border shadow-xl z-40 p-3 space-y-2 ${tTheme.surface} ${tTheme.border}`}>
                      <div className="flex items-center justify-between px-1">
                        <p className="text-xs font-bold uppercase tracking-wide">Appearance Theme</p>
                        <span className={`text-[11px] ${tTheme.textMuted}`}>Global</span>
                      </div>
                      <div className="space-y-1">
                        {(Object.keys(THEMES) as ThemeId[]).map((key) => {
                          const item = THEMES[key];
                          const active = theme === key;
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => {
                                selectTheme(key);
                                setSettingsOpen(false);
                              }}
                              className={`w-full px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between border transition ${
                                active ? tTheme.accentChip : `${tTheme.border} ${tTheme.surfaceSoft}`
                              }`}
                            >
                              <span className="flex items-center gap-2.5">
                                <span
                                  className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                                  style={{ backgroundColor: item.swatch }}
                                />
                                {item.name}
                              </span>
                              {active && <Check className="w-3.5 h-3.5" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Notification Bell */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen((v) => !v);
                      setSettingsOpen(false);
                      setProfileOpen(false);
                    }}
                    className={`relative inline-flex items-center justify-center w-9 h-9 rounded-xl border ${tTheme.border} ${tTheme.surfaceSoft}`}
                    title="Notifications"
                    aria-label="Notifications"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadNotifications.length > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                        {unreadNotifications.length}
                      </span>
                    )}
                  </button>

                  {notifOpen && (
                    <div className={`absolute right-0 mt-2 w-80 rounded-2xl border shadow-xl z-40 overflow-hidden ${tTheme.surface} ${tTheme.border}`}>
                      <div className={`px-4 py-3 border-b flex items-center justify-between ${tTheme.border}`}>
                        <p className="text-sm font-semibold">Live Alerts</p>
                        <button
                          type="button"
                          onClick={() => setDismissedNotifIds(notifications.map((n) => n.id))}
                          className={`text-xs font-medium hover:underline ${tTheme.accentText}`}
                        >
                          Mark all read
                        </button>
                      </div>
                      <div className={`max-h-72 overflow-y-auto divide-y ${tTheme.divider}`}>
                        {notifications.length === 0 ? (
                          <p className={`p-4 text-xs text-center ${tTheme.textMuted}`}>No active alerts.</p>
                        ) : (
                          notifications.map((n) => {
                            const isUnread = !dismissedNotifIds.includes(n.id);
                            return (
                              <button
                                key={n.id}
                                type="button"
                                onClick={() => {
                                  setDismissedNotifIds((prev) => (prev.includes(n.id) ? prev : [...prev, n.id]));
                                  setTab(n.targetTab);
                                  setNotifOpen(false);
                                }}
                                className={`w-full px-4 py-3 text-left flex items-start justify-between gap-2 ${
                                  isUnread ? tTheme.surfaceSoft : ''
                                }`}
                              >
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold truncate">{n.title}</p>
                                  <p className={`text-[11px] mt-0.5 ${tTheme.textMuted}`}>{n.meta}</p>
                                </div>
                                <Badge text={n.tone.toUpperCase()} tone={n.tone} />
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile Avatar */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen((v) => !v);
                      setSettingsOpen(false);
                      setNotifOpen(false);
                    }}
                    className={`inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl border ${tTheme.border} ${tTheme.surfaceSoft}`}
                    aria-label="Profile menu"
                  >
                    <div className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center ${tTheme.brandBadge}`}>
                      AR
                    </div>
                    <span className="hidden sm:inline text-xs font-semibold">Admin</span>
                    <ChevronDown className={`w-3.5 h-3.5 ${tTheme.textMuted}`} />
                  </button>

                  {profileOpen && (
                    <div className={`absolute right-0 mt-2 w-60 rounded-2xl border shadow-xl z-40 p-2 space-y-1 ${tTheme.surface} ${tTheme.border}`}>
                      <div className={`px-3 py-2 border-b ${tTheme.border}`}>
                        <p className="text-xs font-bold">Abdur Rafay Hassan</p>
                        <p className={`text-[11px] ${tTheme.textMuted}`}>Plaza Operations Manager</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          setProfileModalOpen(true);
                        }}
                        className="w-full px-3 py-2 rounded-xl text-left text-xs font-medium flex items-center gap-2 hover:opacity-85"
                      >
                        <User className="w-3.5 h-3.5" /> View Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          loadAll();
                        }}
                        className="w-full px-3 py-2 rounded-xl text-left text-xs font-medium flex items-center gap-2 hover:opacity-85"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Sync Database
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Page Title + Sync Row */}
            <div className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-2 border-t ${tTheme.border}`}>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-2xl font-bold tracking-tight">{navItems.find((n) => n.id === tab)?.label}</h2>
                  {lastSyncedAt && (
                    <span className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${tTheme.accentChip}`}>
                      Synced {lastSyncedAt}
                    </span>
                  )}
                </div>
                <p className={`text-sm ${tTheme.textMuted}`}>
                  Centralized floors, shops, tenants, rent & maintenance with grounded Groq AI.
                </p>
              </div>
              <button
                type="button"
                onClick={loadAll}
                className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium self-start sm:self-auto ${tTheme.primaryBtn}`}
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                Sync
              </button>
            </div>
          </div>

          {/* DASHBOARD */}
          {tab === 'dashboard' && dashboard && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className={`rounded-2xl p-5 border border-t-4 border-t-slate-900 shadow-sm flex flex-col justify-between min-h-[128px] ${tTheme.surface} ${tTheme.border}`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-xs font-semibold uppercase whitespace-nowrap ${tTheme.textMuted}`}>Occupancy</p>
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${tTheme.surfaceSoft}`}>
                      <Building2 className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-3xl font-bold mt-2 tabular-nums">{dashboard.totals.occupancy_rate}%</p>
                  <p className={`text-xs mt-1 ${tTheme.textMuted}`}>
                    {dashboard.totals.occupied_shops} occupied / {dashboard.totals.vacant_shops} vacant
                  </p>
                </div>

                <div className={`rounded-2xl p-5 border border-t-4 border-t-red-600 shadow-sm flex flex-col justify-between min-h-[128px] ${tTheme.surface} ${tTheme.border}`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-red-500 uppercase whitespace-nowrap">Overdue Rent</p>
                    <div className="w-8 h-8 rounded-xl bg-red-500/15 text-red-500 flex items-center justify-center">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-3xl font-bold mt-2 text-red-500 tabular-nums">{dashboard.totals.overdue_rent_count}</p>
                  <p className={`text-xs mt-1 ${tTheme.textMuted}`}>{fmtPKR(dashboard.totals.overdue_rent_amount)} past due</p>
                </div>

                <div className={`rounded-2xl p-5 border border-t-4 border-t-amber-500 shadow-sm flex flex-col justify-between min-h-[128px] ${tTheme.surface} ${tTheme.border}`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-amber-500 uppercase whitespace-nowrap">Maintenance Alert</p>
                    <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
                      <Wrench className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-3xl font-bold mt-2 text-amber-500 tabular-nums">{dashboard.totals.attention_maintenance_count}</p>
                  <p className={`text-xs mt-1 ${tTheme.textMuted}`}>{dashboard.totals.open_maintenance_count} total open</p>
                </div>

                <div className={`rounded-2xl p-5 border border-t-4 border-t-blue-600 shadow-sm flex flex-col justify-between min-h-[128px] ${tTheme.surface} ${tTheme.border}`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-xs font-semibold uppercase whitespace-nowrap ${tTheme.textMuted}`}>Active Tenants</p>
                    <div className="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-500 flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-3xl font-bold mt-2 tabular-nums">{dashboard.totals.active_tenants}</p>
                  <p className={`text-xs mt-1 ${tTheme.textMuted}`}>Across {dashboard.totals.floors} floors</p>
                </div>
              </div>

              {/* Revenue Summary Strip */}
              <div className={`rounded-2xl p-5 border shadow-sm space-y-4 ${tTheme.surface} ${tTheme.border}`}>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                  <div>
                    <p className={`text-xs font-medium uppercase ${tTheme.textMuted}`}>Total Revenue (Paid)</p>
                    <p className="text-2xl font-bold text-emerald-500 tabular-nums whitespace-nowrap mt-0.5">
                      {fmtPKR(revenueStats.collected)}
                    </p>
                    <p className={`text-xs ${tTheme.textMuted}`}>{revenueStats.paidCount} paid records</p>
                  </div>
                  <div className={`sm:border-l sm:pl-4 ${tTheme.border}`}>
                    <p className={`text-xs font-medium uppercase ${tTheme.textMuted}`}>Pending / Unpaid</p>
                    <p className="text-xl font-bold text-amber-500 tabular-nums whitespace-nowrap mt-0.5">
                      {fmtPKR(revenueStats.pending)}
                    </p>
                    <p className={`text-xs ${tTheme.textMuted}`}>Includes overdue balance</p>
                  </div>
                  <div className={`sm:border-l sm:pl-4 ${tTheme.border}`}>
                    <p className={`text-xs font-medium uppercase ${tTheme.textMuted}`}>Total Billed</p>
                    <p className="text-xl font-bold tabular-nums whitespace-nowrap mt-0.5">
                      {fmtPKR(revenueStats.total)}
                    </p>
                    <p className={`text-xs ${tTheme.textMuted}`}>Live ledger total</p>
                  </div>
                </div>

                <div className={`space-y-2 pt-2 border-t ${tTheme.border}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold">
                      Collection Rate: <span className="text-emerald-500">{revenueStats.collectedPct}%</span>
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setRentFilter('paid');
                          setTab('rent');
                        }}
                        className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium"
                      >
                        Paid: {revenueStats.paidCount}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRentFilter('unpaid');
                          setTab('rent');
                        }}
                        className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-medium"
                      >
                        Unpaid: {revenueStats.unpaidCount}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRentFilter('overdue');
                          setTab('rent');
                        }}
                        className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 font-medium"
                      >
                        Overdue: {revenueStats.overdueCount}
                      </button>
                    </div>
                  </div>
                  <div className={`w-full h-2.5 rounded-full overflow-hidden ${isDarkTheme ? 'bg-neutral-800' : 'bg-slate-100'}`}>
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-300"
                      style={{ width: `${Math.min(100, Math.max(0, revenueStats.collectedPct))}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Visual Breakdown Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className={`rounded-2xl p-5 border shadow-sm flex flex-col sm:flex-row items-center gap-5 ${tTheme.surface} ${tTheme.border}`}>
                  <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                    <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r={donutRadius} fill="none" stroke={isDarkTheme ? '#262626' : '#f1f5f9'} strokeWidth="12" />
                      <circle
                        cx="50"
                        cy="50"
                        r={donutRadius}
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="12"
                        strokeDasharray={`${paidArc} ${donutCircumference}`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute text-center">
                      <p className="text-base font-bold tabular-nums">{revenueStats.collectedPct}%</p>
                      <p className={`text-[10px] uppercase ${tTheme.textMuted}`}>Paid</p>
                    </div>
                  </div>
                  <div className="flex-1 w-full space-y-2.5">
                    <div>
                      <h3 className="font-semibold text-sm">Rent Collection Split</h3>
                      <p className={`text-xs ${tTheme.textMuted}`}>Live breakdown from Rent Ledger records.</p>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className={`flex items-center gap-2 ${tTheme.textMuted}`}>
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Collected (Paid)
                        </span>
                        <span className="font-semibold tabular-nums">{fmtPKR(revenueStats.collected)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className={`flex items-center gap-2 ${tTheme.textMuted}`}>
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Pending (Unpaid)
                        </span>
                        <span className="font-semibold tabular-nums">{fmtPKR(revenueStats.pending)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className={`flex items-center gap-2 ${tTheme.textMuted}`}>
                          <span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Overdue Portion
                        </span>
                        <span className="font-semibold text-red-500 tabular-nums">{fmtPKR(revenueStats.overdueAmt)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className={`rounded-2xl p-5 border shadow-sm space-y-3 ${tTheme.surface} ${tTheme.border}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-sm">Floor Occupancy</h3>
                      <p className={`text-xs ${tTheme.textMuted}`}>Occupied vs total shops per floor.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTab('floors')}
                      className={`text-xs font-medium hover:underline inline-flex items-center gap-1 ${tTheme.accentText}`}
                    >
                      Manage <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-3">
                    {floors.map((f) => {
                      const total = f.shops.length || 1;
                      const occ = f.shops.filter((s) => s.status === 'occupied').length;
                      const pct = Math.round((occ / total) * 100);
                      return (
                        <div key={f.id} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium">{f.name}</span>
                            <span className={`tabular-nums ${tTheme.textMuted}`}>
                              {occ}/{f.shops.length} ({pct}%)
                            </span>
                          </div>
                          <div className={`w-full h-2 rounded-full overflow-hidden ${isDarkTheme ? 'bg-neutral-800' : 'bg-slate-100'}`}>
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${theme === 'noir' ? 'bg-amber-400' : 'bg-emerald-500'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Groq Daily Briefing */}
              <div className={`rounded-2xl p-5 border shadow-sm space-y-3 ${tTheme.surface} ${tTheme.border}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2.5 rounded-xl border ${tTheme.accentChip}`}>
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold">Groq AI Daily Management Briefing</h3>
                        <Badge text="AI Suggestion (Verify vs Tables)" tone="amber" />
                      </div>
                      <p className={`text-xs ${tTheme.textMuted}`}>Grounded in live DB snapshot as of {dashboard.as_of}.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {summary?.ok && (
                      <button
                        type="button"
                        onClick={handleCopyBriefing}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium ${tTheme.surfaceSoft} ${tTheme.border}`}
                      >
                        {copiedBriefing ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedBriefing ? 'Copied' : 'Copy'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={fetchSummary}
                      disabled={summaryLoading}
                      className={`px-4 py-2 rounded-xl text-sm font-medium disabled:opacity-60 ${tTheme.primaryBtn}`}
                    >
                      {summaryLoading ? 'Generating...' : 'Generate Briefing'}
                    </button>
                  </div>
                </div>
                {summary && (
                  <div
                    className={`p-4 rounded-xl text-sm whitespace-pre-line border ${
                      summary.ok ? `${tTheme.surfaceSoft} ${tTheme.border}` : 'bg-red-50 border-red-200 text-red-800'
                    }`}
                  >
                    {summary.model && <p className={`text-[11px] font-semibold mb-1 ${tTheme.textMuted}`}>Model: {summary.model}</p>}
                    {cleanText(summary.answer)}
                  </div>
                )}
              </div>

              {/* Actionable Queues */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className={`rounded-2xl p-5 border shadow-sm space-y-3 ${tTheme.surface} ${tTheme.border}`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-500" /> Overdue Rent (Confirmed DB Rule)
                    </h3>
                    <div className="flex items-center gap-2">
                      <Badge text={`${dashboard.overdue_rent.length} items`} tone="red" />
                      <button
                        type="button"
                        onClick={() => {
                          setRentFilter('overdue');
                          setTab('rent');
                        }}
                        className={`text-xs font-medium inline-flex items-center gap-0.5 ${tTheme.textMuted}`}
                      >
                        Ledger <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className={`divide-y ${tTheme.divider}`}>
                    {dashboard.overdue_rent.map((item) => (
                      <div key={item.payment_id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-medium text-sm truncate">
                            {item.business_name} <span className={tTheme.textMuted}>({item.shop_code})</span>
                          </p>
                          <p className={`text-xs ${tTheme.textMuted}`}>{item.month_label} • Due {item.due_date}</p>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <div className="text-right">
                            <p className="font-semibold text-sm text-red-500 tabular-nums">{fmtPKR(item.amount)}</p>
                            <Badge text={`${item.days_overdue}d late`} tone="red" />
                          </div>
                          <button
                            type="button"
                            onClick={() => handleMarkRentPaid(item.payment_id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Paid
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={`rounded-2xl p-5 border shadow-sm space-y-3 ${tTheme.surface} ${tTheme.border}`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold flex items-center gap-2">
                      <Wrench className="w-4 h-4 text-amber-500" /> Maintenance Attention Queue
                    </h3>
                    <div className="flex items-center gap-2">
                      <Badge text={`${dashboard.attention_maintenance.length} flagged`} tone="amber" />
                      <button
                        type="button"
                        onClick={() => {
                          setMaintFilter('open');
                          setTab('maintenance');
                        }}
                        className={`text-xs font-medium inline-flex items-center gap-0.5 ${tTheme.textMuted}`}
                      >
                        Queue <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className={`divide-y ${tTheme.divider}`}>
                    {dashboard.attention_maintenance.map((m) => (
                      <div key={m.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-medium text-sm truncate">{m.title}</p>
                          <p className={`text-xs ${tTheme.textMuted}`}>{m.shop_code} • {m.age_days}d open</p>
                        </div>
                        <Badge text={m.priority.toUpperCase()} tone={m.priority === 'urgent' ? 'red' : 'amber'} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Vacant Shops */}
              <div className={`rounded-2xl p-5 border shadow-sm space-y-3 ${tTheme.surface} ${tTheme.border}`}>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Vacant Shops (No Active Tenant)</h3>
                  <button
                    type="button"
                    onClick={() => setTab('tenants')}
                    className={`text-xs font-medium hover:underline inline-flex items-center gap-1 ${tTheme.accentText}`}
                  >
                    Assign Tenant <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {dashboard.vacant_shops.map((s) => (
                    <div key={s.id} className={`p-4 rounded-xl border border-dashed ${tTheme.border} ${tTheme.surfaceSoft}`}>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">{s.shop_code}</span>
                        <Badge text="VACANT" tone="blue" />
                      </div>
                      <p className={`text-xs mt-1 ${tTheme.textMuted}`}>{s.floor} • {s.area_sqft || '—'} sqft</p>
                      <p className="text-sm font-semibold mt-2 tabular-nums">{fmtPKR(s.monthly_rent)}/mo</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* FLOORS & SHOPS */}
          {tab === 'floors' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className={`rounded-2xl p-4 border border-t-4 border-t-slate-900 shadow-sm ${tTheme.surface} ${tTheme.border}`}>
                  <p className={`text-xs font-semibold uppercase ${tTheme.textMuted}`}>Total Floors</p>
                  <p className="text-2xl font-bold mt-1 tabular-nums">{floors.length}</p>
                </div>
                <div className={`rounded-2xl p-4 border border-t-4 border-t-emerald-600 shadow-sm ${tTheme.surface} ${tTheme.border}`}>
                  <p className="text-xs font-semibold text-emerald-500 uppercase">Occupied Shops</p>
                  <p className="text-2xl font-bold mt-1 text-emerald-500 tabular-nums">
                    {shops.filter((s) => s.status === 'occupied').length} / {shops.length}
                  </p>
                </div>
                <div className={`rounded-2xl p-4 border border-t-4 border-t-blue-600 shadow-sm ${tTheme.surface} ${tTheme.border}`}>
                  <p className="text-xs font-semibold text-blue-500 uppercase">Vacant Potential</p>
                  <p className="text-2xl font-bold mt-1 text-blue-500 tabular-nums">
                    {fmtPKR(shops.filter((s) => s.status === 'vacant').reduce((acc, s) => acc + Number(s.monthly_rent || 0), 0))}/mo
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await api.post('/api/floors', floorForm);
                      setFloorForm({ name: '', level: floors.length + 1, description: '' });
                      showToast('Floor added');
                      loadAll();
                    } catch (err: any) {
                      showToast(err?.response?.data?.detail || 'Could not add floor', 'err');
                    }
                  }}
                  className={`p-5 rounded-2xl border shadow-sm space-y-3 ${tTheme.surface} ${tTheme.border}`}
                >
                  <h3 className="font-semibold">Add Floor</h3>
                  <input required placeholder="Floor Name (e.g., Third Floor)" value={floorForm.name} onChange={(e) => setFloorForm({ ...floorForm, name: e.target.value })} className={`w-full ${inputClass}`} />
                  <div className="grid grid-cols-2 gap-3">
                    <input type="number" required placeholder="Level" value={floorForm.level} onChange={(e) => setFloorForm({ ...floorForm, level: Number(e.target.value) })} className={inputClass} />
                    <input placeholder="Description" value={floorForm.description} onChange={(e) => setFloorForm({ ...floorForm, description: e.target.value })} className={inputClass} />
                  </div>
                  <button className={`px-4 py-2 rounded-xl text-sm font-medium ${tTheme.primaryBtn}`}>Save Floor</button>
                </form>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await api.post('/api/shops', shopForm);
                      setShopForm({ ...shopForm, shop_code: '' });
                      showToast('Shop added');
                      loadAll();
                    } catch (err: any) {
                      showToast(err?.response?.data?.detail || 'Could not add shop', 'err');
                    }
                  }}
                  className={`p-5 rounded-2xl border shadow-sm space-y-3 ${tTheme.surface} ${tTheme.border}`}
                >
                  <h3 className="font-semibold">Add Shop</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <input required placeholder="Code (e.g., TF-401)" value={shopForm.shop_code} onChange={(e) => setShopForm({ ...shopForm, shop_code: e.target.value })} className={inputClass} />
                    <select value={shopForm.floor_id} onChange={(e) => setShopForm({ ...shopForm, floor_id: Number(e.target.value) })} className={inputClass}>
                      {floors.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                    </select>
                    <input type="number" placeholder="Area sqft" value={shopForm.area_sqft} onChange={(e) => setShopForm({ ...shopForm, area_sqft: Number(e.target.value) })} className={inputClass} />
                    <input type="number" required placeholder="Monthly Rent" value={shopForm.monthly_rent} onChange={(e) => setShopForm({ ...shopForm, monthly_rent: Number(e.target.value) })} className={inputClass} />
                  </div>
                  <button className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 text-sm font-semibold hover:bg-amber-500">Save Shop</button>
                </form>
              </div>

              {floors.map((f) => (
                <div key={f.id} className={`p-5 rounded-2xl border shadow-sm space-y-3 ${tTheme.surface} ${tTheme.border}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{f.name}</h3>
                      <p className={`text-xs ${tTheme.textMuted}`}>{f.description || `Level ${f.level}`}</p>
                    </div>
                    <Badge text={`${f.shops.length} shops`} tone="slate" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {f.shops.map((s) => (
                      <div key={s.id} className={`p-3.5 rounded-xl border ${tTheme.border} ${tTheme.surfaceSoft}`}>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm">{s.shop_code}</span>
                          <Badge text={s.status.toUpperCase()} tone={s.status === 'occupied' ? 'green' : 'blue'} />
                        </div>
                        <p className={`text-xs mt-1.5 truncate ${tTheme.textMuted}`}>{s.tenant_name || 'Unassigned / Vacant'}</p>
                        <p className="text-xs font-medium mt-1 tabular-nums">{fmtPKR(s.monthly_rent)}/mo</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TENANTS */}
          {tab === 'tenants' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className={`rounded-2xl p-4 border border-t-4 border-t-blue-600 shadow-sm ${tTheme.surface} ${tTheme.border}`}>
                  <p className={`text-xs font-semibold uppercase ${tTheme.textMuted}`}>Active Tenants</p>
                  <p className="text-2xl font-bold mt-1 tabular-nums">{tenants.length}</p>
                </div>
                <div className={`rounded-2xl p-4 border border-t-4 border-t-emerald-600 shadow-sm ${tTheme.surface} ${tTheme.border}`}>
                  <p className="text-xs font-semibold text-emerald-500 uppercase">Assigned Shops</p>
                  <p className="text-2xl font-bold mt-1 text-emerald-500 tabular-nums">
                    {tenants.filter((t) => t.shop_id !== null).length}
                  </p>
                </div>
                <div className={`rounded-2xl p-4 border border-t-4 border-t-amber-500 shadow-sm ${tTheme.surface} ${tTheme.border}`}>
                  <p className="text-xs font-semibold text-amber-500 uppercase">Vacant Slots</p>
                  <p className="text-2xl font-bold mt-1 text-amber-500 tabular-nums">
                    {shops.filter((s) => s.status === 'vacant').length}
                  </p>
                </div>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.post('/api/tenants', {
                    ...tenantForm,
                    shop_id: tenantForm.shop_id ? Number(tenantForm.shop_id) : null,
                  });
                  setTenantForm({ full_name: '', business_name: '', phone: '', email: '', shop_id: '' });
                  showToast('Tenant added');
                  loadAll();
                }}
                className={`p-5 rounded-2xl border shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 ${tTheme.surface} ${tTheme.border}`}
              >
                <input required placeholder="Full Name" value={tenantForm.full_name} onChange={(e) => setTenantForm({ ...tenantForm, full_name: e.target.value })} className={inputClass} />
                <input required placeholder="Business Name" value={tenantForm.business_name} onChange={(e) => setTenantForm({ ...tenantForm, business_name: e.target.value })} className={inputClass} />
                <input required placeholder="Phone" value={tenantForm.phone} onChange={(e) => setTenantForm({ ...tenantForm, phone: e.target.value })} className={inputClass} />
                <input placeholder="Email" value={tenantForm.email} onChange={(e) => setTenantForm({ ...tenantForm, email: e.target.value })} className={inputClass} />
                <select value={tenantForm.shop_id} onChange={(e) => setTenantForm({ ...tenantForm, shop_id: e.target.value })} className={inputClass}>
                  <option value="">Assign Shop (Optional)</option>
                  {shops.map((s) => <option key={s.id} value={s.id}>{s.shop_code} ({s.status})</option>)}
                </select>
                <button className={`px-4 py-2 rounded-xl text-sm font-medium ${tTheme.primaryBtn}`}>Add Tenant</button>
              </form>

              <div className={`rounded-2xl border shadow-sm overflow-x-auto ${tTheme.surface} ${tTheme.border}`}>
                <table className="w-full text-sm text-left">
                  <thead className={`border-b text-xs uppercase ${tTheme.tableHead} ${tTheme.border}`}>
                    <tr>
                      <th className="px-4 py-3">Tenant</th>
                      <th className="px-4 py-3">Business</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3">Assign / Reassign Shop</th>
                      <th className="px-4 py-3">Lease Start</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${tTheme.divider}`}>
                    {tenants.map((t) => (
                      <tr key={t.id}>
                        <td className="px-4 py-3 font-medium">{t.full_name}</td>
                        <td className="px-4 py-3">{t.business_name}</td>
                        <td className={`px-4 py-3 ${tTheme.textMuted}`}>{t.phone}</td>
                        <td className="px-4 py-3">
                          <select
                            value={t.shop_id ?? ''}
                            onChange={async (e) => {
                              const val = e.target.value ? Number(e.target.value) : null;
                              await api.patch(`/api/tenants/${t.id}`, { shop_id: val });
                              showToast('Shop assignment updated');
                              loadAll();
                            }}
                            className={`px-2.5 py-1.5 rounded-lg border text-xs ${tTheme.inputBg} ${tTheme.border} ${tTheme.textMain}`}
                          >
                            <option value="">Unassigned</option>
                            {shops.map((s) => (
                              <option key={s.id} value={s.id}>{s.shop_code}</option>
                            ))}
                          </select>
                        </td>
                        <td className={`px-4 py-3 ${tTheme.textMuted}`}>{t.lease_start}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* RENT */}
          {tab === 'rent' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className={`rounded-2xl p-4 border border-t-4 border-t-emerald-600 shadow-sm ${tTheme.surface} ${tTheme.border}`}>
                  <p className="text-xs font-semibold text-emerald-500 uppercase">Collected (Paid)</p>
                  <p className="text-2xl font-bold mt-1 text-emerald-500 tabular-nums">{fmtPKR(revenueStats.collected)}</p>
                </div>
                <div className={`rounded-2xl p-4 border border-t-4 border-t-amber-500 shadow-sm ${tTheme.surface} ${tTheme.border}`}>
                  <p className="text-xs font-semibold text-amber-500 uppercase">Pending / Unpaid</p>
                  <p className="text-2xl font-bold mt-1 text-amber-500 tabular-nums">{fmtPKR(revenueStats.pending)}</p>
                </div>
                <div className={`rounded-2xl p-4 border border-t-4 border-t-red-600 shadow-sm ${tTheme.surface} ${tTheme.border}`}>
                  <p className="text-xs font-semibold text-red-500 uppercase">Overdue Balance</p>
                  <p className="text-2xl font-bold mt-1 text-red-500 tabular-nums">{fmtPKR(revenueStats.overdueAmt)}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {(['all', 'overdue', 'unpaid', 'paid'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setRentFilter(f)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize border ${
                      rentFilter === f ? tTheme.primaryBtn : `${tTheme.surface} ${tTheme.border}`
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.post('/api/rent', {
                    ...rentForm,
                    shop_id: Number(rentForm.shop_id),
                    tenant_id: Number(rentForm.tenant_id),
                    amount: Number(rentForm.amount),
                  });
                  showToast('Rent record added');
                  loadAll();
                }}
                className={`p-5 rounded-2xl border shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 ${tTheme.surface} ${tTheme.border}`}
              >
                <select required value={rentForm.shop_id} onChange={(e) => setRentForm({ ...rentForm, shop_id: e.target.value })} className={inputClass}>
                  <option value="">Select Shop</option>
                  {shops.map((s) => <option key={s.id} value={s.id}>{s.shop_code}</option>)}
                </select>
                <select required value={rentForm.tenant_id} onChange={(e) => setRentForm({ ...rentForm, tenant_id: e.target.value })} className={inputClass}>
                  <option value="">Select Tenant</option>
                  {tenants.map((t) => <option key={t.id} value={t.id}>{t.business_name}</option>)}
                </select>
                <input required placeholder="Month" value={rentForm.month_label} onChange={(e) => setRentForm({ ...rentForm, month_label: e.target.value })} className={inputClass} />
                <input type="number" required value={rentForm.amount} onChange={(e) => setRentForm({ ...rentForm, amount: Number(e.target.value) })} className={inputClass} />
                <input type="date" required value={rentForm.due_date} onChange={(e) => setRentForm({ ...rentForm, due_date: e.target.value })} className={inputClass} />
                <button className={`px-4 py-2 rounded-xl text-sm font-medium ${tTheme.primaryBtn}`}>Record Rent</button>
              </form>

              <div className={`rounded-2xl border shadow-sm overflow-x-auto ${tTheme.surface} ${tTheme.border}`}>
                <table className="w-full text-sm text-left">
                  <thead className={`border-b text-xs uppercase ${tTheme.tableHead} ${tTheme.border}`}>
                    <tr>
                      <th className="px-4 py-3">Shop / Tenant</th>
                      <th className="px-4 py-3">Period</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Due Date</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right w-48">Action</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${tTheme.divider}`}>
                    {filteredRent.map((r) => (
                      <tr key={r.id} className="align-middle">
                        <td className="px-4 py-3">
                          <p className="font-medium">{r.shop_code}</p>
                          <p className={`text-xs ${tTheme.textMuted}`}>{r.business_name}</p>
                        </td>
                        <td className="px-4 py-3">{r.month_label}</td>
                        <td className="px-4 py-3 font-medium whitespace-nowrap tabular-nums">{fmtPKR(r.amount)}</td>
                        <td className={`px-4 py-3 whitespace-nowrap ${tTheme.textMuted}`}>{r.due_date}</td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <Badge
                            text={r.is_overdue ? `OVERDUE (${r.days_overdue}d)` : r.status.toUpperCase()}
                            tone={r.is_overdue ? 'red' : r.status === 'paid' ? 'green' : 'amber'}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2 min-h-[32px]">
                            {r.status !== 'paid' ? (
                              <button
                                type="button"
                                onClick={() => handleMarkRentPaid(r.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 whitespace-nowrap"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" /> Mark Paid
                              </button>
                            ) : (
                              <span className={`text-xs whitespace-nowrap ${tTheme.textMuted}`}>Paid {r.paid_date}</span>
                            )}
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(r)}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-red-500 hover:bg-red-500/10 border border-red-500/30 shrink-0"
                              title="Delete record"
                              aria-label="Delete rent record"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MAINTENANCE */}
          {tab === 'maintenance' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className={`rounded-2xl p-4 border border-t-4 border-t-amber-500 shadow-sm ${tTheme.surface} ${tTheme.border}`}>
                  <p className="text-xs font-semibold text-amber-500 uppercase">Open / Active</p>
                  <p className="text-2xl font-bold mt-1 text-amber-500 tabular-nums">
                    {maintenance.filter((m) => m.status !== 'resolved').length}
                  </p>
                </div>
                <div className={`rounded-2xl p-4 border border-t-4 border-t-red-600 shadow-sm ${tTheme.surface} ${tTheme.border}`}>
                  <p className="text-xs font-semibold text-red-500 uppercase">Urgent / Flagged</p>
                  <p className="text-2xl font-bold mt-1 text-red-500 tabular-nums">
                    {maintenance.filter((m) => m.status !== 'resolved' && (m.needs_attention || m.priority === 'urgent')).length}
                  </p>
                </div>
                <div className={`rounded-2xl p-4 border border-t-4 border-t-emerald-600 shadow-sm ${tTheme.surface} ${tTheme.border}`}>
                  <p className="text-xs font-semibold text-emerald-500 uppercase">Resolved</p>
                  <p className="text-2xl font-bold mt-1 text-emerald-500 tabular-nums">
                    {maintenance.filter((m) => m.status === 'resolved').length}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {(['all', 'open', 'in_progress', 'resolved'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setMaintFilter(f)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize border ${
                      maintFilter === f ? tTheme.primaryBtn : `${tTheme.surface} ${tTheme.border}`
                    }`}
                  >
                    {f.replace('_', ' ')}
                  </button>
                ))}
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.post('/api/maintenance', {
                    ...maintForm,
                    shop_id: maintForm.shop_id ? Number(maintForm.shop_id) : null,
                  });
                  setMaintForm({ shop_id: '', location_label: '', title: '', description: '', priority: 'medium' });
                  setAiSuggestion(null);
                  showToast('Maintenance request created');
                  loadAll();
                }}
                className={`p-5 rounded-2xl border shadow-sm space-y-3 ${tTheme.surface} ${tTheme.border}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold">New Maintenance Request</h3>
                  <button
                    type="button"
                    onClick={handleAnalyzeMaintenance}
                    disabled={analyzingMaint}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${tTheme.accentChip}`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {analyzingMaint ? 'Analyzing...' : 'Suggest Priority with Groq AI'}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select value={maintForm.shop_id} onChange={(e) => setMaintForm({ ...maintForm, shop_id: e.target.value })} className={inputClass}>
                    <option value="">Shop (Optional)</option>
                    {shops.map((s) => <option key={s.id} value={s.id}>{s.shop_code}</option>)}
                  </select>
                  <input placeholder="Common Area (if no shop)" value={maintForm.location_label} onChange={(e) => setMaintForm({ ...maintForm, location_label: e.target.value })} className={inputClass} />
                  <select value={maintForm.priority} onChange={(e) => setMaintForm({ ...maintForm, priority: e.target.value })} className={inputClass}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <input required placeholder="Issue Title" value={maintForm.title} onChange={(e) => setMaintForm({ ...maintForm, title: e.target.value })} className={`w-full ${inputClass}`} />
                <textarea required rows={2} placeholder="Describe the issue..." value={maintForm.description} onChange={(e) => setMaintForm({ ...maintForm, description: e.target.value })} className={`w-full ${inputClass}`} />
                {aiSuggestion && (
                  <p className={`text-xs border px-3 py-2 rounded-xl ${tTheme.accentChip}`}>
                    <strong>AI Suggestion (Review before submit):</strong> {aiSuggestion.priority.toUpperCase()} — {cleanText(aiSuggestion.reason)}
                  </p>
                )}
                <button className={`px-4 py-2 rounded-xl text-sm font-medium ${tTheme.primaryBtn}`}>Submit Request</button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredMaintenance.map((m) => (
                  <div
                    key={m.id}
                    className={`p-5 rounded-2xl border border-t-4 shadow-sm space-y-2.5 ${tTheme.surface} ${tTheme.border} ${
                      m.priority === 'urgent' ? 'border-t-red-600' : m.priority === 'high' ? 'border-t-amber-500' : 'border-t-slate-400'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-semibold text-sm">{m.title}</h4>
                        <p className={`text-xs ${tTheme.textMuted}`}>
                          {m.shop_code} • {m.age_days}d old {m.needs_attention && '• Flagged'}
                        </p>
                      </div>
                      <Badge text={m.priority.toUpperCase()} tone={m.priority === 'urgent' ? 'red' : m.priority === 'high' ? 'amber' : 'slate'} />
                    </div>
                    <p className={`text-sm ${tTheme.textMuted}`}>{m.description}</p>
                    <div className={`flex items-center justify-between pt-2 border-t gap-2 ${tTheme.border}`}>
                      <Badge text={m.status.replace('_', ' ').toUpperCase()} tone={m.status === 'resolved' ? 'green' : 'blue'} />
                      <select
                        value={m.status}
                        onChange={async (e) => {
                          await api.patch(`/api/maintenance/${m.id}`, { status: e.target.value });
                          showToast('Status updated');
                          loadAll();
                        }}
                        className={`text-xs border rounded-lg px-2 py-1 ${tTheme.inputBg} ${tTheme.border} ${tTheme.textMain}`}
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* GROQ AI COPILOT */}
          {tab === 'ai' && (
            <div className={`rounded-2xl border shadow-sm p-5 space-y-4 ${tTheme.surface} ${tTheme.border}`}>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="font-semibold">AI Plaza Assistant</h3>
                  <p className={`text-xs ${tTheme.textMuted}`}>
                    Grounded in live DB records. Distinguishes confirmed facts from AI recommendations.
                  </p>
                </div>
                <Badge text="Server-Side Groq API" tone="blue" />
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  'Which tenants have overdue rent and what needs attention today?',
                  'Summarize collected vs pending rent revenue.',
                  'Which shops are vacant and what is their monthly potential?',
                ].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={chatLoading}
                    onClick={() => sendQuestion(prompt)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition ${tTheme.surfaceSoft} ${tTheme.border}`}
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <div className={`space-y-3 max-h-[420px] overflow-y-auto p-3.5 rounded-xl border ${tTheme.surfaceSoft} ${tTheme.border}`}>
                {chatHistory.length === 0 && (
                  <p className={`text-sm text-center py-8 ${tTheme.textMuted}`}>
                    Ask about overdue rent, vacant shops, or urgent maintenance.
                  </p>
                )}
                {chatHistory.map((msg, i) => (
                  <div
                    key={i}
                    className={`p-3.5 rounded-2xl text-sm whitespace-pre-line max-w-3xl ${
                      msg.role === 'user'
                        ? `${tTheme.primaryBtn} ml-auto`
                        : `border ${tTheme.surface} ${tTheme.border}`
                    }`}
                  >
                    {msg.role === 'ai' && msg.model && (
                      <p className={`text-[11px] mb-1 ${tTheme.textMuted}`}>
                        {msg.ok ? `Groq (${msg.model})` : 'Fallback Response'}
                      </p>
                    )}
                    {msg.role === 'ai' ? cleanText(msg.text) : msg.text}
                  </div>
                ))}
                {chatLoading && <p className={`text-xs ${tTheme.textMuted}`}>Analyzing live plaza snapshot...</p>}
              </div>

              <form onSubmit={askAI} className="flex gap-2">
                <input
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="e.g., Which tenants have overdue rent?"
                  className={`flex-1 px-4 py-2.5 rounded-xl border text-sm ${tTheme.inputBg} ${tTheme.border} ${tTheme.textMain}`}
                />
                <button
                  disabled={chatLoading}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-semibold text-sm hover:bg-amber-500 disabled:opacity-60"
                >
                  <Send className="w-4 h-4" /> Ask
                </button>
              </form>
            </div>
          )}
        </div>
      </main>

      {/* Profile Modal */}
      {profileModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setProfileModalOpen(false)}
        >
          <div
            className={`w-full max-w-sm rounded-2xl border shadow-2xl p-6 space-y-4 ${tTheme.surface} ${tTheme.border}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-2xl font-extrabold flex items-center justify-center text-lg ${tTheme.brandBadge}`}>
                AR
              </div>
              <div>
                <h3 className="font-bold">Abdur Rafay Hassan</h3>
                <p className={`text-xs ${tTheme.textMuted}`}>Plaza Operations Manager</p>
              </div>
            </div>
            <div className={`text-xs space-y-1.5 border-t pt-3 ${tTheme.border} ${tTheme.textMuted}`}>
              <p className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> LibertyPlaza • D.I. Khan
              </p>
              <p className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Grounded Rule Engine + Groq AI
              </p>
            </div>
            <button
              type="button"
              onClick={() => setProfileModalOpen(false)}
              className={`w-full py-2 rounded-xl text-sm font-medium ${tTheme.primaryBtn}`}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Full-Screen Centered Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => !deletingRent && setDeleteTarget(null)}
        >
          <div
            className={`w-full max-w-md rounded-2xl border shadow-2xl p-6 space-y-4 ${tTheme.surface} ${tTheme.border}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/15 text-red-500 border border-red-500/30 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold">Delete Rent Record</h3>
                <p className={`text-sm mt-1 ${tTheme.textMuted}`}>
                  Are you sure you want to delete the rent record for{' '}
                  <span className="font-semibold">{deleteTarget.shop_code}</span> (
                  {deleteTarget.month_label}, {fmtPKR(deleteTarget.amount)})? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deletingRent}
                onClick={() => setDeleteTarget(null)}
                className={`px-4 py-2 rounded-xl border text-sm font-medium disabled:opacity-60 ${tTheme.border}`}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingRent}
                onClick={confirmDeleteRent}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-60"
              >
                <Trash2 className="w-4 h-4" />
                {deletingRent ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 text-white text-sm px-4 py-2.5 rounded-xl shadow-lg border ${
            toast.tone === 'err' ? 'bg-red-900 border-red-700' : 'bg-slate-900 border-slate-700'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}