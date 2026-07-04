import { useState, useEffect } from 'react';
import { X, BrainCircuit } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const TaskModal = ({ isOpen, onClose, projectId, existingTask, onSave }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        status: 'To Do',
        priority: 'Medium',
        deadline: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isAILoading, setIsAILoading] = useState(false);

    useEffect(() => {
        if (existingTask) {
            setFormData({
                title: existingTask.title || '',
                description: existingTask.description || '',
                status: existingTask.status || 'To Do',
                priority: existingTask.priority || 'Medium',
                deadline: existingTask.deadline ? existingTask.deadline.split('T')[0] : '',
            });
        } else {
            setFormData({ title: '', description: '', status: 'To Do', priority: 'Medium', deadline: '' });
        }
    }, [existingTask, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (existingTask) {
                const res = await api.put(`/tasks/${existingTask._id}`, formData);
                onSave(res.data, 'update');
                toast.success('Task updated');
            } else {
                const res = await api.post('/tasks', { ...formData, projectId });
                onSave(res.data, 'create');
                toast.success('Task created');
            }
            onClose();
        } catch (error) {
            toast.error('Failed to save task');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGenerateAI = async () => {
        if (!existingTask) return toast.error('Save the task first before generating AI metadata.');

        setIsAILoading(true);
        const toastId = toast.loading('AI is generating breakdown & criteria...');
        try {
            const res = await api.post(`/ai/task/${existingTask._id}/metadata`);
            onSave(res.data, 'update');
            toast.success('AI insights added successfully!', { id: toastId });
        } catch (error) {
            toast.error('AI generation failed.', { id: toastId });
        } finally {
            setIsAILoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative">
                <div className="flex justify-between items-center p-6 border-b border-gray-100 sticky top-0 bg-white z-10">
                    <h2 className="text-xl font-bold text-gray-900">{existingTask ? 'Edit Task' : 'Create Task'}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-6">
                    <form id="task-form" onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                            <input type="text" name="title" required value={formData.title} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                            <textarea name="description" required rows="3" value={formData.description} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                <select name="status" value={formData.status} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg bg-white outline-none focus:ring-primary focus:ring-2">
                                    {['Backlog', 'To Do', 'In Progress', 'Review', 'Testing', 'Done'].map(s => (
                                        <option key={s} value={s}>{s}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                                <select name="priority" value={formData.priority} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg bg-white outline-none focus:ring-primary focus:ring-2">
                                    {['Low', 'Medium', 'High', 'Critical'].map(p => (
                                        <option key={p} value={p}>{p}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
                            <input type="date" name="deadline" value={formData.deadline} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                        </div>
                    </form>

                    {existingTask && (
                        <div className="mt-6 border-t pt-4">
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="font-semibold flex items-center text-primary">
                                    <BrainCircuit className="w-5 h-5 mr-2" /> AI Insights
                                </h3>
                                <button type="button" onClick={handleGenerateAI} disabled={isAILoading} className="text-xs bg-indigo-50 text-primary px-3 py-1.5 rounded hover:bg-indigo-100 transition-colors">
                                    {existingTask.aiMetadata?.acceptanceCriteria?.length ? 'Regenerate' : 'Generate via AI'}
                                </button>
                            </div>

                            {existingTask.aiMetadata?.acceptanceCriteria?.length > 0 ? (
                                <div className="bg-gray-50 p-4 rounded-lg text-sm space-y-4">
                                    <div>
                                        <strong className="text-gray-800">Acceptance Criteria:</strong>
                                        <ul className="list-disc pl-5 mt-1 text-gray-600">
                                            {existingTask.aiMetadata.acceptanceCriteria.map((ac, i) => <li key={i}>{ac}</li>)}
                                        </ul>
                                    </div>
                                    <div>
                                        <strong className="text-gray-800">Subtasks:</strong>
                                        <ul className="list-disc pl-5 mt-1 text-gray-600">
                                            {existingTask.aiMetadata.generatedSubtasks.map((st, i) => <li key={i}>{st}</li>)}
                                        </ul>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm text-gray-500 italic">No AI insights generated yet.</p>
                            )}
                        </div>
                    )}
                </div>

                <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end space-x-3 sticky bottom-0">
                    <button type="button" onClick={onClose} className="px-4 py-2 border rounded-lg bg-white text-gray-700 hover:bg-gray-50">Cancel</button>
                    <button type="submit" form="task-form" disabled={isSubmitting} className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-indigo-700">
                        {isSubmitting ? 'Saving...' : 'Save Task'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TaskModal;