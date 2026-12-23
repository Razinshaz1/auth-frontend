import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import { logoutUser } from "../services/api.js";

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  const username =
    location.state?.username || localStorage.getItem("username") || "";

  useEffect(() => {
    if (!username) {
      navigate("/login", { replace: true });
    }
  }, [username, navigate]);

  async function handleLogout() {
    setError("");
    setLoggingOut(true);

    try {
      await logoutUser();
      localStorage.removeItem("username");
      navigate("/login", { replace: true });
    } catch {
      setError("Failed to log out. Please try again.");
      setLoggingOut(false);
    }
  }

  if (!username) {
    return null;
  }

  return (
    <AuthLayout
      title="Welcome to KodNest Application"
      subtitle="You are signed in successfully"
    >
      <div className="dashboard-body">
        <div className="user-pill">
          <span className="user-dot" aria-hidden="true" />
          <span>
            Signed in as <strong>{username}</strong>
          </span>
        </div>

        {error && (
          <div className="alert-error" role="alert">
            {error}
          </div>
        )}

        <button
          type="button"
          className="btn-outline"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      </div>
    </AuthLayout>
  );
}
