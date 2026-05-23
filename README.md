# Employee Management System — Frontend

React.js frontend for the Employee Management System. Role-based UI for Admins and Employees to manage workforce, attendance, leaves, projects, and promotions.

**Frontend repo** — you're here &nbsp;|&nbsp; **Backend repo** — [employee-management-backend](https://github.com/iammob64/employee-management-backend)

🔗 **Live Demo** — [employee-management-frontend-tawny.vercel.app](https://employee-management-frontend-tawny.vercel.app/)

> ⚠️ Backend runs on Render's free tier — first load may take ~30 seconds to wake up.

---

## Screenshots

### Landing Page
![Landing](images/landing.png)

---

### Registration
![Register](images/register.png)

Live password strength indicator — enforces uppercase, lowercase, number, special character, and minimum 8 characters.

---

### Admin — Dashboard
![Admin Dashboard](images/dashboard-admin.png)

---

### Admin — Manage Employees
![Manage Employees](images/manage-employees.png)

---

### Admin — Departments
![Departments](images/departments.png)

---

### Admin — Attendance
![Attendance Admin](images/attendance-admin.png)

---

### Admin — Manage Leaves
![Manage Leaves](images/manage-leaves.png)

---

### Admin — Projects
![Projects](images/projects.png)

---

### Admin — Promotions
![Promotions](images/promotions.png)

---

### Employee — Dashboard
![Employee Dashboard](images/dashboard-employee.png)

---

### Employee — Attendance
![Employee Attendance](images/attendance-employee.png)

---

## Role-Based Access

| Feature | Admin | Employee |
|---|---|---|
| Manage Employees (add/edit/delete) | ✅ | ❌ |
| View Departments | ✅ | ❌ |
| Attendance — full team view | ✅ | ❌ |
| Attendance — mark own | ✅ | ✅ |
| Leave Management (approve/reject) | ✅ | ✅ (apply only) |
| Projects | ✅ | ✅ (view only) |
| Promotions | ✅ | ✅ (view own) |

---

## Tech Stack

- React.js
- Context API — auth state and role management
- Axios — API calls to Spring Boot backend
- Deployed on Vercel

---

## Project Structure

```
src/
├── components/
│   ├── AuthPage.jsx          # Login + Register
│   ├── Dashboard.jsx         # Stats overview
│   ├── EmployeeList.jsx      # Employee table/grid
│   ├── EmployeeForm.jsx      # Add/edit form
│   ├── EmployeesPage.jsx     # Manage employees page
│   ├── LandingPage.jsx       # Public landing
│   ├── LeavePage.jsx         # Leave management
│   ├── Layout.jsx            # Sidebar + nav wrapper
│   └── OtherPages.jsx        # Departments, Projects, Promotions, Attendance
├── context/
│   └── AuthContext.js        # Role + auth state
├── services/
│   └── employeeApi.js        # Axios API calls
├── App.js
└── index.js
```

---

## Running Locally

```bash
git clone https://github.com/iammob64/employee-management-frontend.git
cd employee-management-frontend
npm install
npm start
```

Frontend runs at `http://localhost:3000`

Make sure the backend is also running at `http://localhost:8080` — see the [backend repo](https://github.com/iammob64/employee-management-backend) for setup.

---

## Deployment

Deployed on Vercel. Any push to `main` triggers an automatic redeploy.

```bash
git add .
git commit -m "your message"
git push
```

Vercel picks it up automatically — no manual steps needed.
