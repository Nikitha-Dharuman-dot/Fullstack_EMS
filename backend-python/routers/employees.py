from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from database import get_db
import models, auth
from datetime import date
import json

router = APIRouter(prefix="/api/employees", tags=["employees"])

class EmployeeCreate(BaseModel):
    firstName: str
    lastName: str
    email: EmailStr
    phone: Optional[str] = None
    departmentId: int
    designation: str
    employmentType: Optional[str] = "Full-time"
    joiningDate: date
    salary: float
    status: Optional[str] = "Active"
    gender: Optional[str] = None
    skills: Optional[List[str]] = []
    dateOfBirth: Optional[date] = None

class EmployeeUpdate(BaseModel):
    firstName: Optional[str] = None
    lastName: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    departmentId: Optional[int] = None
    designation: Optional[str] = None
    employmentType: Optional[str] = None
    joiningDate: Optional[date] = None
    salary: Optional[float] = None
    status: Optional[str] = None
    gender: Optional[str] = None
    skills: Optional[List[str]] = None

def emp_to_dict(emp):
    return {
        "id": emp.id, "employeeId": emp.employeeId,
        "firstName": emp.firstName, "lastName": emp.lastName,
        "email": emp.email, "phone": emp.phone,
        "designation": emp.designation, "employmentType": emp.employmentType,
        "joiningDate": str(emp.joiningDate) if emp.joiningDate else None,
        "salary": float(emp.salary) if emp.salary else 0,
        "status": emp.status, "gender": emp.gender,
        "skills": json.loads(emp.skills) if emp.skills else [],
        "departmentId": emp.departmentId,
        "department": {"id": emp.department.id, "name": emp.department.name, "code": emp.department.code} if emp.department else None,
    }

@router.get("/")
def list_employees(
    search: Optional[str] = None, department: Optional[str] = None,
    status: Optional[str] = None, page: int = 1, limit: int = 10,
    db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)
):
    query = db.query(models.Employee).options(joinedload(models.Employee.department))
    if search:
        query = query.filter(or_(
            models.Employee.firstName.ilike(f"%{search}%"),
            models.Employee.lastName.ilike(f"%{search}%"),
            models.Employee.email.ilike(f"%{search}%"),
            models.Employee.employeeId.ilike(f"%{search}%"),
        ))
    if department:
        query = query.filter(models.Employee.departmentId == int(department))
    if status:
        query = query.filter(models.Employee.status == status)
    total = query.count()
    employees = query.order_by(models.Employee.createdAt.desc()).offset((page - 1) * limit).limit(limit).all()
    return {"employees": [emp_to_dict(e) for e in employees], "total": total, "page": page, "pages": -(-total // limit)}

@router.get("/{employee_id}")
def get_employee(employee_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    emp = db.query(models.Employee).options(joinedload(models.Employee.department)).filter(models.Employee.id == employee_id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")
    return emp_to_dict(emp)

@router.post("/")
def create_employee(data: EmployeeCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.require_roles("Admin", "HR"))):
    count = db.query(models.Employee).count()
    employee_id = f"EMP{str(count + 1).zfill(4)}"
    emp = models.Employee(
        employeeId=employee_id, firstName=data.firstName, lastName=data.lastName,
        email=data.email, phone=data.phone, departmentId=data.departmentId,
        designation=data.designation, employmentType=data.employmentType,
        joiningDate=data.joiningDate, salary=data.salary, status=data.status,
        gender=data.gender, skills=json.dumps(data.skills or []),
        dateOfBirth=data.dateOfBirth,
    )
    db.add(emp)
    db.commit()
    db.refresh(emp)
    return emp_to_dict(db.query(models.Employee).options(joinedload(models.Employee.department)).filter(models.Employee.id == emp.id).first())

@router.put("/{employee_id}")
def update_employee(employee_id: int, data: EmployeeUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.require_roles("Admin", "HR"))):
    emp = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")
    for field, value in data.dict(exclude_unset=True).items():
        if field == "skills":
            setattr(emp, field, json.dumps(value))
        else:
            setattr(emp, field, value)
    db.commit()
    db.refresh(emp)
    return emp_to_dict(db.query(models.Employee).options(joinedload(models.Employee.department)).filter(models.Employee.id == emp.id).first())

@router.delete("/{employee_id}")
def delete_employee(employee_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.require_roles("Admin"))):
    emp = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")
    db.delete(emp)
    db.commit()
    return {"message": "Employee deleted"}
