import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    FolderKanban,
    CheckSquare,
    Users,
    BrainCircuit,
    Bell,
    Settings
} from 'lucide-react';

const Sidebar = () => {
    const navItems = [
        { name: 'Dashboard', path: '/', icon: LayoutDashboard },
        { name: 'Projects', path: '/projects', icon: FolderKanban },
        { name: 'Kanban Board', path: '/board', icon: CheckSquare },
        { name: 'Teams', path: '/teams', icon: Users },
        { name: 'AI Assistant', path: '/ai', icon: BrainCircuit },
        { name: 'Notifications', path: '/notifications', icon: Bell },
        { name: 'Settings', path: '/settings', icon: Settings },
    ];

    return (
        <aside className="w-64 bg-dark text-white h-screen flex flex-col fixed left-0 top-0">
            <div className="h-16 flex items-center px-6 border-b border-gray-700 bg-gray-900">
                <BrainCircuit className="w-8 h-8 text-primary mr-3" />
                <h1 className="text-xl font-bold tracking-wider">SmartAI PM</h1>
            </div>

            <nav className="flex-1 overflow-y-auto py-4">
                <ul className="space-y-2 px-3">
                    {navItems.map((item) => (
                        <li key={item.name}>
                            <NavLink
                                to={item.path}
                                className={({ isActive }) =>
                                    `flex items-center px-4 py-3 rounded-lg transition-colors duration-200 ${
                                        isActive
                                            ? 'bg-primary text-white shadow-lg'
                                            : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                                    }`
                                }
                            >
                                <item.icon className="w-5 h-5 mr-3" />
                                <span className="font-medium">{item.name}</span>
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="p-4 border-t border-gray-700">
                <div className="bg-gray-800 rounded-lg p-4 text-sm text-gray-400">
                    <p className="font-semibold text-gray-200 mb-1">System Status</p>
                    <div className="flex items-center mt-2">
                        <span className="w-2 h-2 rounded-full bg-secondary mr-2"></span>
                        Real-time Active
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;