import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Egg } from "lucide-react";

export function ProtectedRoute({ children, role }: { children: ReactNode; role: "vendor" | "owner" }) {
  const { session, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500 flex items-center justify-center animate-pulse">
            <Egg className="w-6 h-6 text-white" />
          </div>
          <p className="text-sm text-slate-500">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500 flex items-center justify-center animate-pulse">
            <Egg className="w-6 h-6 text-white" />
          </div>
          <p className="text-sm text-slate-500">Loading your account...</p>
        </div>
      </div>
    );
  }

  if (profile.role !== role) {
    return <Navigate to={profile.role === "owner" ? "/owner" : "/vendor"} replace />;
  }

  return <>{children}</>;
}
