import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { deleteAssignment, getAssignments } from '../../api/assignments.js'
import { logAction } from '../../api/auditLog.js'
import { getClassrooms } from '../../api/classroom.js'
import { getEnrollments } from '../../services/enrollmentService.js'
import { getUsers } from '../../api/users.js'
import Card from '../../components/Card.jsx'
import PageHeader from '../../components/PageHeader.jsx'
import Status from '../../components/Status.jsx'
import { linkButton, primaryButton } from '../../components/ui.js'
import { formatDate } from '../../format.js'
import { useCurrentUser, useFetch } from '../../hooks.js'
import ClassCode from '../../components/teacher/ClassCode.jsx'

function loadDetails() {
  return Promise.all([
    getClassrooms(),
    getEnrollments(),
    getUsers(),
    getAssignments(),
  ]).then(([classrooms, enrollments, users, assignments]) => ({
    classrooms,
    enrollments,
    users,
    assignments,
  }))
}

function ClassroomDetails() {
  const { id } = useParams()
  const classroomId = Number(id)
  const { currentUser } = useCurrentUser()
  const { data, loading, error, reload } = useFetch(loadDetails)
  const [actionError, setActionError] = useState('')

  async function handleDelete(assignment) {
    if (!window.confirm('Delete "' + assignment.title + '"?')) return
    try {
      await deleteAssignment(assignment.id)
      logAction(currentUser?.user_id, 'DELETE_ASSIGNMENT ' + assignment.id, 'Assignment')
      setActionError('')
      reload()
    } catch (err) {
      setActionError(err.message)
    }
  }

  if (loading || error) {
    return (
      <>
        <PageHeader title="Classroom" />
        <Status loading={loading} error={error} />
      </>
    )
  }

  const classroom = data.classrooms.find((c) => c.id === classroomId)
  if (!classroom) {
    return (
      <>
        <PageHeader title="Classroom" />
        <Status error="Classroom not found" />
      </>
    )
  }

  const enrollments = data.enrollments.filter((e) => e.classroom_id === classroomId)
  const assignments = data.assignments.filter((a) => a.classroomId === classroomId)
  const student = (studentId) => data.users.find((u) => u.user_id === studentId)

  return (
    <>
      <PageHeader title={classroom.name}>
        <Link to="/classrooms" className={linkButton}>
          Back to classrooms
        </Link>
      </PageHeader>
      <section className="mb-8 rounded-xl border border-[#c6e2d8] bg-[#e1f2ed] p-5 sm:p-6">
        <p className="mb-3 text-sm text-[#546b7d]">
          Give this class code to your students. They enter it on their Classrooms
          page to join.
        </p>
        <ClassCode code={classroom.classCode} />
      </section>

      {actionError && <p className="mb-4 text-sm text-red-600">{actionError}</p>}

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="mb-3 text-lg font-bold text-[#183044]">Students</h3>
          <Status empty={enrollments.length === 0} emptyText="No students enrolled" />
          <ul className="grid gap-3">
            {enrollments.map((enrollment) => {
              const user = student(enrollment.student_id)
              return (
                <li key={enrollment.id}>
                  <p className="text-base">
                    {user ? user.username : 'Student ' + enrollment.student_id}
                  </p>
                  <p className="text-sm text-[#546b7d]">
                    {user?.email} · Joined {formatDate(enrollment.joined_at)} ·{' '}
                    {enrollment.consent_given ? 'Consent given' : 'No consent yet'}
                  </p>
                </li>
              )
            })}
          </ul>
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#183044]">Assignments</h3>
            <Link to={'/classrooms/' + classroomId + '/assignments/new'}>
              <span className={primaryButton + ' inline-flex items-center'}>New assignment</span>
            </Link>
          </div>
          <Status empty={assignments.length === 0} emptyText="No assignments yet" />
          <ul className="grid gap-4">
            {assignments.map((assignment) => (
              <li key={assignment.id}>
                <p className="text-base">{assignment.title}</p>
                <p className="text-sm text-[#546b7d]">Due {formatDate(assignment.dueDate)}</p>
                <div className="mt-1 flex gap-4">
                  <Link to={'/assignments/' + assignment.id + '/submissions'} className={linkButton}>
                    Submissions
                  </Link>
                  <Link to={'/assignments/' + assignment.id + '/edit'} className={linkButton}>
                    Edit
                  </Link>
                  <button type="button" onClick={() => handleDelete(assignment)} className={linkButton}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  )
}

export default ClassroomDetails