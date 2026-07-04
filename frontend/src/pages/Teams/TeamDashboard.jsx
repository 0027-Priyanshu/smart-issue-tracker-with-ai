import { useState, useEffect } from 'react';
import { Users, UserPlus, Shield } from 'lucide-react';
import api from '../../services/api';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';

const TeamDashboard = () => {
    const [teams, setTeams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [newTeamName, setNewTeamName] = useState('');
    const [newTeamDesc, setNewTeamDesc] = useState('');
    const { user } = useAuth();

    useEffect(() => {
        fetchTeams();
    }, []);

    const fetchTeams = async () => {
        try {
            const res = await api.get('/teams');
            setTeams(res.data);
        } catch (error) {
            toast.error('Failed to load teams');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTeam = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/teams', { name: newTeamName, description: newTeamDesc });
            setTeams([...teams, res.data]);
            setIsCreating(false);
            setNewTeamName('');
            setNewTeamDesc('');
            toast.success('Team created successfully!');
            fetchTeams(); // Re-fetch to get populated data
        } catch (error) {
            toast.error('Failed to create team');
        }
    };

    if (loading) return <Spinner />;

    return (
        <div className="space-y-6 max-w-6xl mx-auto">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                    <Users className="w-6 h-6 mr-2 text-primary" />
                    Teams & Members
                </h1>
                <button
                    onClick={() => setIsCreating(!isCreating)}
                    className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                    {isCreating ? 'Cancel' : 'Create New Team'}
                </button>
            </div>

            {isCreating && (
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
                    <h2 className="text-lg font-semibold mb-4">Create a Team</h2>
                    <form onSubmit={handleCreateTeam} className="flex gap-4 items-end">
                        <div className="flex-1">
                            <label className="block text-sm text-gray-700 mb-1">Team Name</label>
                            <input type="text" required value={newTeamName} onChange={(e) => setNewTeamName(e.target.value)} className="w-full px-3 py-2 border rounded-lg focus:ring-primary outline-none" placeholder="e.g., Frontend Ninjas" />
                        </div>
                        <div className="flex-1">
                            <label className="block text-sm text-gray-700 mb-1">Description</label>
                            <input type="text" value={newTeamDesc} onChange={(e) => setNewTeamDesc(e.target.value)} className="w-full px-3 py-2 border rounded-lg focus:ring-primary outline-none" placeholder="What does this team do?" />
                        </div>
                        <button type="submit" className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700">Save</button>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {teams.length === 0 ? (
                    <div className="col-span-full text-center py-10 bg-white rounded-xl shadow-sm border border-gray-200 text-gray-500">
                        You are not part of any teams yet. Create one to get started!
                    </div>
                ) : (
                    teams.map(team => (
                        <div key={team._id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                                <h3 className="font-bold text-lg text-gray-900">{team.name}</h3>
                                <p className="text-sm text-gray-500">{team.description}</p>
                            </div>
                            <div className="p-6">
                                <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                                    <Shield className="w-4 h-4 mr-1 text-gray-400" /> Members ({team.members?.length || 0})
                                </h4>
                                <ul className="space-y-3">
                                    {team.members?.map(member => (
                                        <li key={member._id} className="flex items-center justify-between">
                                            <div className="flex items-center">
                                                <div className="w-8 h-8 rounded-full bg-indigo-100 text-primary flex items-center justify-center font-bold text-sm mr-3">
                                                    {member.user?.name?.charAt(0) || 'U'}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">{member.user?.name}</p>
                                                    <p className="text-xs text-gray-500">{member.user?.email}</p>
                                                </div>
                                            </div>
                                            <span className={`text-xs px-2 py-1 rounded-full ${member.teamRole === 'Lead' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-600'}`}>
                        {member.teamRole}
                      </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default TeamDashboard;