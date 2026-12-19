import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ROLES } from './services/constants';
import ProtectedRoute from './components/layout/ProtectedRoute';
import ProfileGate from './components/layout/ProfileGate';
import RoleRoute from './components/layout/RoleRoute';
import AppLayout from './components/layout/AppLayout';
import CompleteProfile from './components/common/CompleteProfile';
import PendingApproval from './components/layout/PendingApproval';
import SharedProgress from './components/dashboard/SharedProgress';
import ErrorPage from './components/common/ErrorPage';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import Dashboard from './pages/Dashboard';
import Learners from './pages/Learners';
import Courses from './pages/Courses';
import Instructors from './pages/Instructors';
import Lessons from './pages/Lessons';
import Vehicles from './pages/Vehicles';
import Payments from './pages/Payments';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                border: '1px solid rgba(24,24,27,0.12)',
                borderRadius: '14px',
                boxShadow: '0 12px 30px -8px rgba(24,24,27,0.15)',
                background: '#FFFFFF',
                color: '#18181B',
                fontWeight: 600,
              },
            }}
          />
          <Routes>
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/p/:token" element={<SharedProgress />} />

            <Route
              path="/complete-profile"
              element={
                <ProtectedRoute>
                  <CompleteProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pending-approval"
              element={
                <ProtectedRoute>
                  <PendingApproval />
                </ProtectedRoute>
              }
            />

            <Route
              element={
                <ProtectedRoute>
                  <ProfileGate>
                    <AppLayout />
                  </ProfileGate>
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/learners" element={<Learners />} />
              <Route path="/learners/:id" element={<Learners />} />
              <Route path="/courses" element={<Courses />} />
              <Route
                path="/instructors"
                element={
                  <RoleRoute allow={[ROLES.ADMIN, ROLES.INSTRUCTOR]}>
                    <Instructors />
                  </RoleRoute>
                }
              />
              <Route
                path="/instructors/:id"
                element={
                  <RoleRoute allow={[ROLES.ADMIN, ROLES.INSTRUCTOR]}>
                    <Instructors />
                  </RoleRoute>
                }
              />
              <Route path="/lessons" element={<Lessons />} />
              <Route
                path="/vehicles"
                element={
                  <RoleRoute allow={[ROLES.ADMIN, ROLES.INSTRUCTOR]}>
                    <Vehicles />
                  </RoleRoute>
                }
              />
              <Route
                path="/vehicles/:id"
                element={
                  <RoleRoute allow={[ROLES.ADMIN, ROLES.INSTRUCTOR]}>
                    <Vehicles />
                  </RoleRoute>
                }
              />
              <Route
                path="/payments"
                element={
                  <RoleRoute allow={[ROLES.ADMIN, ROLES.STUDENT]}>
                    <Payments />
                  </RoleRoute>
                }
              />
              <Route path="/unauthorized" element={<ErrorPage code={403} />} />
            </Route>

            <Route path="*" element={<ErrorPage code={404} />} />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
