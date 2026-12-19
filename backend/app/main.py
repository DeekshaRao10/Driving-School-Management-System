
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.core.config import settings

from app.routes import (
    learners,
    courses,
    instructors,
    lessons,
    vehicles,
    payments,
    dashboard,
    auth,
    profiles,
    admin,
    student,
    instructor_portal,
    public,
    progress,
    learner_progress,
    learner_licenses,
    student_license,
    vehicle_breakdowns,
    assessments,
    enquiries,
    learner_documents,
    vehicle_expenses,
    instructor_payments,
    reports
)
from app.routes import (
    # Keep all your existing imports
    student_assessments
)
from app.routes import (
    # Keep all existing imports
    student_course
)
from app.routes import (
    # Keep all existing imports
    student_payments
)
from app.routes import (
    # Keep all existing imports
    student_progress
)
from app.routes import (
    # Keep all existing imports
    student_instructors
)
from app.routes import (
    # Keep all existing imports
    student_vehicles
)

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
async def validation_exception_handler(
    request: Request,
    exc: RequestValidationError
):
    return JSONResponse(
        status_code=422,
        content={
            "detail": exc.errors(),
            "status_code": 422
        }
    )


@app.get("/")
def root():
    return {"message": "Driving School Management System API is running"}


@app.get("/api/v1/health")
def health_check():
    return {"status": "healthy"}


app.include_router(learners.router, prefix="/api/v1")
app.include_router(courses.router, prefix="/api/v1")
app.include_router(instructors.router, prefix="/api/v1")
app.include_router(lessons.router, prefix="/api/v1")
app.include_router(vehicles.router, prefix="/api/v1")
app.include_router(payments.router, prefix="/api/v1")
app.include_router(dashboard.router, prefix="/api/v1")
app.include_router(auth.router, prefix="/api/v1")
app.include_router(public.router, prefix="/api/v1")
app.include_router(profiles.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1")
app.include_router(student.router, prefix="/api/v1")
app.include_router(instructor_portal.router, prefix="/api/v1")
app.include_router(progress.router, prefix="/api/v1")
app.include_router(learner_progress.router, prefix="/api/v1")
app.include_router(learner_licenses.router, prefix="/api/v1")
app.include_router(student_license.router, prefix="/api/v1")
app.include_router(vehicle_breakdowns.router, prefix="/api/v1")
app.include_router(assessments.router, prefix="/api/v1")
app.include_router(student_assessments.router, prefix="/api/v1")
app.include_router(student_course.router, prefix="/api/v1")
app.include_router(student_payments.router, prefix="/api/v1")
app.include_router(student_progress.router, prefix="/api/v1")
app.include_router(student_instructors.router, prefix="/api/v1")
app.include_router(student_vehicles.router, prefix="/api/v1")
app.include_router(enquiries.router, prefix="/api/v1")
app.include_router(learner_documents.router, prefix="/api/v1")
app.include_router(vehicle_expenses.router, prefix="/api/v1")
app.include_router(instructor_payments.router, prefix="/api/v1")
app.include_router(reports.router, prefix="/api/v1")