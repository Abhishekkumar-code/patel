import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setLoading, setUser } from "../auth.slice.js";
import { getme, login, logout, register } from "../service/auth.api.js";

export function useAuth() {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((state) => state.auth);

  const handleLogin = async ({ username, password }) => {
    dispatch(setLoading(true));
    try {
      const data = await login({ username, password });
      dispatch(setUser(data.user || { username }));
      return data;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleRegister = async ({ username, password }) => {
    dispatch(setLoading(true));
    try {
      const data = await register({ username, password });
      dispatch(setUser(data.user || { username: data.username || username }));
      return data;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleGetMe = useCallback(async () => {
    dispatch(setLoading(true));
    try {
      const data = await getme();
      dispatch(setUser(data.user || null));
      return data.user || null;
    } catch {
      dispatch(setUser(null));
      return null;
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const handleLogout = async () => {
    dispatch(setLoading(true));
    try {
      await logout();
    } catch {
      // Clear local user state even if logout endpoint is unavailable
    } finally {
      dispatch(setUser(null));
      dispatch(setLoading(false));
    }
  };

  return {
    user,
    loading,
    handleLogin,
    handleRegister,
    handleGetMe,
    handleLogout,
  };
}
