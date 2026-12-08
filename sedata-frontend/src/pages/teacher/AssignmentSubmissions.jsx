import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getAssignments } from '../../api/assignments.js'
import { getScoreHistory, latestScoreFor } from '../../api/scoreHistory.js'
import { getSubmissions } from '../../api/submissions.js'
import { getUsers } from '../../api/users.js'
import Card from '../../components/Card.jsx'
import PageHeader from '../../components/PageHeader.jsx'
import Status from '../../components/Status.jsx'
import { linkButton } from '../../components/ui.js'
import { formatDate } from '../../format.js'
import { useFetch } from '../../hooks.js'

function loadSubmissions() {
  return Promise.all([
    getAssignments(),
    getSubmissions(),
    getUsers(),
    getScoreHistory(),
  ]).then(([assignments, submissions, users, history]) => ({
    assignments,
    submissions,
    users,
    history,
  }))
}

function AssignmentSubmissions() {
  const { id } = useParams()
  const assignmentId = Number(id)
  const { data, loading, error } = useFetch(loadSubmissions, [id])

  if (loading || error) {
    return (
      <>
        <PageHeader title="Submissions" />
        <Status loading={loading} error={error} />
      </>
    )
  }

  const assignment = data.assignments.find((a) => a.id === assignmentId)
  if (!assignment) {
    return (
      <>
        <PageHeader title="Submissions" />
        <Status error="Assignment not found" />
      </>
    )
  }

  const submissions = data.submissions.filter((s) => s.assignment_id === assignmentId)

  return (
    <>
      <PageHeader title={assignment.title}>
        <Link to={'/classrooms/' + assignment.classroomId} className={linkButton}>
          Back to classroom
        </Link>
      </PageHeader>
      <div className="mb-8 max-w-3xl">
        <p className="text-base whitespace-pre-wrap text-[#183044]">{assignment.instructions}</p>
        <p className="mt-2 text-sm text-[#546b7d]">Due {formatDate(assignment.dueDate)}</p>
      </div>

      <Status empty={submissions.length === 0} emptyText="No submissions yet" />
      <ul className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        {submissions.map((submission) => (
          <li key={submission.id}>
            <SubmissionCard
              submission={submission}
              assignment={assignment}
              student={data.users.find((u) => u.user_id === submission.student_id)}
              score={latestScoreFor(data.history, submission.id)}
            />
          </li>
        ))}
      </ul>
    </>
  )
}

function SubmissionCard({ submission, assignment, student, score }) {
  const [isOpen, setIsOpen] = useState(false)
  const late =
    assignment.dueDate &&
    submission.submitted_at &&
    new Date(submission.submitted_at) > new Date(assignment.dueDate)

  return (
    <Card>
      <h3 className="text-lg font-bold text-[#183044] break-words">
        {student ? student.username : 'Student ' + submission.student_id}
      </h3>
      <p className="text-sm text-[#546b7d]">
        Submitted {formatDate(submission.submitted_at)}
        {late && <span className="text-red-600"> · Late</span>}
      </p>
      <p className="mt-2 text-sm text-[#546b7d]">
        {score ? 'Graded: ' + score.final_score : 'Not graded yet'}
        {submission.delete_after && ' · Deleted after ' + formatDate(submission.delete_after)}
      </p>

      {isOpen && (
        <p className="mt-3 text-base break-words whitespace-pre-wrap text-[#183044]">
          {submission.content}
        </p>
      )}
      <div className="mt-3 flex gap-4">
        <button type="button" onClick={() => setIsOpen(!isOpen)} className={linkButton}>
          {isOpen ? 'Hide answer' : 'Show answer'}
        </button>
        <Link to={'/grading/' + submission.id} className={linkButton}>
          {score ? 'Regrade' : 'Grade'}
        </Link>
      </div>
    </Card>
  )
}

export default AssignmentSubmissions