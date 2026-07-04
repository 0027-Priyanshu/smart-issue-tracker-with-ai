import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Spinner from '../components/common/Spinner';

const ProtectedRoute = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="h-screen w-screen flex items-center justify-center bg-gray-50">
                <Spinner />
            </div>
        );
    }

    // If there is no user, redirect to the login page but replace the history stack
    return user ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;