import { Link } from 'react-router-dom'
import { getAssignments } from '../api/assignments.js'
import { getAuditLogs } from '../api/auditLogs.js'
import { getChallenges } from '../api/challenges.js'
import { getClassrooms } from '../api/classrooms.js'
import { getSubmissions } from '../api/submissions.js'
import Card from '../components/Card.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Status from '../components/Status.jsx'
import { formatDate } from '../format.js'
import { useFetch } from '../hooks.js'
import { labelClass } from '../components/ui.js'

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

function StatCard({ label, value, to }) {
  return (
    <Card>
      <p className={labelClass}>{label}</p>
      <p className="mt-2 text-[44px] leading-none font-extralight text-[#b83f45]">
        {value}
      </p>
      {to && (
        <Link to={to} className="mt-3 inline-block text-[15px] text-[#b83f45] underline">
          View
        </Link>
      )}
    </Card>
  )
}

function TeacherDashboard() {
  const { data, loading, error } = useFetch(loadDashboard)

  if (loading || error) {
    return (
      <>
        <PageHeader title="Dashboard" />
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
      <PageHeader title="Dashboard" />

      <div className="mb-8 grid grid-cols-4 items-start gap-5">
        <StatCard label="CLASSROOMS" value={data.classrooms.length} to="/classrooms" />
        <StatCard label="UPCOMING ASSIGNMENTS" value={upcoming.length} />
        <StatCard label="SUBMISSIONS" value={data.submissions.length} />
        <StatCard label="PENDING CHALLENGES" value={pendingChallenges.length} />
      </div>

      <div className="grid grid-cols-3 items-start gap-5">
        <Card>
          <h3 className="mb-3 text-[22px] font-normal">Upcoming assignments</h3>
          <Status empty={upcoming.length === 0} emptyText="No upcoming assignments" />
          <ul className="grid gap-3">
            {upcoming.slice(0, 5).map((a) => (
              <li key={a.id}>
                <p className="text-[17px]">{a.title}</p>
                <p className="text-[15px] text-[#949494]">Due {formatDate(a.dueDate)}</p>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h3 className="mb-3 text-[22px] font-normal">Recent submissions</h3>
          <Status empty={recentSubmissions.length === 0} emptyText="No submissions yet" />
          <ul className="grid gap-3">
            {recentSubmissions.map((s) => (
              <li key={s.id}>
                <p className="text-[17px]">{assignmentTitle(s.assignment_id)}</p>
                <p className="text-[15px] text-[#949494]">
                  Student {s.student_id} · {formatDate(s.submitted_at)}
                </p>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h3 className="mb-3 text-[22px] font-normal">Recent activity</h3>
          <Status empty={recentLogs.length === 0} emptyText="No activity yet" />
          <ul className="grid gap-3">
            {recentLogs.map((log) => (
              <li key={log.id}>
                <p className="text-[17px]">
                  {log.action} · {log.entityType}
                </p>
                <p className="text-[15px] text-[#949494]">
                  User {log.userId ?? '-'} · {formatDate(log.loggedAt)}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  )
}

export default TeacherDashboard