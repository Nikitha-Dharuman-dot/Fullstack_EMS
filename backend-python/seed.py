from database import SessionLocal, engine
import models, auth, json
from datetime import date, datetime, timedelta
import random

models.Base.metadata.create_all(bind=engine)
db = SessionLocal()

# Clear all
db.query(models.Leave).delete()
db.query(models.Attendance).delete()
db.query(models.User).delete()
db.query(models.Employee).delete()
db.query(models.Department).delete()
db.commit()
print("Cleared all tables")

# Departments
depts = []
dept_data = [
    {"name": "Engineering", "code": "ENG", "description": "Software development", "budget": 500000},
    {"name": "Human Resources", "code": "HR", "description": "HR and talent management", "budget": 150000},
    {"name": "Marketing", "code": "MKT", "description": "Marketing and communications", "budget": 200000},
    {"name": "Finance", "code": "FIN", "description": "Finance and accounting", "budget": 180000},
    {"name": "Sales", "code": "SLS", "description": "Sales and business development", "budget": 250000},
    {"name": "Operations", "code": "OPS", "description": "Operations and logistics", "budget": 120000},
]
for d in dept_data:
    dept = models.Department(**d)
    db.add(dept)
    db.flush()
    depts.append(dept)
db.commit()
print("Departments created")

# Employees
emp_data = [
    {"firstName": "Arjun", "lastName": "Kumar", "email": "arjun.kumar@company.com", "phone": "9876543210", "departmentId": depts[0].id, "designation": "Senior Engineer", "salary": 85000, "joiningDate": date(2022, 1, 15), "gender": "Male", "status": "Active", "skills": ["React", "Node.js", "MySQL"]},
    {"firstName": "Priya", "lastName": "Sharma", "email": "priya.sharma@company.com", "phone": "9876543211", "departmentId": depts[1].id, "designation": "HR Manager", "salary": 72000, "joiningDate": date(2021, 6, 1), "gender": "Female", "status": "Active", "skills": ["Recruitment", "HRIS"]},
    {"firstName": "Vikram", "lastName": "Singh", "email": "vikram.singh@company.com", "phone": "9876543212", "departmentId": depts[0].id, "designation": "Lead Developer", "salary": 95000, "joiningDate": date(2020, 3, 10), "gender": "Male", "status": "Active", "skills": ["Python", "AWS", "Docker"]},
    {"firstName": "Meera", "lastName": "Nair", "email": "meera.nair@company.com", "phone": "9876543213", "departmentId": depts[2].id, "designation": "Marketing Head", "salary": 88000, "joiningDate": date(2021, 9, 20), "gender": "Female", "status": "Active", "skills": ["Digital Marketing", "SEO"]},
    {"firstName": "Rahul", "lastName": "Patel", "email": "rahul.patel@company.com", "phone": "9876543214", "departmentId": depts[3].id, "designation": "Finance Analyst", "salary": 68000, "joiningDate": date(2022, 4, 1), "gender": "Male", "status": "Active", "skills": ["Excel", "SAP"]},
    {"firstName": "Sneha", "lastName": "Iyer", "email": "sneha.iyer@company.com", "phone": "9876543215", "departmentId": depts[0].id, "designation": "Frontend Developer", "salary": 75000, "joiningDate": date(2023, 1, 10), "gender": "Female", "status": "Active", "skills": ["React", "TypeScript"]},
    {"firstName": "Karthik", "lastName": "Rajan", "email": "karthik.rajan@company.com", "phone": "9876543216", "departmentId": depts[4].id, "designation": "Sales Manager", "salary": 82000, "joiningDate": date(2021, 11, 15), "gender": "Male", "status": "Active", "skills": ["CRM", "B2B Sales"]},
    {"firstName": "Ananya", "lastName": "Bose", "email": "ananya.bose@company.com", "phone": "9876543217", "departmentId": depts[5].id, "designation": "Operations Lead", "salary": 70000, "joiningDate": date(2022, 7, 1), "gender": "Female", "status": "On Leave", "skills": ["Logistics", "ERP"]},
    {"firstName": "Suresh", "lastName": "Menon", "email": "suresh.menon@company.com", "phone": "9876543218", "departmentId": depts[0].id, "designation": "Backend Developer", "salary": 78000, "joiningDate": date(2023, 3, 15), "gender": "Male", "status": "Active", "skills": ["Java", "Spring Boot"]},
    {"firstName": "Divya", "lastName": "Reddy", "email": "divya.reddy@company.com", "phone": "9876543219", "departmentId": depts[2].id, "designation": "Content Manager", "salary": 60000, "joiningDate": date(2023, 6, 1), "gender": "Female", "status": "Active", "skills": ["Content Writing", "SEO"]},
]

