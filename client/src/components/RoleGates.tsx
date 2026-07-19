import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function HomeEntry() {
  const { user } = useAuth();
  if (!user) return null;
  if (user.role === 'management') return <Navigate to="/dashboard" replace />;
  if (user.role === 'faculty') return <Navigate to="/faculty" replace />;
  return <Navigate to="/student" replace />;
}

export function ManagementOnly({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (user?.role !== 'management') return <Navigate to="/" replace />;
  return children;
}

export function FacultyOnly({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (user?.role !== 'faculty') return <Navigate to="/" replace />;
  return children;
}

export function StudentOnly({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (user?.role !== 'student') return <Navigate to="/" replace />;
  return children;
}
