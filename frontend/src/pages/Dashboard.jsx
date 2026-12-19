import { LayoutDashboard, BarChart3, Bell, Settings } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import useTabParam from '../hooks/useTabParam';
import { can } from '../services/roles';
import { ROLES } from '../services/constants';
import Tabs from '../components/common/Tabs';
import ErrorPage from '../components/common/ErrorPage';
import AdminDashboard from '../components/dashboard/AdminDashboard';
import InstructorDashboard from '../components/dashboard/InstructorDashboard';
import StudentDashboard from '../components/dashboard/StudentDashboard';
import ReportsPanel from '../components/dashboard/ReportsPanel';
import NotificationsPanel from '../components/dashboard/NotificationsPanel';
import SettingsPanel from '../components/dashboard/SettingsPanel';

export default function Dashboard() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useTabParam('overview');

    const tabs = [
        { key: 'overview', label: 'Overview', icon: LayoutDashboard },
        ...(can(user?.role, 'view_reports')
            ? [{ key: 'reports', label: 'Reports', icon: BarChart3 }]
            : []),
        { key: 'notifications', label: 'Notifications', icon: Bell },
        ...(can(user?.role, 'manage_settings')
            ? [{ key: 'settings', label: 'Settings', icon: Settings }]
            : []),
    ];

    const isAllowed = tabs.some((t) => t.key === activeTab);

    return (
        <div className="space-y-6">
            <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

            {!isAllowed ? (
                <ErrorPage code={403} />
            ) : activeTab === 'reports' ? (
                <ReportsPanel />
            ) : activeTab === 'notifications' ? (
                <NotificationsPanel />
            ) : activeTab === 'settings' ? (
                <SettingsPanel />
            ) : user?.role === ROLES.ADMIN ? (
                <AdminDashboard />
            ) : user?.role === ROLES.INSTRUCTOR ? (
                <InstructorDashboard />
            ) : (
                <StudentDashboard />
            )}
        </div>
    );
}