emps = []
for i, e in enumerate(emp_data):
    skills = e.pop("skills")
    emp = models.Employee(**e, employeeId=f"EMP{str(i+1).zfill(4)}", skills=json.dumps(skills))
    db.add(emp)
    db.flush()
    emps.append(emp)
db.commit()
print("Employees created")

# Attendance
statuses = ['Present', 'Present', 'Present', 'Present', 'Late', 'Present', 'Absent', 'Present', 'Half Day', 'Present']
for emp in emps:
    for d in range(29, -1, -1):
        att_date = date.today() - timedelta(days=d)
        if att_date.weekday() >= 5:
            continue
        status = random.choice(statuses)
        check_in = datetime.combine(att_date, datetime.min.time()).replace(hour=9, minute=random.randint(0, 30))
        check_out = datetime.combine(att_date, datetime.min.time()).replace(hour=17 + random.randint(0, 2), minute=random.randint(0, 59))
        diff = (check_out - check_in).total_seconds() / 3600
        work_hours = round(diff, 2)
        overtime = max(0, work_hours - 8)
        try:
            att = models.Attendance(employeeId=emp.id, date=att_date, checkIn=check_in, checkOut=check_out, status=status, workHours=work_hours, overtime=overtime)
            db.add(att)
            db.commit()
        except:
            db.rollback()
print("Attendance created")

# Leaves
leave_data = [
    {"employeeId": emps[0].id, "leaveType": "Annual", "startDate": date(2024, 12, 20), "endDate": date(2024, 12, 25), "reason": "Family vacation", "status": "Approved", "totalDays": 6},
    {"employeeId": emps[2].id, "leaveType": "Sick", "startDate": date(2025, 1, 10), "endDate": date(2025, 1, 12), "reason": "Fever and cold", "status": "Approved", "totalDays": 3},
    {"employeeId": emps[7].id, "leaveType": "Maternity", "startDate": date(2025, 1, 1), "endDate": date(2025, 3, 31), "reason": "Maternity leave", "status": "Approved", "totalDays": 90},
    {"employeeId": emps[4].id, "leaveType": "Casual", "startDate": date.today(), "endDate": date.today(), "reason": "Personal work", "status": "Pending", "totalDays": 1},
    {"employeeId": emps[5].id, "leaveType": "Annual", "startDate": date(2025, 2, 14), "endDate": date(2025, 2, 16), "reason": "Short trip", "status": "Pending", "totalDays": 3},
    {"employeeId": emps[6].id, "leaveType": "Sick", "startDate": date(2025, 1, 20), "endDate": date(2025, 1, 21), "reason": "Doctor appointment", "status": "Rejected", "totalDays": 2, "rejectionReason": "Peak sales season"},
]
for l in leave_data:
    leave = models.Leave(**l)
    db.add(leave)
db.commit()
print("Leave records created")

# Users
users = [
    {"name": "Nikitha Dharuman", "email": "nikitha@company.com", "password": auth.hash_password("admin123"), "role": "Admin"},
    {"name": "Priya Sharma", "email": "hr@company.com", "password": auth.hash_password("hr123456"), "role": "HR", "employeeId": emps[1].id},
]
for u in users:
    user = models.User(**u)
    db.add(user)
db.commit()
print("Users created (Admin, HR)")

# One login per employee: firstname@company.com / Firstname@123
employee_logins = []
for emp, e in zip(emps, emp_data):
    first_name = e["firstName"]
    login_email = f"{first_name.lower()}@company.com"
    login_password = f"{first_name}@123"
    user = models.User(
        name=f"{first_name} {e['lastName']}",
        email=login_email,
        password=auth.hash_password(login_password),
        role="Employee",
        employeeId=emp.id,
    )
    db.add(user)
    employee_logins.append((login_email, login_password))
db.commit()
print(f"Employee logins created ({len(employee_logins)})")

print("\n🎉 Seed complete!")
print("  Admin  → nikitha@company.com / admin123")
print("  HR     → hr@company.com / hr123456")
print("  Employee logins:")
for login_email, login_password in employee_logins:
    print(f"    {login_email} / {login_password}")
db.close()
