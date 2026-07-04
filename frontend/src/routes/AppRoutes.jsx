import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';

// Pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import Dashboard from '../pages/Dashboard';
import ProjectList from '../pages/Projects/ProjectList';
import CreateProject from '../pages/Projects/CreateProject';
import ProjectDetails from '../pages/Projects/ProjectDetails';
import KanbanBoard from '../pages/KanbanBoard';
import TeamDashboard from '../pages/Teams/TeamDashboard';
import AIReports from '../pages/AI/AIReports';
import Notifications from '../pages/Notifications';

const AppRoutes = () => {
    return (
        <Routes>
            <Route element={<AuthLayout />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
            </Route>

            <Route element={<ProtectedRoute />}>
                <Route element={<MainLayout />}>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/projects" element={<ProjectList />} />
                    <Route path="/projects/create" element={<CreateProject />} />
                    <Route path="/projects/:id" element={<ProjectDetails />} />
                    <Route path="/board" element={<KanbanBoard />} />
                    <Route path="/board/:projectId" element={<KanbanBoard />} />

                    {/* Newly Added Routes */}
                    <Route path="/teams" element={<TeamDashboard />} />
                    <Route path="/ai" element={<AIReports />} />
                    <Route path="/notifications" element={<Notifications />} />

                    {/* Simple static placeholder for Settings to complete the UI */}
                    <Route path="/settings" element={<div className="p-8 text-center text-gray-500 bg-white rounded-xl shadow border">Settings configuration coming soon.</div>} />
                </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

export default AppRoutes;