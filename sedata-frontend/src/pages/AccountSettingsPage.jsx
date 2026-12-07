import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8081";

export default function AccountSettingsPage() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    username: "",
    email: "",
    role: "student",
  });
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    async function loadUsers() {
      try {
        const res = await fetch(`${API_URL}/user/api/get`);
        if (!res.ok) {
          throw new Error(`Unable to load directory (${res.status})`);
        }
        const data = await res.json();
        if (!ignore) {
          setUsers(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to reach user service.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadUsers();

    return () => {
      ignore = true;
    };
  }, []);

  const visibleUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return users;
    return users.filter(
      (u) =>
        (u.username || "").toLowerCase().includes(query) ||
        (u.email || "").toLowerCase().includes(query) ||
        (u.role || "").toLowerCase().includes(query)
    );
  }, [users, search]);

  function startEditing(userItem) {
    setEditingId(userItem.user_id);
    setEditForm({
      username: userItem.username || "",
      email: userItem.email || "",
      role: userItem.role || "student",
    });
    setError("");
    setStatusMessage("");
  }

  function cancelEditing() {
    setEditingId(null);
    setEditForm({ username: "", email: "", role: "student" });
  }

  function handleEditChange(e) {
    const { name, value } = e.target;
    setEditForm({ ...editForm, [name]: value });
  }

  async function handleUpdateSubmit(e) {
    e.preventDefault();
    const username = editForm.username.trim();
    const email = editForm.email.trim();

    if (!username || !email) {
      setError("Name and email cannot be empty.");
      return;
    }

    setSaving(true);
    setError("");
    setStatusMessage("");

    const existing = users.find((u) => u.user_id === editingId) || {};

    try {
      const res = await fetch(`${API_URL}/user/api/put/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...existing,
          username,
          email,
          role: editForm.role,
        }),
      });

      if (!res.ok) {
        throw new Error(`Update failed (${res.status})`);
      }

      const updated = await res.json();
      setUsers(
        users.map((u) => (u.user_id === editingId ? updated : u))
      );

      if (currentUser && currentUser.user_id === editingId) {
        const nextSession = {
          ...currentUser,
          username: updated.username,
          email: updated.email,
          role: updated.role,
        };
        localStorage.setItem("user", JSON.stringify(nextSession));
        setCurrentUser(nextSession);
      }

      setStatusMessage("Account details updated successfully.");
      cancelEditing();
    } catch (err) {
      setError(err.message || "Unable to update account.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteUser(userId) {
    setError("");
    setStatusMessage("");

    try {
      const res = await fetch(`${API_URL}/user/api/delete/${userId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error(`Delete failed (${res.status})`);
      }

      setUsers(users.filter((u) => u.user_id !== userId));

      if (currentUser && currentUser.user_id === userId) {
        localStorage.removeItem("user");
        setCurrentUser(null);
      }

      if (editingId === userId) {
        cancelEditing();
      }

      setStatusMessage("Account record removed from directory.");
    } catch (err) {
      setError(err.message || "Unable to delete account.");
    }
  }

  function handleLogout() {
    localStorage.removeItem("user");
    setCurrentUser(null);
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-[#f4f7f8] text-[#183044]">
      {/* Top Navigation */}
      <header className="border-b border-[#dce5ea] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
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

          <nav className="flex flex-wrap items-center gap-3">
            <Link
              to="/login"
              className="rounded-lg border border-[#dce5ea] bg-white px-3.5 py-2 text-sm font-semibold text-[#183044] transition hover:bg-[#f4f7f8]"
            >
              Sign in page
            </Link>
            <Link
              to="/register"
              className="rounded-lg border border-[#dce5ea] bg-white px-3.5 py-2 text-sm font-semibold text-[#183044] transition hover:bg-[#f4f7f8]"
            >
              Register page
            </Link>
            {currentUser && (
              <button
                type="button"
                onClick={handleLogout}
                className="cursor-pointer rounded-lg bg-[#105f5b] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0c4946]"
              >
                Sign out
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#183044] sm:text-3xl">
            Account security &amp; user directory
          </h1>
          <p className="mt-2 text-sm text-[#546b7d]">
            Inspect active role permissions, update account profiles, and manage registered seData users.
          </p>
        </div>

        {/* Active Session Banner */}
        <section className="mb-6 flex flex-col gap-4 rounded-xl border border-[#c6e2d8] bg-[#e1f2ed] p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-block rounded-full bg-white px-3 py-0.5 text-xs font-semibold text-[#105f5b]">
              {currentUser
                ? `Active role: ${(currentUser.role || "student").toUpperCase()}`
                : "Guest session"}
            </span>
            <h2 className="mt-2 text-xl font-bold text-[#183044]">
              {currentUser
                ? `${currentUser.username} (${currentUser.email})`
                : "No active user session"}
            </h2>
            <p className="mt-1 text-sm text-[#546b7d]">
              {currentUser
                ? "Your credentials are protected with BCrypt hashing and role-based route guards."
                : "Sign in or register an account to bind an active role session."}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {currentUser ? (
              <Link
                to={
                  currentUser.role === "teacher"
                    ? "/teacher-dashboard"
                    : "/student-dashboard"
                }
                className="rounded-lg bg-[#105f5b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0c4946]"
              >
                Open role dashboard
              </Link>
            ) : (
              <Link
                to="/login"
                className="rounded-lg bg-[#105f5b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0c4946]"
              >
                Go to sign in
              </Link>
            )}
          </div>
        </section>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {statusMessage && (
          <div className="mb-5 rounded-lg border border-[#c6e2d8] bg-[#e1f2ed] px-4 py-3 text-xs font-semibold text-[#105f5b]">
            {statusMessage}
          </div>
        )}

        {/* Edit Account Form (shown when editing a user) */}
        {editingId !== null && (
          <section className="mb-6 rounded-xl border border-[#105f5b] bg-white p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#183044]">
                Edit user #{editingId}
              </h2>
              <button
                type="button"
                onClick={cancelEditing}
                className="cursor-pointer text-xs font-semibold text-[#546b7d] hover:text-[#183044]"
              >
                Cancel
              </button>
            </div>

            <form
              onSubmit={handleUpdateSubmit}
              className="grid grid-cols-1 gap-4 sm:grid-cols-4 sm:items-end"
            >
              <div>
                <label
                  htmlFor="edit-username"
                  className="mb-1.5 block text-xs font-semibold text-[#183044]"
                >
                  Full name
                </label>
                <input
                  id="edit-username"
                  name="username"
                  type="text"
                  value={editForm.username}
                  onChange={handleEditChange}
                  required
                  className="w-full rounded-lg border border-[#dce5ea] bg-white px-3.5 py-2.5 text-sm text-[#183044] focus:border-[#105f5b] focus:ring-2 focus:ring-[#105f5b]/20 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-email"
                  className="mb-1.5 block text-xs font-semibold text-[#183044]"
                >
                  Institutional email
                </label>
                <input
                  id="edit-email"
                  name="email"
                  type="email"
                  value={editForm.email}
                  onChange={handleEditChange}
                  required
                  className="w-full rounded-lg border border-[#dce5ea] bg-white px-3.5 py-2.5 text-sm text-[#183044] focus:border-[#105f5b] focus:ring-2 focus:ring-[#105f5b]/20 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-role"
                  className="mb-1.5 block text-xs font-semibold text-[#183044]"
                >
                  Role
                </label>
                <select
                  id="edit-role"
                  name="role"
                  value={editForm.role}
                  onChange={handleEditChange}
                  className="w-full rounded-lg border border-[#dce5ea] bg-white px-3.5 py-2.5 text-sm text-[#183044] focus:border-[#105f5b] focus:ring-2 focus:ring-[#105f5b]/20 focus:outline-none"
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-lg bg-[#105f5b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0c4946] disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </form>
          </section>
        )}

        {/* Registered Users Directory */}
        <section className="rounded-xl border border-[#dce5ea] bg-white p-5 sm:p-6">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#183044]">
                Registered accounts ({visibleUsers.length})
              </h2>
              <p className="text-xs text-[#546b7d]">
                Live records from your UserController endpoint (GET /user/api/get).
              </p>
            </div>

            <input
              type="text"
              placeholder="Search by name, email, or role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-[#dce5ea] bg-white px-3.5 py-2 text-sm text-[#183044] placeholder-[#8ba0b0] focus:border-[#105f5b] focus:ring-2 focus:ring-[#105f5b]/20 focus:outline-none sm:w-72"
            />
          </div>

          {loading && (
            <p className="py-6 text-center text-sm text-[#546b7d]">
              Loading registered accounts...
            </p>
          )}

          {!loading && visibleUsers.length === 0 && (
            <div className="rounded-lg border border-dashed border-[#dce5ea] px-4 py-8 text-center">
              <p className="text-sm text-[#546b7d]">
                No matching user accounts found.
              </p>
            </div>
          )}

          {!loading && visibleUsers.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#dce5ea] text-xs font-semibold text-[#546b7d]">
                    <th className="py-3 pr-4">ID</th>
                    <th className="py-3 pr-4">Name</th>
                    <th className="py-3 pr-4">Email</th>
                    <th className="py-3 pr-4">Role</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#dce5ea]">
                  {visibleUsers.map((u) => (
                    <tr key={u.user_id} className="hover:bg-[#f4f7f8]/70">
                      <td className="py-3.5 pr-4 font-medium text-[#546b7d]">
                        #{u.user_id}
                      </td>
                      <td className="py-3.5 pr-4 font-semibold text-[#183044]">
                        {u.username}
                      </td>
                      <td className="py-3.5 pr-4 text-[#546b7d]">{u.email}</td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            u.role === "teacher"
                              ? "border border-[#c6e2d8] bg-[#e1f2ed] text-[#105f5b]"
                              : "border border-[#dce5ea] bg-[#f4f7f8] text-[#183044]"
                          }`}
                        >
                          {u.role || "student"}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEditing(u)}
                            className="cursor-pointer rounded-lg border border-[#dce5ea] bg-white px-3 py-1.5 text-xs font-semibold text-[#183044] transition hover:bg-[#f4f7f8]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.user_id)}
                            className="cursor-pointer rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}