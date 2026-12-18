import os
import re
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field, field_validator
from supabase import Client, create_client

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY")
if not SUPABASE_URL or not SUPABASE_SERVICE_KEY:
    raise RuntimeError("Set SUPABASE_URL and SUPABASE_SERVICE_KEY in backend/.env")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)

app = FastAPI(title="Contact Form API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class SubmissionIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    phone: Optional[str] = Field(default=None, max_length=20)
    message: str = Field(min_length=1, max_length=1000)

    @field_validator("full_name", "message")
    @classmethod
    def strip_text(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("must not be blank")
        return v

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: Optional[str]) -> Optional[str]:
        if v is None or not v.strip():
            return None
        v = v.strip()
        if not re.fullmatch(r"\+?[0-9 \-()]{7,20}", v):
            raise ValueError("enter a valid phone number")
        return v


class SubmissionOut(BaseModel):
    id: str
    created_at: str


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/submissions", response_model=SubmissionOut, status_code=201)
def create_submission(payload: SubmissionIn):
    try:
        result = (
            supabase.table("submissions")
            .insert(payload.model_dump(mode="json"))
            .execute()
        )
    except Exception as e:
        print("SUPABASE ERROR:", repr(e))
        raise HTTPException(status_code=502, detail="Could not save your submission. Please try again.")
    if not result.data:
        raise HTTPException(status_code=502, detail="Could not save your submission. Please try again.")

    row = result.data[0]
    return {"id": row["id"], "created_at": row["created_at"]}
