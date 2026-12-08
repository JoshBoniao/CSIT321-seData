import { Link } from 'react-router-dom'
import { getAssignments } from '../../api/assignments.js'
import { getAuditLogs } from '../../api/auditLog.js'
import { getChallenges } from '../../api/challenges.js'
import { getClassrooms } from '../../api/classroom.js'
import { getSubmissions } from '../../api/submissions.js'
import PageHeader from '../../components/PageHeader.jsx'
import Status from '../../components/Status.jsx'
import { formatDate } from '../../format.js'
import { useCurrentUser, useFetch } from '../../hooks.js'

function loadDashboard() {
  return Promise.all([
    getClassrooms(),
    getAssignments(),
    getSubmissions(),
    getChallenges(),
    getAuditLogs(),
  ]).then(([classrooms, assignments, submissions, challenges, logs]) => ({
    classrooms,
    assignments,
    submissions,
    challenges,
    logs,
    loadedAt: Date.now(),
  }))
}

function MetricCard({ label, value, to }) {
  return (
    <article className="rounded-xl border border-[#dce5ea] bg-white p-5">
      <p className="text-sm text-[#546b7d]">{label}</p>
      <strong className="mt-2 block text-3xl font-bold text-[#183044]">
        {value}
      </strong>
      {to && (
        <Link
          to={to}
          className="mt-3 inline-block text-sm font-semibold text-[#105f5b] hover:underline"
        >
          View →
        </Link>
      )}
    </article>
  )
}

function ListSection({ title, empty, emptyText, children }) {
  return (
    <section className="rounded-xl border border-[#dce5ea] bg-white p-5 sm:p-6">
      <h2 className="mb-4 text-lg font-bold text-[#183044]">{title}</h2>
      <Status empty={empty} emptyText={emptyText} />
      <ul className="grid gap-3">{children}</ul>
    </section>
  )
}

function TeacherDashboard() {
  const { currentUser } = useCurrentUser()
  const { data, loading, error } = useFetch(loadDashboard)

  if (loading || error) {
    return (
      <>
        <PageHeader title="Teacher dashboard" />
        <Status loading={loading} error={error} />
      </>
    )
  }

  const upcoming = data.assignments
    .filter((a) => a.dueDate && new Date(a.dueDate).getTime() >= data.loadedAt)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
  const recentSubmissions = [...data.submissions]
    .sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at))
    .slice(0, 5)
  const pendingChallenges = data.challenges.filter((c) => c.status === 'PENDING')
  const recentLogs = [...data.logs]
    .sort((a, b) => new Date(b.loggedAt) - new Date(a.loggedAt))
    .slice(0, 5)
  const assignmentTitle = (id) =>
    data.assignments.find((a) => a.id === id)?.title || 'Assignment ' + id

  return (
    <>
      <PageHeader
        title="Teacher dashboard"
        subtitle="Manage classrooms, assignments, grading, and challenges."
      />

      {/* Welcome section */}
      <section className="mb-6 flex flex-col gap-5 rounded-xl border border-[#c6e2d8] bg-[#e1f2ed] p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#183044] sm:text-2xl">
            Welcome back, {currentUser?.username || 'Teacher'}
          </h2>
          <p className="mt-2 text-sm text-[#546b7d]">
            Your classroom activity is summarised below.
          </p>
        </div>
        <Link
          to="/classrooms"
          className="w-full rounded-lg bg-[#105f5b] px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#0c4946] sm:w-auto"
        >
          Manage classrooms
        </Link>
      </section>

      {/* Metrics */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Classrooms" value={data.classrooms.length} to="/classrooms" />
        <MetricCard label="Upcoming assignments" value={upcoming.length} />
        <MetricCard label="Submissions" value={data.submissions.length} to="/grading" />
        <MetricCard label="Pending challenges" value={pendingChallenges.length} />
      </div>

      {/* Lists */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
        <ListSection
          title="Upcoming assignments"
          empty={upcoming.length === 0}
          emptyText="No upcoming assignments"
        >
          {upcoming.slice(0, 5).map((a) => (
            <li key={a.id}>
              <p className="text-sm font-semibold text-[#183044]">{a.title}</p>
              <p className="text-sm text-[#546b7d]">Due {formatDate(a.dueDate)}</p>
            </li>
          ))}
        </ListSection>

        <ListSection
          title="Recent submissions"
          empty={recentSubmissions.length === 0}
          emptyText="No submissions yet"
        >
          {recentSubmissions.map((s) => (
            <li key={s.id}>
              <p className="text-sm font-semibold text-[#183044]">
                {assignmentTitle(s.assignment_id)}
              </p>
              <p className="text-sm text-[#546b7d]">
                Student {s.student_id} · {formatDate(s.submitted_at)}
              </p>
            </li>
          ))}
        </ListSection>

        <ListSection
          title="Recent activity"
          empty={recentLogs.length === 0}
          emptyText="No activity yet"
        >
          {recentLogs.map((log) => (
            <li key={log.id}>
              <p className="text-sm font-semibold text-[#183044]">
                {log.action} · {log.entityType}
              </p>
              <p className="text-sm text-[#546b7d]">
                User {log.userId ?? '-'} · {formatDate(log.loggedAt)}
              </p>
            </li>
          ))}
        </ListSection>
      </div>
    </>
  )
}

export default TeacherDashboard