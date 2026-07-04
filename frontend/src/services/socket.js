import { io } from 'socket.io-client';
import { SOCKET_URL } from '../utils/constants';

const socket = io(SOCKET_URL, {
    autoConnect: true,
    withCredentials: true,
});

export default socket;