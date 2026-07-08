from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from database import get_db
import models, auth

router = APIRouter(prefix="/api/departments", tags=["departments"])

class DepartmentCreate(BaseModel):
    name: str
    code: str
    description: Optional[str] = None
    budget: Optional[float] = 0

class DepartmentUpdate(BaseModel):
    name: Optional[str] = None
    code: Optional[str] = None
    description: Optional[str] = None
    budget: Optional[float] = None

def dept_to_dict(dept, emp_count=0):
    return {
        "id": dept.id, "name": dept.name, "code": dept.code,
        "description": dept.description, "budget": float(dept.budget or 0),
        "isActive": dept.isActive, "employeeCount": emp_count,
    }

@router.get("/")
def list_departments(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    departments = db.query(models.Department).filter(models.Department.isActive == True).all()
    result = []
    for dept in departments:
        count = db.query(models.Employee).filter(models.Employee.departmentId == dept.id).count()
        result.append(dept_to_dict(dept, count))
    return result

@router.get("/{dept_id}")
def get_department(dept_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    dept = db.query(models.Department).filter(models.Department.id == dept_id).first()
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")
    return dept_to_dict(dept)

@router.post("/")
def create_department(data: DepartmentCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.require_roles("Admin"))):
    dept = models.Department(name=data.name, code=data.code.upper(), description=data.description, budget=data.budget)
    db.add(dept)
    db.commit()
    db.refresh(dept)
    return dept_to_dict(dept)

@router.put("/{dept_id}")
def update_department(dept_id: int, data: DepartmentUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.require_roles("Admin", "HR"))):
    dept = db.query(models.Department).filter(models.Department.id == dept_id).first()
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")
    for field, value in data.dict(exclude_unset=True).items():
        setattr(dept, field, value)
    db.commit()
    return dept_to_dict(dept)

@router.delete("/{dept_id}")
def delete_department(dept_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.require_roles("Admin"))):
    dept = db.query(models.Department).filter(models.Department.id == dept_id).first()
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")
    dept.isActive = False
    db.commit()
    return {"message": "Department deactivated"}
