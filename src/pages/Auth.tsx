import { AuthCard } from "@/components/auth/AuthCard";
import { useAuth } from "@/hooks/use-auth";
import { Suspense, useEffect } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router";

export default function Auth() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      const params = new URLSearchParams(location.search);
      const redirect = params.get("redirect") || "/dashboard";
      navigate(redirect);
    }
  }, [isAuthenticated, navigate, location]);

  const handleAuthSuccess = () => {
    const params = new URLSearchParams(location.search);
    const redirect = params.get("redirect") || "/dashboard";
    navigate(redirect);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <AuthCard onAuthSuccess={handleAuthSuccess} />
      </div>
    </div>
  );
}