import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import InputField from "../components/InputField.jsx";
import { loginUser } from "../services/api.js";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) {
      setError("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const username = form.username.trim();
    if (!username || !form.password) {
      setError("Please enter both username and password.");
      return;
    }

    setSubmitting(true);

    try {
      const result = await loginUser({
        username,
        password: form.password,
      });

      if (result.status === 200) {
        if (result.data?.token) {
          sessionStorage.setItem("kodflix_token", result.data.token);
        }
        const loggedInUsername =
          result.data?.user?.username || result.data?.username || username;
        localStorage.setItem("username", loggedInUsername);
        navigate("/dashboard", {
          replace: true,
          state: { username: loggedInUsername },
        });
        return;
      }

      setError(result.data?.message || "Invalid credentials");
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your account"
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link to="/" className="text-link">
            Sign Up
          </Link>
        </>
      }
    >
      <form className="form" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="alert-error" role="alert">
            {error}
          </div>
        )}

        <InputField
          id="username"
          label="Username"
          value={form.username}
          onChange={handleChange}
          placeholder="johndoe"
          autoComplete="username"
        />

        <InputField
          id="password"
          label="Password"
          type="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Enter your password"
          autoComplete="current-password"
        />

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? "Signing in..." : "Login"}
        </button>
      </form>
    </AuthLayout>
  );
}
