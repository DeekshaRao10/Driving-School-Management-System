from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    phone: str
    password: str = Field(min_length=8)


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    phone: str
    role: str
    is_active: bool
    is_approved: bool
    learner_id: int | None
    instructor_id: int | None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str