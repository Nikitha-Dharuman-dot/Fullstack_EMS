import dotenv from 'dotenv';
dotenv.config();
import { sequelize, User, Department, Employee, Attendance, Leave } from './models/index.js';

const seed = async () => {
  await sequelize.sync({ force: true }); // drops & recreates all tables
  console.log('✅ Tables created');

  const departments = await Department.bulkCreate([
    { name: 'Engineering', code: 'ENG', description: 'Software development and engineering', budget: 500000 },
    { name: 'Human Resources', code: 'HR', description: 'HR and talent management', budget: 150000 },
    { name: 'Marketing', code: 'MKT', description: 'Marketing and communications', budget: 200000 },
    { name: 'Finance', code: 'FIN', description: 'Finance and accounting', budget: 180000 },
    { name: 'Sales', code: 'SLS', description: 'Sales and business development', budget: 250000 },
    { name: 'Operations', code: 'OPS', description: 'Operations and logistics', budget: 120000 },
  ]);
  console.log('✅ Departments created');

  const employeeData = [
    { firstName: 'Arjun', lastName: 'Kumar', email: 'arjun.kumar@company.com', phone: '9876543210', departmentId: departments[0].id, designation: 'Senior Engineer', salary: 85000, joiningDate: '2022-01-15', gender: 'Male', status: 'Active', skills: ['React', 'Node.js', 'MySQL'] },
    { firstName: 'Priya', lastName: 'Sharma', email: 'priya.sharma@company.com', phone: '9876543211', departmentId: departments[1].id, designation: 'HR Manager', salary: 72000, joiningDate: '2021-06-01', gender: 'Female', status: 'Active', skills: ['Recruitment', 'HRIS', 'Training'] },
    { firstName: 'Vikram', lastName: 'Singh', email: 'vikram.singh@company.com', phone: '9876543212', departmentId: departments[0].id, designation: 'Lead Developer', salary: 95000, joiningDate: '2020-03-10', gender: 'Male', status: 'Active', skills: ['Python', 'AWS', 'Docker'] },
    { firstName: 'Meera', lastName: 'Nair', email: 'meera.nair@company.com', phone: '9876543213', departmentId: departments[2].id, designation: 'Marketing Head', salary: 88000, joiningDate: '2021-09-20', gender: 'Female', status: 'Active', skills: ['Digital Marketing', 'SEO', 'Analytics'] },
    { firstName: 'Rahul', lastName: 'Patel', email: 'rahul.patel@company.com', phone: '9876543214', departmentId: departments[3].id, designation: 'Finance Analyst', salary: 68000, joiningDate: '2022-04-01', gender: 'Male', status: 'Active', skills: ['Excel', 'SAP', 'Financial Modeling'] },
    { firstName: 'Sneha', lastName: 'Iyer', email: 'sneha.iyer@company.com', phone: '9876543215', departmentId: departments[0].id, designation: 'Frontend Developer', salary: 75000, joiningDate: '2023-01-10', gender: 'Female', status: 'Active', skills: ['React', 'TypeScript', 'CSS'] },
    { firstName: 'Karthik', lastName: 'Rajan', email: 'karthik.rajan@company.com', phone: '9876543216', departmentId: departments[4].id, designation: 'Sales Manager', salary: 82000, joiningDate: '2021-11-15', gender: 'Male', status: 'Active', skills: ['CRM', 'Negotiation', 'B2B Sales'] },
    { firstName: 'Ananya', lastName: 'Bose', email: 'ananya.bose@company.com', phone: '9876543217', departmentId: departments[5].id, designation: 'Operations Lead', salary: 70000, joiningDate: '2022-07-01', gender: 'Female', status: 'On Leave', skills: ['Logistics', 'ERP'] },
    { firstName: 'Suresh', lastName: 'Menon', email: 'suresh.menon@company.com', phone: '9876543218', departmentId: departments[0].id, designation: 'Backend Developer', salary: 78000, joiningDate: '2023-03-15', gender: 'Male', status: 'Active', skills: ['Java', 'Spring Boot', 'MySQL'] },
    { firstName: 'Divya', lastName: 'Reddy', email: 'divya.reddy@company.com', phone: '9876543219', departmentId: departments[2].id, designation: 'Content Manager', salary: 60000, joiningDate: '2023-06-01', gender: 'Female', status: 'Active', skills: ['Content Writing', 'SEO'] },
  ];

  const employees = [];
  for (let i = 0; i < employeeData.length; i++) {
    const emp = await Employee.create({ ...employeeData[i], employeeId: `EMP${String(i + 1).padStart(4, '0')}` });
    employees.push(emp);
  }
  console.log('✅ Employees created');

  // Attendance - last 30 weekdays
  const statuses = ['Present', 'Present', 'Present', 'Present', 'Late', 'Present', 'Absent', 'Present', 'Half Day', 'Present'];
  for (const emp of employees) {
    for (let d = 29; d >= 0; d--) {
      const date = new Date(); date.setDate(date.getDate() - d);
      if (date.getDay() === 0 || date.getDay() === 6) continue;
      const dateStr = date.toISOString().slice(0, 10);
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const checkIn = new Date(date); checkIn.setHours(9, Math.floor(Math.random() * 30), 0);
      const checkOut = new Date(date); checkOut.setHours(17 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 60), 0);
      try { await Attendance.create({ employeeId: emp.id, date: dateStr, checkIn, checkOut, status }); } catch { /* skip dup */ }
    }
  }
  console.log('✅ Attendance created');

  await Leave.bulkCreate([
    { employeeId: employees[0].id, leaveType: 'Annual', startDate: '2024-12-20', endDate: '2024-12-25', reason: 'Family vacation', status: 'Approved' },
    { employeeId: employees[2].id, leaveType: 'Sick', startDate: '2025-01-10', endDate: '2025-01-12', reason: 'Fever and cold', status: 'Approved' },
    { employeeId: employees[7].id, leaveType: 'Maternity', startDate: '2025-01-01', endDate: '2025-03-31', reason: 'Maternity leave', status: 'Approved' },
    { employeeId: employees[4].id, leaveType: 'Casual', startDate: new Date().toISOString().slice(0,10), endDate: new Date().toISOString().slice(0,10), reason: 'Personal work', status: 'Pending' },
    { employeeId: employees[5].id, leaveType: 'Annual', startDate: '2025-02-14', endDate: '2025-02-16', reason: 'Short trip', status: 'Pending' },
    { employeeId: employees[6].id, leaveType: 'Sick', startDate: '2025-01-20', endDate: '2025-01-21', reason: 'Doctor appointment', status: 'Rejected', rejectionReason: 'Peak sales season' },
  ]);
  console.log('✅ Leave records created');

  await User.create({ name: 'Admin User', email: 'admin@company.com', password: 'admin123', role: 'Admin' });
  await User.create({ name: 'Priya Sharma', email: 'hr@company.com', password: 'hr123456', role: 'HR', employeeId: employees[1].id });
  await User.create({ name: 'Arjun Kumar', email: 'emp@company.com', password: 'emp12345', role: 'Employee', employeeId: employees[0].id });
  
  console.log('✅ Users created');

  console.log('\n🎉 Seed complete!');
  console.log('  Admin  → admin@company.com / admin123');
  console.log('  HR     → hr@company.com / hr123456');
  console.log('  Emp    → emp@company.com / emp12345');
  await sequelize.close();
};

seed().catch(err => { console.error('Seed failed:', err.message); process.exit(1); });
