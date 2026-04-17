import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import toast from "react-hot-toast";
import { Film, Building2, ShieldCheck } from "lucide-react";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("viewer");
  const [orgId, setOrgId] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      await register(
        name,
        email,
        password,
        role,
        orgId.trim() || "default-org",
      );
      toast.success("Account created!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-layout">
        <section className="auth-hero">
          <div>
            <div className="auth-brand">
              <div className="auth-brand__mark">
                <Film size={24} />
              </div>
              <div>
                <div className="auth-brand__name">VideoVault</div>
                <div className="auth-brand__tag">Moderation workspace</div>
              </div>
            </div>

            <div className="auth-copy__eyebrow">Register</div>
            <h1 className="auth-copy__title">Create a workspace identity in one step.</h1>
            <p className="auth-copy__body">
              Set up your account, choose how you will work in the platform, and join the right organization from the start.
            </p>
          </div>

          <div className="auth-metrics">
            <div className="auth-metric">
              <div>
                <div className="auth-metric__label">Organization</div>
                <div className="auth-metric__value">Join or create default org</div>
              </div>
              <Building2 size={18} className="tone-accent" />
            </div>
            <div className="auth-metric">
              <div>
                <div className="auth-metric__label">Access</div>
                <div className="auth-metric__value">Viewer or editor</div>
              </div>
              <ShieldCheck size={18} className="tone-success" />
            </div>
          </div>
        </section>

        <section className="auth-panel">
          <div className="auth-panel__header">
            <div className="auth-panel__title">Create your account</div>
            <div className="auth-panel__body">Add your details below to get started and choose the access level that fits how you will use the platform.</div>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="field-stack">
              <label className="field-label">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="ui-input"
                placeholder="John Doe"
              />
            </div>
            <div className="field-stack">
              <label className="field-label">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="ui-input"
                placeholder="you@example.com"
              />
            </div>
            <div className="field-stack">
              <label className="field-label">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="ui-input"
                placeholder="Min 6 characters"
              />
            </div>
            <div className="field-stack">
              <label className="field-label">
                Organisation
              </label>
              <input
                type="text"
                value={orgId}
                onChange={(e) => setOrgId(e.target.value)}
                className="ui-input"
                placeholder="e.g. demo-org"
              />
              <p className="field-help">
                Join an existing org or leave empty for default
              </p>
            </div>
            <div className="field-stack">
              <label className="field-label">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="ui-select"
              >
                <option value="viewer">Viewer</option>
                <option value="editor">Editor</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="ui-button w-full"
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <div className="auth-divider" />

          <p className="auth-footer">
            Already have an account?{" "}
            <Link
              to="/login"
              className="auth-link"
            >
              Sign in
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
};

export default Register;
