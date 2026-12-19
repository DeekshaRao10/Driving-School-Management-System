from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "Driving School Management System"
    DATABASE_URL: str
    FRONTEND_URL: str = "http://localhost:5173"

    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    UPLOAD_DIRECTORY: str = "uploads"
    MAX_DOCUMENT_SIZE_BYTES: int = Field(default=10 * 1024 * 1024, gt=0)
    RAZORPAY_KEY_ID: str = ""
    RAZORPAY_KEY_SECRET: str = ""
    GST_RATE_PERCENT: float = Field(default=18.0, ge=0, le=100)
    BUSINESS_NAME: str = "Driving School"
    BUSINESS_GSTIN: str = ""
    BUSINESS_ADDRESS: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()