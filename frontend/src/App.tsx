import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { AdminRoute } from './components/layout/AdminRoute';
import { AppShell } from './components/layout/AppShell';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { CalendarPage } from './pages/CalendarPage';
import { PlantingsPage } from './pages/PlantingsPage';
import { CropsPage } from './pages/CropsPage';
import { TasksPage } from './pages/TasksPage';
import { HarvestsPage } from './pages/HarvestsPage';
import { FarmsPage } from './pages/FarmsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { UsersPage } from './pages/UsersPage';

export const App = () => (
  <Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route element={<ProtectedRoute />}>
      <Route element={<AppShell />}>
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="plantings" element={<PlantingsPage />} />
        <Route path="crops" element={<CropsPage />} />
        <Route path="tasks" element={<TasksPage />} />
        <Route path="harvests" element={<HarvestsPage />} />
        <Route path="farms" element={<FarmsPage />} />
        <Route element={<AdminRoute />}>
          <Route path="users" element={<UsersPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);
