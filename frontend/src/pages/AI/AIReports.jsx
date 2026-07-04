import { useState, useEffect } from 'react';
import { BrainCircuit, Loader2 } from 'lucide-react';
import api from '../../services/api';
import Spinner from '../../components/common/Spinner';

const AIReports = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const res = await api.get('/projects');
                setProjects(res.data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchProjects();
    }, []);

    if (loading) return <Spinner />;

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white shadow-lg">
                <h1 className="text-3xl font-bold flex items-center mb-2">
                    <BrainCircuit className="w-8 h-8 mr-3" />
                    AI Executive Summary
                </h1>
                <p className="opacity-90 max-w-2xl">
                    Review Gemini-generated health reports for all your active projects in one centralized view.
                </p>
            </div>

            <div className="space-y-6">
                {projects.map(project => (
                    <div key={project._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-2">{project.name}</h2>
                        <div className="flex items-center space-x-2 mb-4">
              <span className="px-2 py-1 bg-indigo-50 text-primary text-xs font-semibold rounded">
                Status: {project.status}
              </span>
                        </div>

                        <div className="bg-gray-50 rounded-lg p-5 border border-gray-100">
                            <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-3 flex items-center">
                                <BrainCircuit className="w-4 h-4 mr-2 text-primary" />
                                Latest AI Insight
                            </h3>
                            {project.aiSummary ? (
                                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed text-sm">
                                    {project.aiSummary}
                                </p>
                            ) : (
                                <div className="text-gray-500 text-sm flex items-center italic">
                                    No summary generated yet. Visit the project details page to trigger an analysis.
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {projects.length === 0 && (
                    <div className="text-center py-12 text-gray-500">No projects found.</div>
                )}
            </div>
        </div>
    );
};

export default AIReports;