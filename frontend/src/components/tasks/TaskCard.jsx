import { Draggable } from '@hello-pangea/dnd';
import { BrainCircuit, Clock, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';

const TaskCard = ({ task, index, onClick }) => {
    const priorityColors = {
        Low: 'bg-blue-100 text-blue-800',
        Medium: 'bg-yellow-100 text-yellow-800',
        High: 'bg-orange-100 text-orange-800',
        Critical: 'bg-red-100 text-red-800',
    };

    const hasAI = task.aiMetadata?.acceptanceCriteria?.length > 0 || task.aiMetadata?.generatedSubtasks?.length > 0;

    return (
        <Draggable draggableId={task._id} index={index}>
            {(provided, snapshot) => (
                <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    onClick={() => onClick(task)}
                    className={`bg-white p-4 rounded-lg shadow-sm border border-gray-200 cursor-pointer mb-3 relative group
            ${snapshot.isDragging ? 'shadow-lg ring-2 ring-primary ring-opacity-50 z-50' : 'hover:shadow-md transition-shadow'}
          `}
                    style={{ ...provided.draggableProps.style }}
                >
                    <div className="flex justify-between items-start mb-2">
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${priorityColors[task.priority] || priorityColors.Medium}`}>
              {task.priority}
            </span>
                        {hasAI && (
                            <span title="Enhanced by AI">
                <BrainCircuit className="w-4 h-4 text-primary" />
              </span>
                        )}
                    </div>

                    <h4 className="text-sm font-semibold text-gray-900 mb-2 leading-tight">
                        {task.title}
                    </h4>

                    <div className="flex items-center justify-between text-xs text-gray-500 mt-3 pt-3 border-t border-gray-50">
                        <div className="flex items-center space-x-3">
                            {task.deadline && (
                                <div className="flex items-center" title="Deadline">
                                    <Clock className="w-3.5 h-3.5 mr-1" />
                                    {format(new Date(task.deadline), 'MMM dd')}
                                </div>
                            )}
                        </div>

                        {task.assignee && (
                            <div
                                className="w-6 h-6 rounded-full bg-indigo-100 text-primary flex items-center justify-center font-bold text-[10px]"
                                title={`Assigned to ${task.assignee.name}`}
                            >
                                {task.assignee.name.charAt(0)}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </Draggable>
    );
};

export default TaskCard;