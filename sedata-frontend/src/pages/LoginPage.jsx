import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthHeader from "../components/auth/AuthHeader";
import AuthField from "../components/auth/AuthField";
import { post } from "../api/client.js";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const emailRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const email = form.email.trim();
    const password = form.password;

    if (!email || !password) {
      setError("Please enter both your institutional email and password.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const data = await post("/api/auth/login", { email, password });
      localStorage.setItem("user", JSON.stringify(data));

      if (data.role === "teacher") {
        navigate("/TeacherDashboard");
      } else {
        navigate("/student-dashboard");
      }
    } catch (err) {
      setError(err.message || "Unable to connect to authentication server.");
      emailRef.current?.focus();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f7f8] text-[#183044]">
      {/* Header sa babaw kana create account */}
      <AuthHeader actionTo="/register" actionLabel="Create account" />

      {/* Main Content silbe sud sa tanan naa siyay left og right  */}
      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-14">


        {/* Left Privacy Overview */}
        <section className="space-y-6 lg:col-span-6">

          <div className="inline-flex items-center gap-2 rounded-full border border-[#c6e2d8] bg-[#e1f2ed] px-3.5 py-1.5 text-xs font-semibold text-[#105f5b]">
            <span className="h-2 w-2 rounded-full bg-[#105f5b]" />
            Privacy-Preserving Assessment Platform
          </div>

          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#183044] sm:text-4xl">
              Sign in to your protected seData workspace
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#546b7d]">
              Access your classrooms, consent-gated submissions, and rubric evaluations with server-verified student and teacher access.
            </p>
          </div>

          <div className="space-y-3">
            <article className="rounded-xl border border-[#dce5ea] bg-white p-4">
              <h2 className="text-sm font-bold text-[#183044]">
                BCrypt Credential Protection
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#546b7d]">
                Passwords are salted and hashed with BCrypt before database storage—plain-text credentials are never saved or exposed.
              </p>
            </article>

            <article className="rounded-xl border border-[#dce5ea] bg-white p-4">
              <h2 className="text-sm font-bold text-[#183044]">
                Pre-AI Identity Anonymization
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#546b7d]">
                Student names and identifiers are stripped before any submission is processed for AI draft evaluation.
              </p>
            </article>

            <article className="rounded-xl border border-[#c6e2d8] bg-[#e1f2ed] p-4">
              <h2 className="text-sm font-bold text-[#183044]">
                Role-Based Workspace Routing
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#546b7d]">
                Students and teachers are automatically routed to their verified dashboards with protected session guards.
              </p>
            </article>
            
          </div>
        </section>

        {/* Right Sign-In Card */}
        <section className="lg:col-span-6 lg:pl-6">
          <div className="mx-auto max-w-md rounded-xl border border-[#dce5ea] bg-white p-6 shadow-xs sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#183044]">
                Welcome back
              </h2>
              <p className="mt-1.5 text-sm text-[#546b7d]">
                Enter your institutional email and password to continue.
              </p>
            </div>

            {error && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <AuthField
                inputRef={emailRef}
                id="login-email"
                name="email"
                label="Institutional email"
                type="email"
                placeholder="name@cit.edu"
                value={form.email}
                onChange={handleChange}
              />

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-semibold text-[#183044]"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-[#dce5ea] bg-white py-2.5 pr-16 pl-3.5 text-sm text-[#183044] placeholder-[#8ba0b0] transition focus:border-[#105f5b] focus:ring-2 focus:ring-[#105f5b]/20 focus:outline-none"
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

              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full cursor-pointer rounded-lg bg-[#105f5b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0c4946] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <div className="mt-6 border-t border-[#dce5ea] pt-5 text-center text-sm text-[#546b7d]">
              Don&apos;t have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-[#105f5b] underline hover:text-[#0c4946]"
              >
                Create an account
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}