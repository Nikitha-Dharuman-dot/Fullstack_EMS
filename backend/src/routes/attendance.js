import express from 'express';
import pkg from 'sequelize';
const { Op } = pkg;
import { Attendance, Employee } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const { employee, month, year, page = 1, limit = 100 } = req.query;
    const where = {};
    if (employee) where.employeeId = employee;
    if (month && year) {
      const start = `${year}-${String(month).padStart(2, '0')}-01`;
      const end = new Date(year, month, 0).toISOString().slice(0, 10);
      where.date = { [Op.between]: [start, end] };
    }
    const { count, rows } = await Attendance.findAndCountAll({
      where,
      include: [{ model: Employee, as: 'employee', attributes: ['id', 'firstName', 'lastName', 'employeeId'] }],
      order: [['date', 'DESC']], offset: (page - 1) * limit, limit: Number(limit),
    });
    res.json({ records: rows, total: count });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', authorize('Admin', 'HR'), async (req, res) => {
  try {
    const record = await Attendance.create(req.body);
    const result = await Attendance.findByPk(record.id, { include: [{ model: Employee, as: 'employee', attributes: ['id', 'firstName', 'lastName', 'employeeId'] }] });
    res.status(201).json(result);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.put('/:id', authorize('Admin', 'HR'), async (req, res) => {
  try {
    const record = await Attendance.findByPk(req.params.id);
    if (!record) return res.status(404).json({ message: 'Record not found' });
    await record.update(req.body);
    res.json(record);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.delete('/:id', authorize('Admin'), async (req, res) => {
  try {
    await Attendance.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Attendance record deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

export default router;
