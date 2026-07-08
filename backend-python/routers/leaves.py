from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from pydantic import BaseModel
from typing import Optional
from database import get_db
import models, auth
from datetime import date, datetime

router = APIRouter(prefix="/api/leaves", tags=["leaves"])

class LeaveCreate(BaseModel):
    employeeId: int
    leaveType: str
    startDate: date
    endDate: date
    reason: str

class LeaveStatusUpdate(BaseModel):
    status: str
    rejectionReason: Optional[str] = None

def leave_to_dict(l):
    return {
        "id": l.id, "employeeId": l.employeeId,
        "leaveType": l.leaveType,
        "startDate": str(l.startDate), "endDate": str(l.endDate),
        "totalDays": l.totalDays, "reason": l.reason,
        "status": l.status, "rejectionReason": l.rejectionReason,
        "approvedAt": l.approvedAt.isoformat() if l.approvedAt else None,
        "employee": {
            "id": l.employee.id, "firstName": l.employee.firstName,
            "lastName": l.employee.lastName, "employeeId": l.employee.employeeId
        } if l.employee else None,
    }

@router.get("/")
def list_leaves(
    employee: Optional[int] = None, status: Optional[str] = None,
    page: int = 1, limit: int = 50,
    db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)
):
    query = db.query(models.Leave).options(joinedload(models.Leave.employee))
    if employee:
        query = query.filter(models.Leave.employeeId == employee)
    if status:
        query = query.filter(models.Leave.status == status)
    total = query.count()
    leaves = query.order_by(models.Leave.createdAt.desc()).offset((page - 1) * limit).limit(limit).all()
    return {"leaves": [leave_to_dict(l) for l in leaves], "total": total}

@router.post("/")
def create_leave(data: LeaveCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    total_days = (data.endDate - data.startDate).days + 1
    leave = models.Leave(
        employeeId=data.employeeId, leaveType=data.leaveType,
        startDate=data.startDate, endDate=data.endDate,
        totalDays=total_days, reason=data.reason,
    )
    db.add(leave)
    db.commit()
    db.refresh(leave)
    return leave_to_dict(db.query(models.Leave).options(joinedload(models.Leave.employee)).filter(models.Leave.id == leave.id).first())

@router.put("/{leave_id}/status")
def update_leave_status(leave_id: int, data: LeaveStatusUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.require_roles("Admin", "HR"))):
    leave = db.query(models.Leave).filter(models.Leave.id == leave_id).first()
    if not leave:
        raise HTTPException(status_code=404, detail="Leave not found")
    leave.status = data.status
    if data.status == "Approved":
        leave.approvedById = current_user.id
        leave.approvedAt = datetime.utcnow()
    if data.status == "Rejected":
        leave.rejectionReason = data.rejectionReason
    db.commit()
    return leave_to_dict(db.query(models.Leave).options(joinedload(models.Leave.employee)).filter(models.Leave.id == leave.id).first())

@router.delete("/{leave_id}")
def cancel_leave(leave_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    leave = db.query(models.Leave).filter(models.Leave.id == leave_id).first()
    if not leave:
        raise HTTPException(status_code=404, detail="Leave not found")
    if leave.status != "Pending":
        raise HTTPException(status_code=400, detail="Only pending leaves can be cancelled")
    leave.status = "Cancelled"
    db.commit()
    return {"message": "Leave cancelled"}
