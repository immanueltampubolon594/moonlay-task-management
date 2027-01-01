from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, Request, status
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.exceptions import AppException
from app.db.seed import seed_database
from app.db.session import SessionLocal, get_db
from app.schemas.common import ApiResponse, ErrorDetail, ErrorResponse

settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    if settings.APP_ENV != "test":
        with SessionLocal() as db:
            seed_database(db)
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="REST API untuk Moonlay Task Management App & AI Chatbot Assistant.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(AppException)
async def app_exception_handler(
    _: Request, exc: AppException
) -> JSONResponse:
    error_body = ErrorResponse(
        success=False,
        message=exc.message,
        error=ErrorDetail(code=exc.error_code, details=exc.details),
    )
    return JSONResponse(
        status_code=exc.status_code,
        content=error_body.model_dump(),
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    _: Request, exc: RequestValidationError
) -> JSONResponse:
    error_body = ErrorResponse(
        success=False,
        message="Data yang dikirim tidak valid.",
        error=ErrorDetail(
            code="VALIDATION_ERROR",
            details=jsonable_encoder(exc.errors()),
        ),
    )
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content=error_body.model_dump(),
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(
    _: Request, exc: Exception
) -> JSONResponse:
    error_body = ErrorResponse(
        success=False,
        message="Terjadi kesalahan internal pada server.",
        error=ErrorDetail(
            code="INTERNAL_SERVER_ERROR",
            details=str(exc) if settings.DEBUG else None,
        ),
    )
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=error_body.model_dump(),
    )


@app.get(
    "/health",
    response_model=ApiResponse[dict[str, str]],
    tags=["System"],
    summary="Cek kesehatan server dan koneksi PostgreSQL",
)
def health_check(db: Session = Depends(get_db)) -> ApiResponse[dict[str, str]]:
    db.execute(text("SELECT 1"))
    return ApiResponse(
        success=True,
        message="Service berjalan normal.",
        data={"status": "healthy", "database": "connected"},
    )


app.include_router(api_router, prefix=settings.API_V1_PREFIX)