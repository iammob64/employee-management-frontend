import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import EmployeesPage from './components/EmployeesPage';
import LeavePage from './components/LeavePage';
import { AttendancePage, ProjectsPage, PromotionsPage, DepartmentsPage } from './components/OtherPages';
import './App.css';

/**
 * APP.JS — Root component
 * Uses simple state-based routing (no react-router needed)
 *
 * Pages:
 *  'landing'     → Hero landing page
 *  'login'       → Login form
 *  'register'    → Register form
 *  'dashboard'   → Main dashboard (requires login)
 *  'employees'   → Employee management
 *  'departments' → Department view
 *  'attendance'  → Attendance
 *  'leaves'      → Leave management
 *  'projects'    → Projects
 *  'promotions'  → Promotions
 */
function AppContent() {
  const { user } = useAuth();
  const [page, setPage] = useState('landing');

  // If user is logged in, show the dashboard layout
  if (user) {
    const activePage = ['dashboard','employees','departments','attendance','leaves','projects','promotions'].includes(page)
      ? page : 'dashboard';

    const PageComponent = {
      dashboard:   <Dashboard onNavigate={setPage} />,
      employees:   <EmployeesPage />,
      departments: <DepartmentsPage />,
      attendance:  <AttendancePage />,
      leaves:      <LeavePage />,
      projects:    <ProjectsPage />,
      promotions:  <PromotionsPage />,
    }[activePage];

    return (
      <Layout activePage={activePage} onNavigate={setPage}>
        {PageComponent}
      </Layout>
    );
  }

  // Not logged in — show landing or auth pages
  if (page === 'login' || page === 'register') {
    return (
      <AuthPage
        mode={page}
        onNavigate={setPage}
        onSuccess={() => setPage('dashboard')}
      />
    );
  }

  return <LandingPage onNavigate={setPage} />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
