from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from pydantic import BaseModel
from typing import Optional
from database import get_db
import models, auth
from datetime import date, datetime

router = APIRouter(prefix="/api/attendance", tags=["attendance"])

class AttendanceCreate(BaseModel):
    employeeId: int
    date: date
    checkIn: Optional[datetime] = None
    checkOut: Optional[datetime] = None
    status: Optional[str] = "Present"
    notes: Optional[str] = None

class AttendanceUpdate(BaseModel):
    checkIn: Optional[datetime] = None
    checkOut: Optional[datetime] = None
    status: Optional[str] = None
    notes: Optional[str] = None

def att_to_dict(a):
    return {
        "id": a.id, "employeeId": a.employeeId,
        "date": str(a.date),
        "checkIn": a.checkIn.isoformat() if a.checkIn else None,
        "checkOut": a.checkOut.isoformat() if a.checkOut else None,
        "status": a.status, "workHours": float(a.workHours or 0),
        "overtime": float(a.overtime or 0), "notes": a.notes,
        "employee": {
            "id": a.employee.id, "firstName": a.employee.firstName,
            "lastName": a.employee.lastName, "employeeId": a.employee.employeeId
        } if a.employee else None,
    }

@router.get("/")
def list_attendance(
    employee: Optional[int] = None, month: Optional[int] = None,
    year: Optional[int] = None, page: int = 1, limit: int = 100,
    db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)
):
    query = db.query(models.Attendance).options(joinedload(models.Attendance.employee))
    if employee:
        query = query.filter(models.Attendance.employeeId == employee)
    if month and year:
        from sqlalchemy import extract
        query = query.filter(extract('month', models.Attendance.date) == month)
        query = query.filter(extract('year', models.Attendance.date) == year)
    total = query.count()
    records = query.order_by(models.Attendance.date.desc()).offset((page - 1) * limit).limit(limit).all()
    return {"records": [att_to_dict(r) for r in records], "total": total}

@router.post("/")
def create_attendance(data: AttendanceCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.require_roles("Admin", "HR"))):
    work_hours = 0
    overtime = 0
    if data.checkIn and data.checkOut:
        diff = (data.checkOut - data.checkIn).total_seconds() / 3600
        work_hours = round(diff, 2)
        overtime = max(0, work_hours - 8)
    record = models.Attendance(
        employeeId=data.employeeId, date=data.date, checkIn=data.checkIn,
        checkOut=data.checkOut, status=data.status, notes=data.notes,
        workHours=work_hours, overtime=overtime,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return att_to_dict(db.query(models.Attendance).options(joinedload(models.Attendance.employee)).filter(models.Attendance.id == record.id).first())

@router.put("/{record_id}")
def update_attendance(record_id: int, data: AttendanceUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.require_roles("Admin", "HR"))):
    record = db.query(models.Attendance).filter(models.Attendance.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    for field, value in data.dict(exclude_unset=True).items():
        setattr(record, field, value)
    if record.checkIn and record.checkOut:
        diff = (record.checkOut - record.checkIn).total_seconds() / 3600
        record.workHours = round(diff, 2)
        record.overtime = max(0, record.workHours - 8)
    db.commit()
    return att_to_dict(record)

@router.delete("/{record_id}")
def delete_attendance(record_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.require_roles("Admin"))):
    record = db.query(models.Attendance).filter(models.Attendance.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    db.delete(record)
    db.commit()
    return {"message": "Attendance record deleted"}
