from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from database import get_db
import models, auth

router = APIRouter(prefix="/api/auth", tags=["auth"])

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str = "Employee"

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    oldPassword: str
    newPassword: str

class ChangePasswordRequest(BaseModel):
    currentPassword: str
    newPassword: str

def user_to_dict(user):
    return {"id": user.id, "name": user.name, "email": user.email, "role": user.role, "isActive": user.isActive, "employeeId": user.employeeId}

@router.post("/login")
def login(request: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == request.email).first()
    if not user or not auth.verify_password(request.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not user.isActive:
        raise HTTPException(status_code=401, detail="Account deactivated")
    token = auth.create_access_token({"id": user.id})
    return {"token": token, "user": user_to_dict(user)}

@router.get("/me")
def get_me(current_user: models.User = Depends(auth.get_current_user)):
    return {"user": user_to_dict(current_user)}

@router.post("/register")
def register(request: RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == request.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = models.User(name=request.name, email=request.email, password=auth.hash_password(request.password), role=request.role)
    db.add(user)
    db.commit()
    db.refresh(user)
    token = auth.create_access_token({"id": user.id})
    return {"token": token, "user": user_to_dict(user)}

@router.post("/reset-password")
def reset_password(request: ResetPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == request.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="No account found with this email address")
    if not auth.verify_password(request.oldPassword, user.password):
        raise HTTPException(status_code=401, detail="Current password is incorrect")
    if request.oldPassword == request.newPassword:
        raise HTTPException(status_code=400, detail="New password must differ from current password")
    if len(request.newPassword) < 8:
        raise HTTPException(status_code=400, detail="New password must be at least 8 characters")
    user.password = auth.hash_password(request.newPassword)
    db.commit()
    return {"message": "Password reset successfully"}

@router.put("/change-password")
def change_password(request: ChangePasswordRequest, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == current_user.id).first()
    if not auth.verify_password(request.currentPassword, user.password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    user.password = auth.hash_password(request.newPassword)
    db.commit()
    return {"message": "Password changed successfully"}
