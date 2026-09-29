from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from slowapi.util import get_remote_address

from app.database import get_db
from app.dependencies import get_current_user
from app.models import User
from app.rate_limit import limiter
from app.schemas import AuthResponse, LoginRequest, RegisterRequest, UserResponse
from app.services.auth import create_access_token, hash_password, verify_password


router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def register(request: RegisterRequest, db: AsyncSession = Depends(get_db)) -> AuthResponse:
	user = User(name=request.name, email=request.email.lower(), password_hash=hash_password(request.password))
	db.add(user)
	try:
		await db.commit()
		await db.refresh(user)
	except IntegrityError as error:
		await db.rollback()
		raise HTTPException(status_code=409, detail="Email is already registered") from error
	return AuthResponse(access_token=create_access_token(user.id), user=UserResponse.model_validate(user))


@router.post("/login", response_model=AuthResponse)
@limiter.limit("5/minute", key_func=get_remote_address)
async def login(request: Request, body: LoginRequest, db: AsyncSession = Depends(get_db)) -> AuthResponse:
	user = await db.scalar(select(User).where(User.email == body.email.lower()))
	if user is None or not verify_password(body.password, user.password_hash):
		raise HTTPException(status_code=401, detail="Invalid email or password")
	return AuthResponse(access_token=create_access_token(user.id), user=UserResponse.model_validate(user))


@router.get("/me", response_model=UserResponse)
async def me(current_user: User = Depends(get_current_user)) -> UserResponse:
	return UserResponse.model_validate(current_user)