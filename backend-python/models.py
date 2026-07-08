from sqlalchemy import Column, Integer, String, Float, Date, DateTime, Boolean, Text, Enum, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import enum

class Department(Base):
    __tablename__ = "departments"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    code = Column(String(10), unique=True, nullable=False)
    description = Column(Text)
    budget = Column(Float, default=0)
    isActive = Column(Boolean, default=True)
    createdAt = Column(DateTime, server_default=func.now())
    updatedAt = Column(DateTime, server_default=func.now(), onupdate=func.now())
    employees = relationship("Employee", back_populates="department")

class Employee(Base):
    __tablename__ = "employees"
    id = Column(Integer, primary_key=True, index=True)
    employeeId = Column(String(20), unique=True, nullable=False)
    firstName = Column(String(50), nullable=False)
    lastName = Column(String(50), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    phone = Column(String(20))
    dateOfBirth = Column(Date)
    gender = Column(Enum('Male', 'Female', 'Other'))
    street = Column(String(200))
    city = Column(String(100))
    state = Column(String(100))
    country = Column(String(100))
    zipCode = Column(String(20))
    departmentId = Column(Integer, ForeignKey("departments.id"), nullable=False)
    designation = Column(String(100), nullable=False)
    employmentType = Column(Enum('Full-time', 'Part-time', 'Contract', 'Intern'), default='Full-time')
    joiningDate = Column(Date, nullable=False)
    salary = Column(Float, nullable=False)
    status = Column(Enum('Active', 'Inactive', 'On Leave', 'Terminated'), default='Active')
    skills = Column(Text)
    emergencyContactName = Column(String(100))
    emergencyContactRelation = Column(String(50))
    emergencyContactPhone = Column(String(20))
    createdAt = Column(DateTime, server_default=func.now())
    updatedAt = Column(DateTime, server_default=func.now(), onupdate=func.now())
    department = relationship("Department", back_populates="employees")
    attendance_records = relationship("Attendance", back_populates="employee")
    leaves = relationship("Leave", back_populates="employee")

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    password = Column(String(255), nullable=False)
    role = Column(Enum('Admin', 'HR', 'Employee'), default='Employee')
    employeeId = Column(Integer)
    isActive = Column(Boolean, default=True)
    createdAt = Column(DateTime, server_default=func.now())
    updatedAt = Column(DateTime, server_default=func.now(), onupdate=func.now())

class Attendance(Base):
    __tablename__ = "attendance"
    id = Column(Integer, primary_key=True, index=True)
    employeeId = Column(Integer, ForeignKey("employees.id"), nullable=False)
    date = Column(Date, nullable=False)
    checkIn = Column(DateTime)
    checkOut = Column(DateTime)
    status = Column(Enum('Present', 'Absent', 'Late', 'Half Day', 'Holiday', 'Weekend'), default='Present')
    workHours = Column(Float, default=0)
    overtime = Column(Float, default=0)
    notes = Column(Text)
    createdAt = Column(DateTime, server_default=func.now())
    __table_args__ = (UniqueConstraint('employeeId', 'date'),)
    employee = relationship("Employee", back_populates="attendance_records")

class Leave(Base):
    __tablename__ = "leaves"
    id = Column(Integer, primary_key=True, index=True)
    employeeId = Column(Integer, ForeignKey("employees.id"), nullable=False)
    leaveType = Column(Enum('Annual', 'Sick', 'Casual', 'Maternity', 'Paternity', 'Unpaid', 'Other'), nullable=False)
    startDate = Column(Date, nullable=False)
    endDate = Column(Date, nullable=False)
    totalDays = Column(Integer)
    reason = Column(Text, nullable=False)
    status = Column(Enum('Pending', 'Approved', 'Rejected', 'Cancelled'), default='Pending')
    approvedById = Column(Integer)
    approvedAt = Column(DateTime)
    rejectionReason = Column(Text)
    createdAt = Column(DateTime, server_default=func.now())
    employee = relationship("Employee", back_populates="leaves")
