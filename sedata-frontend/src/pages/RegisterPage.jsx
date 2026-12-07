import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8081";

export default function RegisterPage() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "student",
    teacherAcknowledged: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const nameRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  }

  function handleRoleSelect(selectedRole) {
    setForm({
      ...form,
      role: selectedRole,
      teacherAcknowledged: selectedRole === "teacher" ? form.teacherAcknowledged : false,
    });
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const username = form.username.trim();
    const email = form.email.trim();
    const password = form.password;

    if (!username || !email || !password) {
      setError("Please fill in your full name, email, and password.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.role === "teacher" && !form.teacherAcknowledged) {
      setError("Please acknowledge the student data confidentiality duty before registering as a teacher.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          email,
          password,
          role: form.role,
        }),
      });

      if (!res.ok) {
        const errMsg = await res.text();
        throw new Error(errMsg || `Registration failed (${res.status})`);
      }

      const data = await res.json();
      localStorage.setItem("user", JSON.stringify(data));

      if (data.role === "teacher") {
        navigate("/teacher-dashboard");
      } else {
        navigate("/student-dashboard");
      }
    } catch (err) {
      setError(err.message || "Unable to complete registration.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f7f8] text-[#183044]">
      {/* Top Header */}
      <header className="border-b border-[#dce5ea] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/login" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#105f5b] text-white">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight text-[#183044]">
              se<span className="text-[#105f5b]">Data</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/account-settings"
              className="text-sm font-medium text-[#546b7d] transition hover:text-[#183044]"
            >
              Account settings
            </Link>
            <Link
              to="/login"
              className="rounded-lg border border-[#dce5ea] bg-white px-4 py-2 text-sm font-semibold text-[#183044] transition hover:bg-[#f4f7f8]"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-start lg:py-12">
        {/* Left Role & Privacy Guide */}
        <section className="space-y-6 lg:col-span-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#c6e2d8] bg-[#e1f2ed] px-3.5 py-1.5 text-xs font-semibold text-[#105f5b]">
            <span className="h-2 w-2 rounded-full bg-[#105f5b]" />
            RA 10173 Aligned Account Setup
          </div>

          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#183044]">
              Create your seData account
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#546b7d]">
              Choose your academic role to initialize your encrypted workspace. Your credentials are hashed via BCrypt before storage.
            </p>
          </div>

          <div className="space-y-3">
            <article className="rounded-xl border border-[#dce5ea] bg-white p-4">
              <h2 className="text-sm font-bold text-[#183044]">
                Student Workspace
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#546b7d]">
                Join classrooms via class codes, review explicit data consent notices before submitting, track rubric scores, and request early content deletion.
              </p>
            </article>

            <article className="rounded-xl border border-[#dce5ea] bg-white p-4">
              <h2 className="text-sm font-bold text-[#183044]">
                Teacher Workspace
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#546b7d]">
                Create classrooms and rubric-backed assignments, review student submissions with full confidentiality, and use anonymized AI draft scoring.
              </p>
            </article>

            <article className="rounded-xl border border-[#c6e2d8] bg-[#e1f2ed] p-4">
              <h2 className="text-sm font-bold text-[#183044]">
                30-Day Content Retention
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#546b7d]">
                Submitted essay files auto-delete after the retention window while preserving your verified grade history.
              </p>
            </article>
          </div>
        </section>

        {/* Right Registration Card */}
        <section className="lg:col-span-7 lg:pl-4">
          <div className="mx-auto max-w-lg rounded-xl border border-[#dce5ea] bg-white p-6 shadow-xs sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#183044]">
                Register new account
              </h2>
              <p className="mt-1.5 text-sm text-[#546b7d]">
                Complete your profile details and select your access role below.
              </p>
            </div>

            {error && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#183044]">
                  Select account role
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleRoleSelect("student")}
                    className={`cursor-pointer rounded-xl border p-3.5 text-left transition ${
                      form.role === "student"
                        ? "border-[#105f5b] bg-[#e1f2ed]"
                        : "border-[#dce5ea] bg-white hover:bg-[#f4f7f8]"
                    }`}
                  >
                    <span className="block text-sm font-bold text-[#183044]">
                      Student
                    </span>
                    <span className="mt-0.5 block text-xs text-[#546b7d]">
                      Join classes &amp; submit work
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRoleSelect("teacher")}
                    className={`cursor-pointer rounded-xl border p-3.5 text-left transition ${
                      form.role === "teacher"
                        ? "border-[#105f5b] bg-[#e1f2ed]"
                        : "border-[#dce5ea] bg-white hover:bg-[#f4f7f8]"
                    }`}
                  >
                    <span className="block text-sm font-bold text-[#183044]">
                      Teacher
                    </span>
                    <span className="mt-0.5 block text-xs text-[#546b7d]">
                      Manage classes &amp; rubrics
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-username"
                  className="mb-1.5 block text-xs font-semibold text-[#183044]"
                >
                  Full name
                </label>
                <input
                  ref={nameRef}
                  id="reg-username"
                  name="username"
                  type="text"
                  placeholder="e.g. Mark Joseph Barino"
                  value={form.username}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-[#dce5ea] bg-white px-3.5 py-2.5 text-sm text-[#183044] placeholder-[#8ba0b0] transition focus:border-[#105f5b] focus:ring-2 focus:ring-[#105f5b]/20 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="mb-1.5 block text-xs font-semibold text-[#183044]"
                >
                  Institutional email
                </label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  placeholder="name@cit.edu"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-[#dce5ea] bg-white px-3.5 py-2.5 text-sm text-[#183044] placeholder-[#8ba0b0] transition focus:border-[#105f5b] focus:ring-2 focus:ring-[#105f5b]/20 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-password"
                    className="mb-1.5 block text-xs font-semibold text-[#183044]"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Min. 6 characters"
                      value={form.password}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border border-[#dce5ea] bg-white py-2.5 pr-14 pl-3.5 text-sm text-[#183044] placeholder-[#8ba0b0] transition focus:border-[#105f5b] focus:ring-2 focus:ring-[#105f5b]/20 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-xs font-semibold text-[#105f5b] hover:text-[#0c4946]"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-confirm"
                    className="mb-1.5 block text-xs font-semibold text-[#183044]"
                  >
                    Confirm password
                  </label>
                  <input
                    id="reg-confirm"
                    name="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    placeholder="Re-enter password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-[#dce5ea] bg-white px-3.5 py-2.5 text-sm text-[#183044] placeholder-[#8ba0b0] transition focus:border-[#105f5b] focus:ring-2 focus:ring-[#105f5b]/20 focus:outline-none"
                  />
                </div>
              </div>

              {form.role === "teacher" && (
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#c6e2d8] bg-[#e1f2ed] p-3.5 text-xs text-[#183044]">
                  <input
                    type="checkbox"
                    name="teacherAcknowledged"
                    checked={form.teacherAcknowledged}
                    onChange={handleChange}
                    className="mt-0.5 h-4 w-4 cursor-pointer accent-[#105f5b]"
                  />
                  <span className="leading-relaxed">
                    <strong>Confidentiality Duty:</strong> I acknowledge that student identities visible during grading are strictly confidential under RA 10173 and will not be disclosed to unauthorized parties.
                  </span>
                </label>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full cursor-pointer rounded-lg bg-[#105f5b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0c4946] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating account..." : "Create account"}
              </button>
            </form>

            <div className="mt-6 border-t border-[#dce5ea] pt-5 text-center text-sm text-[#546b7d]">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-[#105f5b] underline hover:text-[#0c4946]"
              >
                Sign in here
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}