import pkg from 'sequelize';
const { DataTypes } = pkg;
import sequelize from '../config/database.js';

const Employee = sequelize.define('Employee', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  employeeId: { type: DataTypes.STRING(20), allowNull: false, unique: true },
  firstName: { type: DataTypes.STRING(50), allowNull: false },
  lastName: { type: DataTypes.STRING(50), allowNull: false },
  email: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  phone: { type: DataTypes.STRING(20) },
  dateOfBirth: { type: DataTypes.DATEONLY },
  gender: { type: DataTypes.ENUM('Male', 'Female', 'Other') },
  street: { type: DataTypes.STRING(200) },
  city: { type: DataTypes.STRING(100) },
  state: { type: DataTypes.STRING(100) },
  country: { type: DataTypes.STRING(100) },
  zipCode: { type: DataTypes.STRING(20) },
  departmentId: { type: DataTypes.INTEGER, allowNull: false },
  designation: { type: DataTypes.STRING(100), allowNull: false },
  employmentType: { type: DataTypes.ENUM('Full-time', 'Part-time', 'Contract', 'Intern'), defaultValue: 'Full-time' },
  joiningDate: { type: DataTypes.DATEONLY, allowNull: false },
  salary: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  status: { type: DataTypes.ENUM('Active', 'Inactive', 'On Leave', 'Terminated'), defaultValue: 'Active' },
  skills: { type: DataTypes.TEXT, get() { const v = this.getDataValue('skills'); return v ? JSON.parse(v) : []; }, set(v) { this.setDataValue('skills', JSON.stringify(v)); } },
  emergencyContactName: { type: DataTypes.STRING(100) },
  emergencyContactRelation: { type: DataTypes.STRING(50) },
  emergencyContactPhone: { type: DataTypes.STRING(20) },
}, {
  tableName: 'employees', timestamps: true,
  getterMethods: { fullName() { return `${this.firstName} ${this.lastName}`; } }
});

export default Employee;
