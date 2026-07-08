from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func, extract
from database import get_db
import models, auth
from datetime import date, datetime

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

@router.get("/stats")
def get_stats(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    today = date.today()
    start_of_month = today.replace(day=1)

    total_employees = db.query(models.Employee).count()
    active_employees = db.query(models.Employee).filter(models.Employee.status == "Active").count()
    total_departments = db.query(models.Department).filter(models.Department.isActive == True).count()
    pending_leaves = db.query(models.Leave).filter(models.Leave.status == "Pending").count()
    today_attendance = db.query(models.Attendance).filter(models.Attendance.date == today, models.Attendance.status == "Present").count()
    monthly_new_hires = db.query(models.Employee).filter(models.Employee.joiningDate >= start_of_month).count()

    dept_stats_raw = db.query(models.Department.name, func.count(models.Employee.id).label("count"))\
        .outerjoin(models.Employee, models.Employee.departmentId == models.Department.id)\
        .group_by(models.Department.id, models.Department.name).all()
    dept_stats = [{"name": d.name, "count": d.count} for d in dept_stats_raw]

    leave_by_type_raw = db.query(models.Leave.leaveType, func.count(models.Leave.id).label("count"))\
        .filter(models.Leave.status == "Approved").group_by(models.Leave.leaveType).all()
    leave_by_type = [{"_id": l.leaveType, "count": l.count} for l in leave_by_type_raw]

    recent_employees = db.query(models.Employee).options(joinedload(models.Employee.department))\
        .order_by(models.Employee.createdAt.desc()).limit(5).all()

    import json
    recent_list = []
    for emp in recent_employees:
        recent_list.append({
            "id": emp.id, "employeeId": emp.employeeId,
            "firstName": emp.firstName, "lastName": emp.lastName,
            "designation": emp.designation, "status": emp.status,
            "joiningDate": str(emp.joiningDate),
            "department": {"name": emp.department.name} if emp.department else None,
        })

    return {
        "totalEmployees": total_employees,
        "activeEmployees": active_employees,
        "totalDepartments": total_departments,
        "pendingLeaves": pending_leaves,
        "todayAttendance": today_attendance,
        "monthlyNewHires": monthly_new_hires,
        "deptStats": dept_stats,
        "leaveByType": leave_by_type,
        "recentEmployees": recent_list,
    }
