import { Navigate, useLocation } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import Card from './Card';
import { useAuth } from '../context/useAuth';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <div className="flex items-center gap-3 text-ink-muted" role="status">
            <RefreshCw
              className="h-5 w-5 animate-spin text-winter-blue"
              aria-hidden="true"
            />
            <span className="text-sm font-medium">Checking session...</span>
          </div>
        </Card>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
