import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext } from '@hello-pangea/dnd';
import { Plus, Kanban } from 'lucide-react';
import api from '../services/api';
import socket from '../services/socket';
import Spinner from '../components/common/Spinner';
import Column from '../components/kanban/Column';
import TaskModal from '../components/tasks/TaskModal';
import toast from 'react-hot-toast';

const STATUSES = ['Backlog', 'To Do', 'In Progress', 'Review', 'Testing', 'Done'];

const KanbanBoard = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();

    const [project, setProject] = useState(null);
    const [tasks, setTasks] = useState({});
    const [loading, setLoading] = useState(true);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);

    // Load project & tasks, setup Sockets
    useEffect(() => {
        if (!projectId) {
            toast.error('Select a project to view its board');
            navigate('/projects');
            return;
        }

        const fetchData = async () => {
            try {
                const [projRes, tasksRes] = await Promise.all([
                    api.get(`/projects/${projectId}`),
                    api.get(`/tasks/project/${projectId}`)
                ]);

                setProject(projRes.data.project);

                // Group tasks by status
                const grouped = STATUSES.reduce((acc, status) => {
                    acc[status] = tasksRes.data.filter(t => t.status === status);
                    return acc;
                }, {});
                setTasks(grouped);

            } catch (error) {
                toast.error('Failed to load board');
                navigate('/projects');
            } finally {
                setLoading(false);
            }
        };

        fetchData();

        // Socket Initialization
        socket.emit('join_project', projectId);

        // Socket Event Listeners for real-time sync
        socket.on('task_created', (newTask) => {
            setTasks(prev => ({
                ...prev,
                [newTask.status]: [...prev[newTask.status], newTask]
            }));
        });

        socket.on('task_updated', (updatedTask) => {
            setTasks(prev => {
                const newState = { ...prev };
                // Remove from old location
                STATUSES.forEach(status => {
                    newState[status] = newState[status].filter(t => t._id !== updatedTask._id);
                });
                // Add to new location
                newState[updatedTask.status].push(updatedTask);
                return newState;
            });
        });

        socket.on('task_deleted', (deletedTaskId) => {
            setTasks(prev => {
                const newState = { ...prev };
                STATUSES.forEach(status => {
                    newState[status] = newState[status].filter(t => t._id !== deletedTaskId);
                });
                return newState;
            });
        });

        return () => {
            socket.emit('leave_project', projectId);
            socket.off('task_created');
            socket.off('task_updated');
            socket.off('task_deleted');
        };
    }, [projectId, navigate]);

    const onDragEnd = async (result) => {
        const { source, destination, draggableId } = result;

        // Dropped outside the list or no movement
        if (!destination || (source.droppableId === destination.droppableId && source.index === destination.index)) {
            return;
        }

        const startColumn = source.droppableId;
        const endColumn = destination.droppableId;

        // Local state update for immediate UI feedback
        const startTasks = Array.from(tasks[startColumn]);
        const endTasks = startColumn === endColumn ? startTasks : Array.from(tasks[endColumn]);

        const [movedTask] = startTasks.splice(source.index, 1);
        movedTask.status = endColumn; // Update the status attribute
        endTasks.splice(destination.index, 0, movedTask);

        setTasks(prev => ({
            ...prev,
            [startColumn]: startTasks,
            [endColumn]: endTasks,
        }));

        // Persist to backend. The backend route will emit `task_updated` to other connected clients.
        try {
            await api.put(`/tasks/${draggableId}`, {
                status: endColumn,
                order: destination.index // For future specific ordering
            });
        } catch (error) {
            toast.error('Failed to save task move. Refreshing board...');
            // Revert state logic could go here, or simple refresh
            window.location.reload();
        }
    };

    const handleTaskSave = (savedTask, action) => {
        // Local state updates are handled securely via socket listeners we setup in useEffect!
        // But since the current client made the change, we can forcefully update local state if sockets lag.
        if (action === 'create') {
            setTasks(prev => ({
                ...prev,
                [savedTask.status]: [...prev[savedTask.status], savedTask]
            }));
        } else {
            setTasks(prev => {
                const newState = { ...prev };
                STATUSES.forEach(status => {
                    newState[status] = newState[status].filter(t => t._id !== savedTask._id);
                });
                newState[savedTask.status].push(savedTask);
                return newState;
            });
        }
    };

    const openNewTaskModal = () => {
        setSelectedTask(null);
        setIsModalOpen(true);
    };

    if (loading) return <Spinner />;

    return (
        <div className="flex flex-col h-full">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                        <Kanban className="w-6 h-6 mr-2 text-primary" />
                        {project?.name} - Board
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">Drag and drop tasks to update progress. Changes sync in real-time.</p>
                </div>

                <button
                    onClick={openNewTaskModal}
                    className="flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                >
                    <Plus className="w-5 h-5 mr-1" />
                    Add Task
                </button>
            </div>

            {/* Kanban Board Scrollable Area */}
            <div className="flex-1 overflow-x-auto overflow-y-hidden pb-4">
                <DragDropContext onDragEnd={onDragEnd}>
                    <div className="flex space-x-6 h-full items-start">
                        {STATUSES.map((status) => (
                            <Column
                                key={status}
                                id={status}
                                title={status}
                                tasks={tasks[status] || []}
                                onTaskClick={(task) => { setSelectedTask(task); setIsModalOpen(true); }}
                            />
                        ))}
                    </div>
                </DragDropContext>
            </div>

            <TaskModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                projectId={projectId}
                existingTask={selectedTask}
                onSave={handleTaskSave}
            />
        </div>
    );
};

export default KanbanBoard;