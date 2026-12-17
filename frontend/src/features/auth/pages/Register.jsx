import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import logo from "../../../assets/patel-logo.png";
import { useAuth } from "../hooks/useAuth.js";

export default function Register() {
  const { user, loading, handleRegister } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (user) {
    return <Navigate to="/" replace />;
  }

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("Please enter username and password.");
      return;
    }

    try {
      await handleRegister({ username: username.trim(), password });
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Unable to register.");
    }
  };

  return (
    <div className="auth-page">
      <header className="auth-header">
        <img src={logo} alt="Patel Hospital" className="auth-logo" />
      </header>

      <main className="auth-main">
        <section className="auth-card">
          <div className="auth-accent" />
          <h1 className="auth-title">Register</h1>
          <p className="auth-subtitle">Create your Patel Hospital account</p>

          <form onSubmit={onSubmit} className="auth-form">
            <label className="auth-field">
              <span>Username</span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a username"
                autoComplete="username"
                disabled={loading}
              />
            </label>

            <label className="auth-field">
              <span>Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                autoComplete="new-password"
                disabled={loading}
              />
            </label>

            {error && <p className="auth-error">{error}</p>}

            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? "Creating account..." : "Register"}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </section>
      </main>
    </div>
  );
}
