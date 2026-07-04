import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { BrainCircuit } from 'lucide-react';

const AuthLayout = () => {
    const { user } = useAuth();

    // If user is already logged in, redirect them away from auth pages
    if (user) {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md flex flex-col items-center">
                <BrainCircuit className="w-16 h-16 text-primary mb-2" />
                <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                    SmartAI PM
                </h2>
                <p className="mt-2 text-center text-sm text-gray-600">
                    Supercharge your workflow with AI
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default AuthLayout;