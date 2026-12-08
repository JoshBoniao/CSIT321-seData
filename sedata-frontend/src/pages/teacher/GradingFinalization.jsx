import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getAssignments } from '../../api/assignments.js'
import { getScoreHistory, latestScoreFor } from '../../api/scoreHistory.js'
import { getSubmissions } from '../../api/submissions.js'
import { getUsers } from '../../api/users.js'
import Card from '../../components/Card.jsx'
import PageHeader from '../../components/PageHeader.jsx'
import Status from '../../components/Status.jsx'
import { inputClass, linkButton } from '../../components/ui.js'
import { formatDate } from '../../format.js'
import { useFetch } from '../../hooks.js'

function loadQueue() {
  return Promise.all([
    getSubmissions(),
    getAssignments(),
    getUsers(),
    getScoreHistory(),
  ]).then(([submissions, assignments, users, history]) => ({
    submissions,
    assignments,
    users,
    history,
  }))
}

// The queue of everything waiting to be graded or already finalized.
// The actual scoring happens on the Grading Page.
function GradingFinalization() {
  const { data, loading, error } = useFetch(loadQueue)
  const [filter, setFilter] = useState('pending')

  if (loading || error) {
    return (
      <>
        <PageHeader title="Grading" />
        <Status loading={loading} error={error} />
      </>
    )
  }

  const rows = data.submissions
    .map((submission) => ({
      submission,
      score: latestScoreFor(data.history, submission.id),
      assignment: data.assignments.find((a) => a.id === submission.assignment_id),
      student: data.users.find((u) => u.user_id === submission.student_id),
    }))
    .filter((row) =>
      filter === 'all' ? true : filter === 'pending' ? !row.score : !!row.score
    )
    .sort((a, b) => new Date(b.submission.submitted_at) - new Date(a.submission.submitted_at))

  return (
    <>
      <PageHeader title="Grading">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className={inputClass + ' w-[200px] bg-white'}
        >
          <option value="pending">Needs grading</option>
          <option value="graded">Finalized</option>
          <option value="all">All</option>
        </select>
      </PageHeader>

      <Status empty={rows.length === 0} emptyText="Nothing to show" />
      <ul className="grid max-w-4xl gap-4">
        {rows.map(({ submission, score, assignment, student }) => (
          <li key={submission.id}>
            <Card className="flex items-center justify-between gap-6">
              <div>
                <h3 className="text-[22px] font-normal">
                  {assignment ? assignment.title : 'Assignment ' + submission.assignment_id}
                </h3>
                <p className="text-[15px] text-[#949494]">
                  {student ? student.username : 'Student ' + submission.student_id} · Submitted{' '}
                  {formatDate(submission.submitted_at)}
                </p>
                <p className="mt-1 text-[15px] text-[#4d4d4d]">
                  {score
                    ? 'Final score ' + score.final_score + ' by ' + score.scored_by + ', ' + formatDate(score.finalized_at)
                    : 'Not graded'}
                </p>
              </div>
              <Link to={'/grading/' + submission.id} className={linkButton}>
                {score ? 'Review' : 'Grade'}
              </Link>
            </Card>
          </li>
        ))}
      </ul>
    </>
  )
}

export default GradingFinalization