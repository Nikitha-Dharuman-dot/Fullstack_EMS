# EmploySync — Employee Management System

A full-stack Employee Management System built with **React**, **Node.js/Express**, and **MongoDB**.

---

## Features

| Module | Details |
|--------|---------|
| **Authentication** | JWT-based login, role-based access (Admin / HR / Employee) |
| **Dashboard** | KPI stats, department bar chart, leave pie chart, recent hires table |
| **Employees** | List with search/filter/pagination, Add/Edit/Delete modal, detail view |
| **Departments** | Card grid view, Create/Edit departments with employee count & budget |
| **Attendance** | Monthly view, mark attendance, check-in/out times, overtime calculation |
| **Leave Requests** | Apply leave, Approve/Reject workflow, status tracking |

---

## Tech Stack

- **Frontend** — React 18, React Router v6, Recharts, Axios
- **Backend** — Node.js, Express 4, JWT Auth, bcryptjs
- **Database** — MongoDB with Mongoose ODM

---

## Prerequisites

- Node.js v18+
- MongoDB running locally on port `27017`
  - Install: https://www.mongodb.com/try/download/community
  - Start: `mongod` or `brew services start mongodb-community`

---

## Setup & Run

### 1. Clone / extract the project

```bash
cd ems
```

### 2. Install & start the backend

```bash
cd backend
npm install
npm run seed          # Populates DB with demo data
npm run dev           # Starts server on http://localhost:5000
```

### 3. Install & start the frontend (new terminal)

```bash
cd frontend
npm install
npm start             # Opens http://localhost:3000
```

---

## Demo Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@company.com | admin123 |
| HR | hr@company.com | hr123456 |
| Employee | emp@company.com | emp12345 |

> Click the **Admin / HR / Employee** buttons on the login page to auto-fill credentials.

---

## Role Permissions

| Action | Admin | HR | Employee |
|--------|-------|----|----------|
| View all pages | ✅ | ✅ | ✅ |
| Add/Edit employees | ✅ | ✅ | ❌ |
| Delete employees | ✅ | ❌ | ❌ |
| Manage departments | ✅ | ❌ | ❌ |
| Mark attendance | ✅ | ✅ | ❌ |
| Approve/Reject leaves | ✅ | ✅ | ❌ |
| Apply for leave | ✅ | ✅ | ✅ |

---

## Project Structure

```
ems/
├── backend/
│   ├── src/
│   │   ├── models/          # Mongoose schemas
│   │   │   ├── User.js
│   │   │   ├── Employee.js
│   │   │   ├── Department.js
│   │   │   ├── Attendance.js
│   │   │   └── Leave.js
│   │   ├── routes/          # Express route handlers
│   │   │   ├── auth.js
│   │   │   ├── employees.js
│   │   │   ├── departments.js
│   │   │   ├── attendance.js
│   │   │   ├── leaves.js
│   │   │   └── dashboard.js
│   │   ├── middleware/
│   │   │   └── auth.js      # JWT verify + role guard
│   │   ├── index.js         # Express app entry
│   │   └── seed.js          # Demo data seeder
│   ├── .env
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── components/
    │   │   └── Layout.jsx    # Sidebar + shell
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── EmployeesPage.jsx
    │   │   ├── EmployeeDetailPage.jsx
    │   │   ├── DepartmentsPage.jsx
    │   │   ├── AttendancePage.jsx
    │   │   └── LeavesPage.jsx
    │   ├── utils/
    │   │   └── api.js        # Axios instance
    │   ├── index.css         # Design system
    │   ├── index.js
    │   └── App.jsx
    └── package.json
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Any | Get current user |
| GET | `/api/employees` | Any | List employees (search/filter/page) |
| POST | `/api/employees` | Admin/HR | Create employee |
| PUT | `/api/employees/:id` | Admin/HR | Update employee |
| DELETE | `/api/employees/:id` | Admin | Delete employee |
| GET | `/api/departments` | Any | List departments |
| POST | `/api/departments` | Admin | Create department |
| GET | `/api/attendance` | Any | List attendance |
| POST | `/api/attendance` | Admin/HR | Mark attendance |
| GET | `/api/leaves` | Any | List leaves |
| POST | `/api/leaves` | Any | Apply leave |
| PUT | `/api/leaves/:id/status` | Admin/HR | Approve/Reject leave |
| GET | `/api/dashboard/stats` | Any | Dashboard stats |

---

## Customization

- **Change colors** — Edit CSS variables in `frontend/src/index.css` (`:root` block)
- **Add fields** — Update Mongoose model + form component
- **Add pages** — Create page in `pages/`, add route in `App.jsx`, add nav item in `Layout.jsx`
- **Production** — Set `NODE_ENV=production`, use `MONGODB_URI` pointing to Atlas, build frontend with `npm run build`
"# EMS_project" 
"# Fullstack_EMS" 
