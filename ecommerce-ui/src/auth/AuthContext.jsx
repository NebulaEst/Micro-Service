import { useEffect, useState } from 'react';
import { getCurrentUser, login as loginRequest } from '../api/authApi';
import { AUTH_EXPIRED_EVENT, AUTH_TOKEN_KEY } from '../api/http';
import { AuthContext } from './authContext';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(
    () => Boolean(window.localStorage.getItem(AUTH_TOKEN_KEY))
  );
  const [initializationError, setInitializationError] = useState(null);

  useEffect(() => {
    let active = true;

    function handleExpiredToken() {
      if (active) {
        setUser(null);
      }
    }

    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpiredToken);

    if (!window.localStorage.getItem(AUTH_TOKEN_KEY)) {
      return () => {
        active = false;
        window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpiredToken);
      };
    }

    getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((error) => {
        if (active && error.status !== 401) {
          setInitializationError(error);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpiredToken);
    };
  }, []);

  async function signIn(username, password) {
    const result = await loginRequest(username, password);
    window.localStorage.setItem(AUTH_TOKEN_KEY, result.token);
    setUser(result.user);
    setInitializationError(null);
  }

  function signOut() {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, initializationError, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
