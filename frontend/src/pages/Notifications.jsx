import { useState, useEffect } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import api from '../services/api';
import Spinner from '../components/common/Spinner';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/notifications');
            setNotifications(res.data);
        } catch (error) {
            toast.error('Failed to load notifications');
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
        } catch (error) {
            toast.error('Could not update notification');
        }
    };

    const markAllAsRead = async () => {
        try {
            await api.put('/notifications/read-all');
            setNotifications(notifications.map(n => ({ ...n, read: true })));
            toast.success('All caught up!');
        } catch (error) {
            toast.error('Error updating notifications');
        }
    };

    if (loading) return <Spinner />;

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                        <Bell className="w-6 h-6 mr-2 text-primary" />
                        Notifications
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        You have <span className="font-bold text-primary">{unreadCount}</span> unread messages
                    </p>
                </div>
                {unreadCount > 0 && (
                    <button
                        onClick={markAllAsRead}
                        className="flex items-center text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors"
                    >
                        <CheckCheck className="w-4 h-4 mr-2" />
                        Mark all read
                    </button>
                )}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 divide-y divide-gray-100 overflow-hidden">
                {notifications.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                        No notifications to display.
                    </div>
                ) : (
                    notifications.map(notif => (
                        <div key={notif._id} className={`p-4 sm:p-6 flex items-start transition-colors ${notif.read ? 'bg-white opacity-70' : 'bg-indigo-50/30'}`}>
                            <div className={`w-2 h-2 mt-2 rounded-full flex-shrink-0 mr-4 ${notif.read ? 'bg-transparent' : 'bg-primary'}`}></div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start">
                                    <p className={`text-sm ${notif.read ? 'text-gray-600' : 'text-gray-900 font-medium'}`}>
                                        {notif.message}
                                    </p>
                                    <span className="text-xs text-gray-400 whitespace-nowrap ml-4">
                    {format(new Date(notif.createdAt), 'MMM dd, h:mm a')}
                  </span>
                                </div>
                            </div>
                            {!notif.read && (
                                <button
                                    onClick={() => markAsRead(notif._id)}
                                    className="ml-4 text-gray-400 hover:text-primary transition-colors p-1"
                                    title="Mark as read"
                                >
                                    <Check className="w-5 h-5" />
                                </button>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Notifications;