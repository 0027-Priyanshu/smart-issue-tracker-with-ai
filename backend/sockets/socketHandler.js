const socketHandler = (io) => {
    io.on('connection', (socket) => {
        console.log(`User connected: ${socket.id}`);

        // Join a specific project room to listen for board updates
        socket.on('join_project', (projectId) => {
            socket.join(projectId);
            console.log(`Socket ${socket.id} joined project room: ${projectId}`);
        });

        // Leave a specific project room
        socket.on('leave_project', (projectId) => {
            socket.leave(projectId);
            console.log(`Socket ${socket.id} left project room: ${projectId}`);
        });

        // Handle task movement on Kanban board
        socket.on('task_moved', (data) => {
            // Broadcast the update to everyone else in the same project room
            socket.to(data.projectId).emit('board_updated', data);
        });

        socket.on('disconnect', () => {
            console.log(`User disconnected: ${socket.id}`);
        });
    });
};

module.exports = socketHandler;