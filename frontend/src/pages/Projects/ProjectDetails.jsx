import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { BrainCircuit, Kanban, Trash2, Calendar, Users, BarChart3 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Spinner from '../../components/common/Spinner';
import { format } from 'date-fns';
import { useAuth } from '../../hooks/useAuth';

const ProjectDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [projectData, setProjectData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [generatingAI, setGeneratingAI] = useState(false);

    useEffect(() => {
        fetchProjectDetails();
    }, [id]);

    const fetchProjectDetails = async () => {
        try {
            const response = await api.get(`/projects/${id}`);
            setProjectData(response.data);
        } catch (error) {
            toast.error('Failed to load project details');
            navigate('/projects');
        } finally {
            setLoading(false);
        }
    };

    const generateAISummary = async () => {
        setGeneratingAI(true);
        const loadingToast = toast.loading('Gemini is analyzing your project...');
        try {
            const response = await api.post(`/ai/project/${id}/summary`);
            setProjectData(prev => ({
                ...prev,
                project: { ...prev.project, aiSummary: response.data.summary }
            }));
            toast.success('AI Summary generated!', { id: loadingToast });
        } catch (error) {
            toast.error('Failed to generate AI summary', { id: loadingToast });
        } finally {
            setGeneratingAI(false);
        }
    };

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this project? All tasks will be lost.')) {
            try {
                await api.delete(`/projects/${id}`);
                toast.success('Project deleted');
                navigate('/projects');
            } catch (error) {
                toast.error('Failed to delete project');
            }
        }
    };

    if (loading || !projectData) return <Spinner />;

    const { project, stats } = projectData;
    const isOwnerOrAdmin = user._id === project.owner._id || user.role === 'Admin';

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
                        <span className="px-3 py-1 bg-indigo-100 text-primary text-sm font-semibold rounded-full">
              {project.status}
            </span>
                    </div>
                    <p className="text-gray-600 max-w-2xl">{project.description}</p>
                </div>

                <div className="flex gap-3">
                    <Link
                        to={`/board/${project._id}`}
                        className="flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-indigo-700 shadow-sm"
                    >
                        <Kanban className="w-5 h-5 mr-2" />
                        Open Board
                    </Link>
                    {isOwnerOrAdmin && (
                        <button
                            onClick={handleDelete}
                            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-gray-200"
                            title="Delete Project"
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                    )}
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center justify-center text-center">
                    <BarChart3 className="w-6 h-6 text-gray-400 mb-2" />
                    <p className="text-3xl font-bold text-gray-900">{stats.totalTasks}</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mt-1">Total Tasks</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center justify-center text-center">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-2">
                        <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{stats.todoTasks}</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mt-1">To Do</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center justify-center text-center">
                    <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mb-2">
                        <div className="w-2 h-2 rounded-full bg-amber-600"></div>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{stats.inProgressTasks}</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mt-1">In Progress</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center justify-center text-center">
                    <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-600"></div>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{stats.completedTasks}</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mt-1">Completed</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Project Info Panel */}
                <div className="col-span-1 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <h3 className="font-bold text-gray-900 mb-4 border-b pb-2">Details</h3>
                    <div className="space-y-4">
                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold flex items-center mb-1">
                                <Users className="w-4 h-4 mr-1" /> Owner
                            </p>
                            <div className="flex items-center">
                                <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold mr-2">
                                    {project.owner.name.charAt(0)}
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900">{project.owner.name}</p>
                                    <p className="text-xs text-gray-500">{project.owner.email}</p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold flex items-center mb-1">
                                <Calendar className="w-4 h-4 mr-1" /> Start Date
                            </p>
                            <p className="text-sm text-gray-900">{format(new Date(project.startDate), 'MMMM dd, yyyy')}</p>
                        </div>

                        {project.endDate && (
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold flex items-center mb-1">
                                    <Calendar className="w-4 h-4 mr-1" /> Target End Date
                                </p>
                                <p className="text-sm text-gray-900">{format(new Date(project.endDate), 'MMMM dd, yyyy')}</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* AI Insight Panel */}
                <div className="col-span-1 md:col-span-2 bg-gradient-to-br from-indigo-50 to-white p-6 rounded-xl shadow-sm border border-indigo-100">
                    <div className="flex justify-between items-start mb-4">
                        <h3 className="font-bold text-primary flex items-center">
                            <BrainCircuit className="w-5 h-5 mr-2" />
                            Gemini Project Analysis
                        </h3>
                        <button
                            onClick={generateAISummary}
                            disabled={generatingAI}
                            className="text-xs bg-white text-primary border border-indigo-200 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors disabled:opacity-50"
                        >
                            {generatingAI ? 'Analyzing...' : 'Refresh Insights'}
                        </button>
                    </div>

                    <div className="bg-white p-4 rounded-lg border border-indigo-100 shadow-inner min-h-[150px]">
                        {project.aiSummary ? (
                            <div className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
                                {project.aiSummary}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-gray-400 py-6">
                                <BrainCircuit className="w-8 h-8 mb-2 opacity-50" />
                                <p className="text-sm text-center">No AI insights generated yet.<br/>Click "Refresh Insights" to analyze project health.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProjectDetails;