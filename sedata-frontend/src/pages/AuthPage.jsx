import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AuthPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("student");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const endpoint = isRegister
      ? "http://localhost:8081/api/auth/register"
      : "http://localhost:8081/api/auth/login";

    const payload = isRegister
      ? { username, email, password, role }
      : { email, password };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errMsg = await response.text();
        throw new Error(errMsg || "Authentication failed");
      }

      const data = await response.json();
      localStorage.setItem("user", JSON.stringify(data));

      if (data.role === "teacher") {
        navigate("/teacher-dashboard");
      } else {
        navigate("/student-dashboard");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-slate-950 text-slate-50">
      {/* Left Branding & AI Data Protection Showcase */}
      <div className="relative hidden flex-1 flex-col justify-center overflow-hidden border-r border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-cyan-950/30 p-12 lg:flex">
        <div className="pointer-events-none absolute -top-28 -left-28 h-96 w-96 rounded-full bg-sky-500/15 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-lg">
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/10">
              <svg
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="M9 12l2 2 4-4" stroke="#34d399" />
              </svg>
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-white">
              se<span className="text-sky-400">Data</span>
            </span>
          </div>

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-bold tracking-wider text-emerald-400">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            AI DATA PRIVACY & ACCESS SHIELD
          </div>

          <h1 className="mb-4 text-4xl font-extrabold leading-tight text-white">
            Protect Your Academic & AI Data with Zero-Trust Access.
          </h1>
          <p className="mb-8 text-sm leading-relaxed text-slate-400">
            seData safeguards sensitive student and educator datasets from unauthorized AI exposure using encrypted credential storage and strict role-based isolation.
          </p>

          <div className="space-y-3.5">
            <div className="flex items-start gap-3.5 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <span className="text-xl">🔐</span>
              <div>
                <h3 className="text-sm font-bold text-slate-200">BCrypt Credential Encryption</h3>
                <p className="text-xs leading-relaxed text-slate-400">
                  One-way cryptographic password hashing before database persistence.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <span className="text-xl">🛡️</span>
              <div>
                <h3 className="text-sm font-bold text-slate-200">Role-Based Access Control (RBAC)</h3>
                <p className="text-xs leading-relaxed text-slate-400">
                  Strict environment separation between Student and Teacher workspaces.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <span className="text-xl">🤖</span>
              <div>
                <h3 className="text-sm font-bold text-slate-200">AI Data Governance</h3>
                <p className="text-xs leading-relaxed text-slate-400">
                  Control what datasets and learning modules are exposed to AI tools.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Authentication Card */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
          <div className="mb-6">
            <h2 className="mb-1.5 text-2xl font-bold text-white">
              {isRegister ? "Create Protected Account" : "Welcome Back"}
            </h2>
            <p className="text-sm text-slate-400">
              {isRegister
                ? "Register your role to initialize your encrypted seData workspace."
                : "Sign in to access your role-verified seData portal."}
            </p>
          </div>

          {error && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Full Name / Username
                </label>
                <input
                  type="text"
                  placeholder="e.g. Mark Barino"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Institutional Email
              </label>
              <input
                type="email"
                placeholder="name@cit.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-16 pl-3.5 text-sm text-white placeholder-slate-500 transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-xs font-semibold text-sky-400 hover:text-sky-300"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {isRegister && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Select Access Role
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRole("student")}
                    className={`cursor-pointer rounded-xl border py-2.5 text-sm font-semibold transition ${
                      role === "student"
                        ? "border-sky-400 bg-sky-400/15 text-sky-400"
                        : "border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-600"
                    }`}
                  >
                    🎓 Student
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("teacher")}
                    className={`cursor-pointer rounded-xl border py-2.5 text-sm font-semibold transition ${
                      role === "teacher"
                        ? "border-sky-400 bg-sky-400/15 text-sky-400"
                        : "border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-600"
                    }`}
                  >
                    👨‍🏫 Teacher
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full cursor-pointer rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:from-sky-500 hover:to-blue-500 disabled:opacity-50"
            >
              {loading
                ? "Verifying Credentials..."
                : isRegister
                ? "Create Encrypted Account"
                : "Sign In Securely →"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-400">
            {isRegister ? "Already have an account?" : "New to seData?"}{" "}
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError("");
              }}
              className="cursor-pointer font-semibold text-sky-400 underline hover:text-sky-300"
            >
              {isRegister ? "Sign in here" : "Create an account"}
            </button>
          </div>

          <div className="mt-5 border-t border-slate-800 pt-4 text-center text-xs text-slate-500">
            🔒 Protected by BCrypt Encryption & Role-Based Route Guards
          </div>
        </div>
      </div>
    </div>
  );
}