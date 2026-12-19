from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.routes.learners import router as learner_router
from app.routes.courses import router as course_router
from app.routes.instructors import router as instructor_router
from app.routes.lessons import router as lesson_router
from app.routes.vehicles import router as vehicle_router
from app.routes.payments import router as payment_router
from app.routes.dashboard import router as dashboard_router

app = FastAPI(
    title=settings.APP_NAME,
    description="API for managing driving school operations",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"]
)


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "detail": exc.detail,
            "status_code": exc.status_code
        }
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=422,
        content={
            "detail": "Invalid request data",
            "status_code": 422
        }
    )


app.include_router(learner_router, prefix="/api/v1")
app.include_router(course_router, prefix="/api/v1")
app.include_router(instructor_router, prefix="/api/v1")
app.include_router(lesson_router, prefix="/api/v1")
app.include_router(vehicle_router, prefix="/api/v1")
app.include_router(payment_router, prefix="/api/v1")
app.include_router(dashboard_router, prefix="/api/v1")


@app.get("/")
def home():
    return {
        "message": "Driving School Management System API is running"
    }


@app.get("/api/v1/health")
def health_check():
    return {
        "status": "healthy"
    }