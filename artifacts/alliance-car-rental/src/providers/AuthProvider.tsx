import { useEffect } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { useLocation } from 'wouter';

const ADMIN_PATHS = ['/dashboard', '/fleet', '/bookings', '/calendar', '/customers', '/billing', '/expenses', '/maintenance', '/reports', '/profit', '/settings', '/users', '/login'];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const setHasHydrated = useAuthStore((s) => s.setHasHydrated);
  const [location] = useLocation();

  useEffect(() => {
    const isAdminRoute = ADMIN_PATHS.some((p) => location.startsWith(p));
    if (isAdminRoute) {
      fetchMe();
    } else {
      setHasHydrated(true);
    }
  }, [fetchMe, setHasHydrated, location]);

  return <>{children}</>;
}
