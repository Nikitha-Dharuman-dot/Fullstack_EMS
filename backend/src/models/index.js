import sequelize from '../config/database.js';
import User from './User.js';
import Employee from './Employee.js';
import Department from './Department.js';
import Attendance from './Attendance.js';
import Leave from './Leave.js';

// Associations
Department.hasMany(Employee, { foreignKey: 'departmentId', as: 'employees' });
Employee.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });

Employee.hasMany(Attendance, { foreignKey: 'employeeId', as: 'attendanceRecords' });
Attendance.belongsTo(Employee, { foreignKey: 'employeeId', as: 'employee' });

Employee.hasMany(Leave, { foreignKey: 'employeeId', as: 'leaves' });
Leave.belongsTo(Employee, { foreignKey: 'employeeId', as: 'employee' });


export { sequelize, User, Employee, Department, Attendance, Leave };
