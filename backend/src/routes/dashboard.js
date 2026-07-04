import express from 'express';
import pkg from 'sequelize';
const { fn, col, Op } = pkg;
import { Employee, Department, Attendance, Leave } from '../models/index.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/stats', async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);

    const [totalEmployees, activeEmployees, totalDepartments, pendingLeaves, todayAttendance, monthlyNewHires] = await Promise.all([
      Employee.count(),
      Employee.count({ where: { status: 'Active' } }),
      Department.count({ where: { isActive: true } }),
      Leave.count({ where: { status: 'Pending' } }),
      Attendance.count({ where: { date: today, status: 'Present' } }),
      Employee.count({ where: { joiningDate: { [Op.gte]: startOfMonth } } }),
    ]);

    const deptStats = await Employee.findAll({
      attributes: ['departmentId', [fn('COUNT', col('Employee.id')), 'count']],
      include: [{ model: Department, as: 'department', attributes: ['name'] }],
      group: ['departmentId', 'department.id', 'department.name'],
      raw: true, nest: true,
    });

    const leaveByType = await Leave.findAll({
      where: { status: 'Approved' },
      attributes: ['leaveType', [fn('COUNT', col('id')), 'count']],
      group: ['leaveType'], raw: true,
    });

    const recentEmployees = await Employee.findAll({
      include: [{ model: Department, as: 'department', attributes: ['name'] }],
      order: [['createdAt', 'DESC']], limit: 5,
    });

    res.json({
      totalEmployees, activeEmployees, totalDepartments, pendingLeaves, todayAttendance, monthlyNewHires,
      deptStats: deptStats.map(d => ({ name: d.department?.name || 'Unknown', count: Number(d.count) })),
      leaveByType: leaveByType.map(l => ({ _id: l.leaveType, count: Number(l.count) })),
      recentEmployees,
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

export default router;
