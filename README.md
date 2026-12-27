# LibertyPlaza — AI-Powered Plaza Management System

**LibertyPlaza** is a full-stack commercial plaza management application that centralizes floors, shops, tenants, rent payments, and maintenance requests with a grounded **Groq AI** operations assistant and an independent **rule-based engine**.

## Tech Stack
- **Frontend:** React, TypeScript, Tailwind CSS, Lucide Icons, Vite
- **Backend:** FastAPI, SQLAlchemy, SQLite, Pydantic
- **AI Integration:** Groq API (server-side only via `GROQ_API_KEY`)

## Key Features
- **Operations Dashboard:** Live occupancy rate, overdue rent alerts, maintenance attention queue, active tenants, revenue collection progress bar (`Paid`, `Pending`, `Total Billed`), SVG rent-split donut chart, and floor-wise occupancy bars.
- **Floors & Shops Management:** Add and view floors and shops with occupied/vacant status, area (sqft), and monthly rent.
- **Tenants Management:** Add tenants, view lease start dates, and assign/reassign shops with real-time occupancy sync.
- **Rent Ledger:** Record rent, track due dates, filter by `All`, `Overdue`, `Unpaid`, and `Paid`, mark payments as paid with instant dashboard sync, and delete records via a confirmation modal.
- **Maintenance Requests:** Create requests for shops or common areas, update status (`Open`, `In Progress`, `Resolved`), and use **Suggest Priority with Groq AI** with a clear explanation before submitting.
- **Groq AI Copilot & Daily Briefing:** Ask natural-language questions about live plaza data and generate a daily management briefing that clearly separates **Confirmed DB Facts** from **AI Recommendations**.
- **Global Theme Switcher:** Built-in settings gear to switch between 5 persistent color themes (`Light Ivory`, `Gold & Noir`, `Slate Dark`, `Emerald Exec`, `Royal Indigo`) across all pages.
- **Live Search & Alerts:** Global header search across shops, tenants, rent, and maintenance, plus a live notification bell for overdue rent, urgent maintenance, and vacant shops.

## Smart Operational Logic (Independent of AI)
All core operational indicators are calculated deterministically by `backend/app/services/rules.py` so the app remains dependable even if the Groq API is unavailable:
- **Overdue Rent:** Flags unpaid rent where `due_date < today` and calculates `days_overdue`.
- **Vacant Shops:** Identifies shops without an active tenant assignment.
- **Maintenance Attention:** Highlights open requests that are `urgent`/`high` priority or older than 3 days.
- **Live Revenue Totals:** Computes collected (`paid`), pending (`unpaid`), overdue, and total billed rent directly from database records.

## Security
- All Groq API calls are routed through the FastAPI backend.
- `GROQ_API_KEY` is stored strictly in environment variables (`backend/.env` locally) and excluded via `.gitignore`.
- Graceful fallback responses are returned if the AI service fails.

## Project Structure
```text
liberty-plaza/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   ├── services/
│   │   │   ├── groq_ai.py
│   │   │   └── rules.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── seed.py
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── api/client.ts
    │   ├── App.tsx
    │   └── types.ts
    └── package.json

    Local Setup
1. Backend (FastAPI)
cd liberty-plaza/backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS/Linux
source .venv/bin/activate

pip install -r requirements.txt

Create backend/.env:
DATABASE_URL=sqlite:///./liberty_plaza.db
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=qwen/qwen3.8-27b
CORS_ORIGINS=http://localhost:5173
Run the server:
uvicorn app.main:app --reload --port 8000
2. Frontend (React + Vite)
cd liberty-plaza/frontend
npm install
Create frontend/.env:
VITE_API_BASE_URL=[http://127.0.0.1:8000](http://127.0.0.1:8000)
Run the dev server:
npm run dev
Author
Abdur Rafay Hassan Baloch
GitHub: @Rafay-Baloch
