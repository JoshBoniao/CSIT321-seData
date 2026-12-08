import { useState } from 'react'
import { Link } from 'react-router-dom'
import { logAction } from '../../api/auditLog.js'
import {
  createClassroom,
  deleteClassroom,
  getClassrooms,
  regenerateClassCode,
  updateClassroom,
} from '../../api/classroom.js'
import { getEnrollments } from '../../services/enrollmentService.js'
import ClassCode from '../../components/teacher/ClassCode.jsx'
import Card from '../../components/Card.jsx'
import PageHeader from '../../components/PageHeader.jsx'
import Status from '../../components/Status.jsx'
import { inputClass, labelClass, linkButton, primaryButton } from '../../components/ui.js'
import { formatDate } from '../../format.js'
import { useCurrentUser, useFetch } from '../../hooks.js'

function loadClassrooms() {
  return Promise.all([getClassrooms(), getEnrollments()]).then(
    ([classrooms, enrollments]) => ({ classrooms, enrollments })
  )
}


function TeacherClassroom() {
  const { currentUser } = useCurrentUser()
  const { data, loading, error, reload } = useFetch(loadClassrooms)
  const [name, setName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')

  const userId = currentUser?.user_id

  async function handleCreate(e) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    if (!Number.isInteger(userId) || userId <= 0) {
      setActionError('Please sign in again.')
      return
    }
    try {
      // classCode is left out: ClassroomService generates a unique one
      const created = await createClassroom({ name: trimmed, teacherId: userId })
      logAction(userId, 'CREATE_CLASSROOM ' + created.id, 'Classroom')
      setName('')
      setActionError('')
      setNotice(
        'Classroom created. Give the class code ' +
          created.classCode +
          ' to your students so they can join.'
      )
      reload()
    } catch (err) {
      setNotice('')
      setActionError(err.message)
    }
  }

  async function handleSave(classroom) {
    const trimmed = editName.trim()
    if (!trimmed) return
    try {
      await updateClassroom(classroom.id, { name: trimmed, classCode: classroom.classCode, teacherId: userId })
      logAction(userId, 'UPDATE_CLASSROOM ' + classroom.id, 'Classroom')
      setEditingId(null)
      setActionError('')
      setNotice('')
      reload()
    } catch (err) {
      setActionError(err.message)
    }
  }

  async function handleNewCode(classroom) {
    const ok = window.confirm(
      'Create a new class code for "' +
        classroom.name +
        '"? The old code will stop working. Students already in the class stay enrolled.'
    )
    if (!ok) return
    try {
      const updated = await regenerateClassCode(classroom.id)
      logAction(userId, 'REGENERATE_CLASS_CODE ' + classroom.id, 'Classroom')
      setActionError('')
      setNotice('New class code for ' + classroom.name + ': ' + updated.classCode)
      reload()
    } catch (err) {
      setActionError(err.message)
    }
  }
  
  async function handleDelete(classroom) {
    if (!window.confirm('Delete "' + classroom.name + '"?')) return
    try {
      await deleteClassroom(classroom.id)
      logAction(userId, 'DELETE_CLASSROOM ' + classroom.id, 'Classroom')
      setActionError('')
      reload()
    } catch (err) {
      setActionError(err.message)
    }
  }

  const classrooms = (data?.classrooms || []).filter(
    (classroom) => Number(classroom.teacherId) === userId
  )
  const studentCount = (classroomId) =>
    (data?.enrollments || []).filter(
      (e) => Number(e.classroom_id) === Number(classroomId)
    ).length

  return (
    <>
      <PageHeader
        title="Classrooms"
        subtitle="Create a classroom, then share its class code so students can join."
      />

      <form onSubmit={handleCreate} className="mb-8 grid max-w-xl gap-3">
        <p className={labelClass}>NEW CLASSROOM</p>
        <div className="flex gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Classroom name"
            className={inputClass}
          />
          <button type="submit" className={primaryButton}>
            Create
          </button>
        </div>
      </form>

      {notice && (
        <p className="mb-4 rounded-lg border border-[#c6e2d8] bg-[#e1f2ed] px-4 py-3 text-sm text-[#183044]">
          {notice}
        </p>
      )}
      {actionError && <p className="mb-4 text-lg text-[#b83f45]">{actionError}</p>}
      <Status
        loading={loading}
        error={error}
        empty={!loading && !error && classrooms.length === 0}
        emptyText="No classrooms yet"
      />

      <ul className="grid grid-cols-3 items-start gap-5">
        {classrooms.map((classroom) => (
          <li key={classroom.id}>
            <Card>
              {editingId === classroom.id ? (
                <div className="grid gap-3">
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className={inputClass}
                  />
                  <div className="flex gap-4">
                    <button type="button" onClick={() => handleSave(classroom)} className={linkButton}>
                      Save
                    </button>
                    <button type="button" onClick={() => setEditingId(null)} className={linkButton}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h3 className="text-lg font-bold break-words text-[#183044]">
                    {classroom.name}
                  </h3>
                  <p className="mt-3 mb-2 text-sm text-[#546b7d]">Class code</p>
                  <ClassCode code={classroom.classCode} />
                  <p className="mt-3 text-sm text-[#546b7d]">
                    {studentCount(classroom.id)} student
                    {studentCount(classroom.id) === 1 ? '' : 's'} · Created{' '}
                    {formatDate(classroom.createdAt)}
                  </p>
                  <div className="mt-3 flex gap-4">
                    <Link to={'/classrooms/' + classroom.id} className={linkButton}>
                      Open
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(classroom.id)
                        setEditName(classroom.name)
                      }}
                      className={linkButton}
                    >
                      Rename
                    </button>
                    <button type="button" onClick={() => handleNewCode(classroom)} className={linkButton}>
                      New code
                    </button>
                    <button type="button" onClick={() => handleDelete(classroom)} className={linkButton}>
                      Delete
                    </button>
                  </div>
                </>
              )}
            </Card>
          </li>
        ))}
      </ul>
    </>
  )
}

export default TeacherClassroom