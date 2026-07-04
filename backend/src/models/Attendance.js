import pkg from 'sequelize';
const { DataTypes } = pkg;
import sequelize from '../config/database.js';

const Attendance = sequelize.define('Attendance', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  employeeId: { type: DataTypes.INTEGER, allowNull: false },
  date: { type: DataTypes.DATEONLY, allowNull: false },
  checkIn: { type: DataTypes.DATE },
  checkOut: { type: DataTypes.DATE },
  status: { type: DataTypes.ENUM('Present', 'Absent', 'Late', 'Half Day', 'Holiday', 'Weekend'), defaultValue: 'Present' },
  workHours: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0 },
  overtime: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0 },
  notes: { type: DataTypes.TEXT },
}, {
  tableName: 'attendance', timestamps: true,
  indexes: [{ unique: true, fields: ['employeeId', 'date'] }],
  hooks: {
    beforeSave: (record) => {
      if (record.checkIn && record.checkOut) {
        const diff = (new Date(record.checkOut) - new Date(record.checkIn)) / (1000 * 60 * 60);
        record.workHours = Math.round(diff * 100) / 100;
        record.overtime = Math.max(0, record.workHours - 8);
      }
    }
  }
});

export default Attendance;
