
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Driving School Management System",
    description="API for managing driving school operations",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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
