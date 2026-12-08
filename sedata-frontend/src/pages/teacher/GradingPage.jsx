import { useState } from 'react'
import { getAssignments } from '../../api/assignments.js'
import { getClassrooms } from '../../api/classroom.js'
import { getScoreHistory } from '../../api/scoreHistory.js'
import { getSubmissions } from '../../api/submissions.js'
import { getUsers } from '../../api/users.js'
import PageHeader from '../../components/PageHeader.jsx'
import Status from '../../components/Status.jsx'
import { inputClass } from '../../components/ui.js'
import { formatDate } from '../../format.js'
import { useFetch } from '../../hooks.js'

function loadRecords() {
  return Promise.all([
    getScoreHistory(),
    getSubmissions(),
    getUsers(),
    getAssignments(),
    getClassrooms(),
  ]).then(([history, submissions, users, assignments, classrooms]) => ({
    history,
    submissions,
    users,
    assignments,
    classrooms,
  }))
}

function GradeRecords() {
  const { data, loading, error } = useFetch(loadRecords)
  const [classroomId, setClassroomId] = useState('')
  const [assignmentId, setAssignmentId] = useState('')

  if (loading || error) {
    return (
      <>
        <PageHeader title="Grade records" />
        <Status loading={loading} error={error} />
      </>
    )
  }

  // Each score record -> its submission -> student, assignment, classroom.
  const rows = data.history
    .map((score) => {
      const submission = data.submissions.find((s) => s.id === score.submission_id)
      const assignment = data.assignments.find((a) => a.id === submission?.assignment_id)
      return {
        score,
        student: data.users.find((u) => u.user_id === submission?.student_id),
        assignment,
        classroom: data.classrooms.find((c) => c.id === assignment?.classroomId),
      }
    })
    .filter((row) => !classroomId || String(row.classroom?.id) === classroomId)
    .filter((row) => !assignmentId || String(row.assignment?.id) === assignmentId)
    .sort((a, b) => new Date(b.score.finalized_at) - new Date(a.score.finalized_at))

  const assignmentChoices = data.assignments.filter(
    (a) => !classroomId || String(a.classroomId) === classroomId
  )

  return (
    <>
      <PageHeader title="Grade records" />

      <div className="mb-6 flex max-w-2xl gap-3">
        <select
          value={classroomId}
          onChange={(e) => {
            setClassroomId(e.target.value)
            setAssignmentId('')
          }}
          className={inputClass + ' bg-white'}
        >
          <option value="">All classrooms</option>
          {data.classrooms.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={assignmentId}
          onChange={(e) => setAssignmentId(e.target.value)}
          className={inputClass + ' bg-white'}
        >
          <option value="">All assignments</option>
          {assignmentChoices.map((a) => (
            <option key={a.id} value={a.id}>
              {a.title}
            </option>
          ))}
        </select>
      </div>

      <Status empty={rows.length === 0} emptyText="No grade records found" />
      {rows.length > 0 && (
        <table className="w-full max-w-5xl bg-white text-left text-base border border-[#dce5ea]">
          <thead>
            <tr className="border-b border-[#dce5ea] text-sm text-[#546b7d]">
              <th className="px-4 py-3 font-normal">Student</th>
              <th className="px-4 py-3 font-normal">Classroom</th>
              <th className="px-4 py-3 font-normal">Assignment</th>
              <th className="px-4 py-3 font-normal">Score</th>
              <th className="px-4 py-3 font-normal">Scored by</th>
              <th className="px-4 py-3 font-normal">Finalized</th>
              <th className="px-4 py-3 font-normal">Revision</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ score, student, assignment, classroom }) => (
              <tr key={score.id} className="border-b border-[#eef2f6]">
                <td className="px-4 py-3">{student ? student.username : '-'}</td>
                <td className="px-4 py-3">{classroom ? classroom.name : '-'}</td>
                <td className="px-4 py-3">{assignment ? assignment.title : '-'}</td>
                <td className="px-4 py-3">{score.final_score}</td>
                <td className="px-4 py-3">{score.scored_by}</td>
                <td className="px-4 py-3 text-sm text-[#546b7d]">{formatDate(score.finalized_at)}</td>
                <td className="px-4 py-3 text-sm text-[#546b7d]">
                  {score.challenge_id ? 'Challenge ' + score.challenge_id : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}

export default GradeRecords