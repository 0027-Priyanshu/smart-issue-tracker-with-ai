import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, CheckCircle, Clock, Plus } from 'lucide-react';
import api from '../services/api';
import Spinner from '../components/common/Spinner';

const Dashboard = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await api.get('/projects');
                setProjects(response.data);
            } catch (error) {
                console.error('Failed to fetch projects', error);
            } finally {
                setLoading(false);
            }
        };
        fetchProjects();
    }, []);

    if (loading) return <Spinner />;

    const activeProjects = projects.filter(p => p.status !== 'Completed' && p.status !== 'Archived').length;
    const completedProjects = projects.filter(p => p.status === 'Completed').length;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
                <Link
                    to="/projects/create"
                    className="flex items-center bg-primary text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    New Project
                </Link>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 bg-indigo-50 text-primary rounded-lg mr-4">
                        <FolderKanban className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Total Projects</p>
                        <p className="text-2xl font-bold text-gray-900">{projects.length}</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg mr-4">
                        <CheckCircle className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Active Projects</p>
                        <p className="text-2xl font-bold text-gray-900">{activeProjects}</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 bg-amber-50 text-amber-600 rounded-lg mr-4">
                        <Clock className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Completed Projects</p>
                        <p className="text-2xl font-bold text-gray-900">{completedProjects}</p>
                    </div>
                </div>
            </div>

            {/* Recent Projects List */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                    <h2 className="text-lg font-semibold text-gray-800">Your Projects</h2>
                </div>
                <div className="divide-y divide-gray-100">
                    {projects.length === 0 ? (
                        <div className="p-6 text-center text-gray-500">
                            No projects found. Create one to get started!
                        </div>
                    ) : (
                        projects.map((project) => (
                            <Link
                                key={project._id}
                                to={`/projects/${project._id}`}
                                className="block hover:bg-gray-50 transition-colors p-6"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-lg font-medium text-primary">{project.name}</h3>
                                        <p className="text-sm text-gray-500 mt-1 line-clamp-1">{project.description}</p>
                                    </div>
                                    <div className="flex items-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        project.status === 'Active' ? 'bg-emerald-100 text-emerald-800' :
                            project.status === 'Planning' ? 'bg-blue-100 text-blue-800' :
                                'bg-gray-100 text-gray-800'
                    }`}>
                      {project.status}
                    </span>
                                    </div>
                                </div>
                            </Link>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;