"""Parent OTP, student tokens and the agent service key."""

import hashlib
import hmac
import re
import secrets
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import Depends, Header, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from . import config
from .db import get_db
from .models import OtpCode, Student


def now() -> datetime:
    return datetime.now(timezone.utc)


def aware(dt: datetime) -> datetime:
    """SQLite returns naive datetimes; Postgres returns aware ones."""
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


def normalize_phone(raw: str) -> str:
    """Sri Lankan mobile numbers: '077 123 4567', '0771234567', '+94771234567' -> '+94771234567'."""
    digits = re.sub(r"\D", "", raw or "")
    if digits.startswith("94") and len(digits) == 11:
        digits = digits[2:]
    elif digits.startswith("0") and len(digits) == 10:
        digits = digits[1:]
    if not re.fullmatch(r"7\d{8}", digits):
        raise HTTPException(422, "invalid_phone")
    return f"+94{digits}"


def _hash(code: str) -> str:
    return hmac.new(config.JWT_SECRET.encode(), code.encode(), hashlib.sha256).hexdigest()


def create_otp(db: Session, phone: str, purpose: str, payload: dict | None = None) -> str:
    recent = db.scalar(select(func.count()).select_from(OtpCode).where(
        OtpCode.phone == phone, OtpCode.created_at > now() - timedelta(minutes=15)))
    if recent >= config.OTP_MAX_PER_15_MIN:
        raise HTTPException(429, "too_many_otps")
    code = f"{secrets.randbelow(1_000_000):06d}"
    db.add(OtpCode(
        phone=phone, code_hash=_hash(code), purpose=purpose, payload=payload or {},
        created_at=now(), expires_at=now() + timedelta(seconds=config.OTP_TTL_S),
    ))
    db.commit()
    return code


def use_otp(db: Session, phone: str, code: str) -> OtpCode:
    """The newest open OTP for this phone if the code matches. Raises 400 otherwise."""
    otp = db.scalar(select(OtpCode).where(OtpCode.phone == phone, OtpCode.used.is_(False))
                    .order_by(OtpCode.created_at.desc()).limit(1))
    if otp is None or aware(otp.expires_at) < now() or otp.attempts >= config.OTP_MAX_ATTEMPTS:
        raise HTTPException(400, "otp_expired")
    test_ok = bool(config.OTP_TEST_CODE) and hmac.compare_digest(code, config.OTP_TEST_CODE)
    if not (test_ok or hmac.compare_digest(_hash(code), otp.code_hash)):
        otp.attempts += 1
        db.commit()
        raise HTTPException(400, "otp_wrong")
    otp.used = True
    db.commit()
    return otp


def student_token(student: Student) -> str:
    claims = {"sub": str(student.id), "exp": now() + timedelta(days=config.LOGIN_DAYS)}
    return jwt.encode(claims, config.JWT_SECRET, algorithm="HS256")


_bearer = HTTPBearer(auto_error=False)


def current_student(
    creds: HTTPAuthorizationCredentials | None = Depends(_bearer), db: Session = Depends(get_db),
) -> Student:
    if creds is None:
        raise HTTPException(401, "not_logged_in")
    try:
        claims = jwt.decode(creds.credentials, config.JWT_SECRET, algorithms=["HS256"])
    except jwt.PyJWTError:
        raise HTTPException(401, "not_logged_in") from None
    student = db.get(Student, int(claims["sub"]))
    if student is None:
        raise HTTPException(401, "not_logged_in")
    return student


def agent_key(x_agent_key: str = Header(default="")) -> None:
    if not hmac.compare_digest(x_agent_key, config.AGENT_API_KEY):
        raise HTTPException(401, "bad_agent_key")
