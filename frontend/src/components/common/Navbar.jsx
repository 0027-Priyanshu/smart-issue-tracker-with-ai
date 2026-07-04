import { useAuth } from '../../hooks/useAuth';
import { LogOut, Search, User } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();

    return (
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-10">
            <div className="flex items-center bg-gray-100 rounded-lg px-3 py-2 w-96 focus-within:ring-2 ring-primary transition-shadow">
                <Search className="w-5 h-5 text-gray-400 mr-2" />
                <input
                    type="text"
                    placeholder="Search projects, tasks, or ask AI..."
                    className="bg-transparent border-none outline-none text-sm w-full text-gray-700 placeholder-gray-400"
                />
            </div>

            <div className="flex items-center space-x-4">
                <div className="flex flex-col items-end mr-2">
                    <span className="text-sm font-semibold text-gray-900">{user?.name}</span>
                    <span className="text-xs text-gray-500">{user?.role}</span>
                </div>

                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white shadow-md">
                    {user?.avatar && user.avatar !== 'default-avatar.png' ? (
                        <img src={user.avatar} alt="Profile" className="w-full h-full rounded-full object-cover" />
                    ) : (
                        <User className="w-6 h-6" />
                    )}
                </div>

                <button
                    onClick={logout}
                    className="ml-4 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Logout"
                >
                    <LogOut className="w-5 h-5" />
                </button>
            </div>
        </header>
    );
};

export default Navbar;