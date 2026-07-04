import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Calendar } from 'lucide-react';
import api from '../../services/api';
import Spinner from '../../components/common/Spinner';
import { format } from 'date-fns';

const ProjectList = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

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

    const filteredProjects = projects.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <Spinner />;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
                <Link
                    to="/projects/create"
                    className="flex items-center bg-primary text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Create Project
                </Link>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search projects..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((project) => (
                    <div key={project._id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
                        <div className="p-6 flex-1">
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-xl font-bold text-gray-900 line-clamp-1" title={project.name}>{project.name}</h3>
                                <span className="px-2 py-1 bg-indigo-50 text-primary text-xs font-semibold rounded">
                  {project.status}
                </span>
                            </div>
                            <p className="text-gray-600 text-sm mb-4 line-clamp-3">{project.description}</p>

                            <div className="flex items-center text-sm text-gray-500 mt-auto">
                                <Calendar className="w-4 h-4 mr-2" />
                                <span>Created {format(new Date(project.createdAt), 'MMM dd, yyyy')}</span>
                            </div>
                        </div>
                        <div className="border-t border-gray-100 p-4 bg-gray-50 flex justify-end">
                            <Link
                                to={`/projects/${project._id}`}
                                className="text-primary font-medium text-sm hover:text-indigo-800"
                            >
                                View Details &rarr;
                            </Link>
                        </div>
                    </div>
                ))}
                {filteredProjects.length === 0 && (
                    <div className="col-span-full text-center py-12 text-gray-500">
                        No projects found matching "{searchTerm}".
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectList;