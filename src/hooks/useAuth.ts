import { useState, useEffect, useCallback } from 'react';
import { getCurrentSession } from '../services/authService';
import { JwtPayload } from '../services/jwt';

export function useAuth() {
  const [user, setUser] = useState<JwtPayload | null>(null);
  const [initializing, setInitializing] = useState(true);

  const refresh = useCallback(async () => {
    const session = await getCurrentSession();
    setUser(session);
  }, []);

  useEffect(() => {
    (async () => {
      await refresh();
      setInitializing(false);
    })();
  }, [refresh]);

  return { user, initializing, refresh };
}
