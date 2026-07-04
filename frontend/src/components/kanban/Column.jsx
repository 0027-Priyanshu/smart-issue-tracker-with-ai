import { Droppable } from '@hello-pangea/dnd';
import TaskCard from '../tasks/TaskCard';

const Column = ({ title, tasks, id, onTaskClick }) => {
    return (
        <div className="flex flex-col bg-gray-100 rounded-xl min-w-[300px] w-[300px] max-h-full">
            <div className="p-3 border-b border-gray-200 flex justify-between items-center">
                <h3 className="font-semibold text-gray-700">{title}</h3>
                <span className="bg-gray-200 text-gray-600 text-xs font-bold px-2 py-1 rounded-full">
          {tasks.length}
        </span>
            </div>

            <Droppable droppableId={id}>
                {(provided, snapshot) => (
                    <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex-1 p-3 overflow-y-auto ${snapshot.isDraggingOver ? 'bg-indigo-50/50' : ''}`}
                        style={{ minHeight: '150px' }}
                    >
                        {tasks.map((task, index) => (
                            <TaskCard
                                key={task._id}
                                task={task}
                                index={index}
                                onClick={onTaskClick}
                            />
                        ))}
                        {provided.placeholder}
                    </div>
                )}
            </Droppable>
        </div>
    );
};

export default Column;