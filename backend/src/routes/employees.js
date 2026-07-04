import express from 'express';
import pkg from 'sequelize';
const { Op } = pkg;
import { Employee, Department } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const { search, department, status, page = 1, limit = 10 } = req.query;
    const where = {};
    if (search) where[Op.or] = [
      { firstName: { [Op.like]: `%${search}%` } },
      { lastName: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } },
      { employeeId: { [Op.like]: `%${search}%` } },
    ];
    if (department) where.departmentId = department;
    if (status) where.status = status;

    const { count, rows } = await Employee.findAndCountAll({
      where, include: [{ model: Department, as: 'department', attributes: ['id', 'name', 'code'] }],
      order: [['createdAt', 'DESC']],
      offset: (page - 1) * limit, limit: Number(limit),
    });
    res.json({ employees: rows, total: count, page: Number(page), pages: Math.ceil(count / limit) });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const emp = await Employee.findByPk(req.params.id, { include: [{ model: Department, as: 'department' }] });
    if (!emp) return res.status(404).json({ message: 'Employee not found' });
    res.json(emp);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', authorize('Admin', 'HR'), async (req, res) => {
  try {
    const count = await Employee.count();
    const employeeId = `EMP${String(count + 1).padStart(4, '0')}`;
    const emp = await Employee.create({ ...req.body, employeeId });
    const result = await Employee.findByPk(emp.id, { include: [{ model: Department, as: 'department', attributes: ['id', 'name', 'code'] }] });
    res.status(201).json(result);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.put('/:id', authorize('Admin', 'HR'), async (req, res) => {
  try {
    const emp = await Employee.findByPk(req.params.id);
    if (!emp) return res.status(404).json({ message: 'Employee not found' });
    await emp.update(req.body);
    const result = await Employee.findByPk(emp.id, { include: [{ model: Department, as: 'department', attributes: ['id', 'name', 'code'] }] });
    res.json(result);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.delete('/:id', authorize('Admin'), async (req, res) => {
  try {
    const emp = await Employee.findByPk(req.params.id);
    if (!emp) return res.status(404).json({ message: 'Employee not found' });
    await emp.destroy();
    res.json({ message: 'Employee deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

export default router;
