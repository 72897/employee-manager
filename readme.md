# Employee Management System (MERN Stack)

A full-stack **Employee Management Dashboard** built using the **MERN Stack** with a modern UI powered by **Tailwind CSS** and **Framer Motion** animations.  
This application supports complete CRUD operations, soft delete functionality, and an admin-style dashboard interface.

---

## 🚀 Features

### Backend (Node.js + Express + MongoDB)
- ✅ Add Employee (Create)
- ✅ Fetch Employee by ID
- ✅ Fetch All Active Employees
- ✅ Update Employee Details
- ✅ Soft Delete Employee (Status → `INACTIVE`)
- ✅ Unique Email Validation
- ✅ RESTful API Architecture
- ✅ MongoDB Schema Validation

### Frontend (React + Tailwind CSS)
- ⚡ Modern UI with Tailwind CSS
- 🎞 Smooth animations using Framer Motion
- 📊 Admin-style dashboard
- 🔄 Real-time data updates via API

---

## 📂 Project Structure

employee-management/
│
├── backend/
│ ├── models/
│ ├── controllers/
│ ├── routes/
│ ├── config/
│ ├── server.js
│
└── frontend/
├── src/
│ ├── components/
│ ├── services/
│ ├── App.js
│ └── index.css



---

## ⚙ Installation & Setup

### 🔹 Backend Setup

Navigate to the backend folder:
```bash
cd backend


Install dependencies:

npm install


Create a .env file:

MONGO_URI=mongodb://localhost:27017/employeeDB


Start the backend server:

npm start


Backend server will run on:

http://localhost:5000

🔹 Frontend Setup

Navigate to the frontend folder:

cd frontend


Install dependencies:

npm install


Start the React app:

npm start


Frontend will run on:

http://localhost:3000

🔥 API Endpoints
Method	Endpoint	Description
POST	/api/employees	Add new employee
GET	/api/employees/active	Fetch all active employees
GET	/api/employees/:id	Fetch employee by ID
PUT	/api/employees/:id	Update employee
DELETE	/api/employees/:id	Soft delete employee
🧪 Sample Employee Object
{
  "name": "John Doe",
  "email": "john@gmail.com",
  "department": "IT",
  "salary": 50000
}

🎯 Soft Delete Logic

Instead of permanently deleting records:

Employee status changes from:

ACTIVE → INACTIVE


Only ACTIVE employees are displayed on the dashboard

👨‍💻 Author

Kunal Singh
Full Stack Developer (MERN)