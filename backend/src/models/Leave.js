import pkg from 'sequelize';
const { DataTypes } = pkg;
import sequelize from '../config/database.js';

const Leave = sequelize.define('Leave', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  employeeId: { type: DataTypes.INTEGER, allowNull: false },
  leaveType: { type: DataTypes.ENUM('Annual', 'Sick', 'Casual', 'Maternity', 'Paternity', 'Unpaid', 'Other'), allowNull: false },
  startDate: { type: DataTypes.DATEONLY, allowNull: false },
  endDate: { type: DataTypes.DATEONLY, allowNull: false },
  totalDays: { type: DataTypes.INTEGER },
  reason: { type: DataTypes.TEXT, allowNull: false },
  status: { type: DataTypes.ENUM('Pending', 'Approved', 'Rejected', 'Cancelled'), defaultValue: 'Pending' },
  approvedById: { type: DataTypes.INTEGER },
  approvedAt: { type: DataTypes.DATE },
  rejectionReason: { type: DataTypes.TEXT },
}, {
  tableName: 'leaves', timestamps: true,
  hooks: {
    beforeSave: (leave) => {
      if (leave.startDate && leave.endDate) {
        const diff = (new Date(leave.endDate) - new Date(leave.startDate)) / (1000 * 60 * 60 * 24);
        leave.totalDays = Math.ceil(diff) + 1;
      }
    }
  }
});

export default Leave;
