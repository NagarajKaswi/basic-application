# Contact Form: React + FastAPI + Supabase

```
React (Vite)  --POST JSON-->  FastAPI  --insert-->  Supabase (PostgreSQL)
 :5173                         :8000
```

## 1. Supabase
1. Create a project at https://supabase.com.
2. Open **SQL Editor**, paste `backend/schema.sql`, and run it.
3. Go to **Project Settings -> API** and copy the **Project URL** and the **service_role** key.

## 2. Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # then fill in SUPABASE_URL and SUPABASE_SERVICE_KEY
uvicorn main:app --reload --port 8000
```
Interactive API docs: http://localhost:8000/docs

## 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open http://localhost:5173, submit the form, then check **Table Editor -> submissions** in Supabase.

## Notes
- The `service_role` key bypasses Row Level Security. Keep it in `backend/.env` only, never in the frontend.
- RLS is enabled with no public policies, so the browser cannot read or write the table directly.
- Validation runs in both places: the browser for fast feedback, FastAPI (Pydantic) as the source of truth.
- Deploying: set `CORS_ORIGINS` to your frontend's URL and `VITE_API_URL` to your backend's URL.
