import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { createAssignment, getAssignments, updateAssignment } from "../../api/assignments.js";
import { logAction } from "../../api/auditLog.js";
import { getClassrooms } from "../../api/classroom.js";
import { getRubrics, updateRubric } from "../../api/rubrics.js";
import PageHeader from "../../components/PageHeader.jsx";
import Status from '../../components/Status.jsx'
import {
  inputClass,
  labelClass,
  linkButton,
  primaryButton,
  textareaClass,
} from '../../components/ui.js'
import { fromInputValue, toInputValue } from '../../format.js'
import { useCurrentUser, useFetch } from '../../hooks.js'

function loadForm() {
  return Promise.all([getAssignments(), getClassrooms(), getRubrics()]).then(
    ([assignments, classrooms, rubrics]) => ({ assignments, classrooms, rubrics })
  )
}

// Create and edit share one page. The route decides which one it is:
// /classrooms/:classroomId/assignments/new  or  /assignments/:id/edit
function AssignmentForm() {
  const { id, classroomId } = useParams()
  const { data, loading, error } = useFetch(loadForm, [id])

  if (loading || error) {
    return (
      <>
        <PageHeader title="Assignment" />
        <Status loading={loading} error={error} />
      </>
    )
  }

  const existing = id ? data.assignments.find((a) => a.id === Number(id)) : null
  if (id && !existing) {
    return (
      <>
        <PageHeader title="Assignment" />
        <Status error="Assignment not found" />
      </>
    )
  }

  return (
    <AssignmentFormBody
      key={id || 'new'}
      existing={existing}
      defaultClassroomId={classroomId ? Number(classroomId) : null}
      classrooms={data.classrooms}
      rubrics={data.rubrics}
    />
  )
}

function AssignmentFormBody({ existing, defaultClassroomId, classrooms, rubrics }) {
  const navigate = useNavigate()
  const { currentUser } = useCurrentUser()
  const attachedRubric = existing
    ? rubrics.find((r) => r.assignment_id === existing.id)
    : null

  const [form, setForm] = useState({
    title: existing?.title || '',
    instructions: existing?.instructions || '',
    dueDate: toInputValue(existing?.dueDate),
    classroomId: String(existing?.classroomId ?? defaultClassroomId ?? ''),
    rubricId: attachedRubric ? String(attachedRubric.id) : '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // A rubric can be picked if it belongs to nobody or to this assignment.
  const rubricChoices = rubrics.filter(
    (r) => r.assignment_id == null || (existing && r.assignment_id === existing.id)
  )

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const title = form.title.trim()
    if (!title || !form.classroomId) {
      setError('Title and classroom are required')
      return
    }
    setSaving(true)
    setError('')
    try {
      const payload = {
        classroomId: Number(form.classroomId),
        title,
        instructions: form.instructions.trim(),
        dueDate: fromInputValue(form.dueDate),
      }
      const saved = existing
        ? await updateAssignment(existing.id, payload)
        : await createAssignment(payload)

      // Rubric.assignment_id is where the link lives, so move it there.
      if (attachedRubric && String(attachedRubric.id) !== form.rubricId) {
        await updateRubric(attachedRubric.id, {
          assignment_id: null,
          title: attachedRubric.title,
        })
      }
      const chosen = rubrics.find((r) => String(r.id) === form.rubricId)
      if (chosen && chosen.assignment_id !== saved.id) {
        await updateRubric(chosen.id, { assignment_id: saved.id, title: chosen.title })
      }

      logAction(
        currentUser?.user_id,
        (existing ? 'UPDATE_ASSIGNMENT ' : 'CREATE_ASSIGNMENT ') + saved.id,
        'Assignment'
      )
      navigate('/classrooms/' + payload.classroomId)
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader title={existing ? 'Edit assignment' : 'New assignment'}>
        <Link to={-1} className={linkButton}>
          Cancel
        </Link>
      </PageHeader>

      <form onSubmit={handleSubmit} className="grid max-w-2xl gap-4">
        <label className="grid gap-2">
          <span className={labelClass}>CLASSROOM</span>
          <select
            name="classroomId"
            value={form.classroomId}
            onChange={handleChange}
            className={inputClass + ' bg-white'}
          >
            <option value="">Choose a classroom</option>
            {classrooms.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-2">
          <span className={labelClass}>TITLE</span>
          <input name="title" value={form.title} onChange={handleChange} className={inputClass} />
        </label>

        <label className="grid gap-2">
          <span className={labelClass}>INSTRUCTIONS</span>
          <textarea
            name="instructions"
            value={form.instructions}
            onChange={handleChange}
            className={textareaClass}
          />
        </label>

        <label className="grid gap-2">
          <span className={labelClass}>DUE DATE</span>
          <input
            type="datetime-local"
            name="dueDate"
            value={form.dueDate}
            onChange={handleChange}
            className={inputClass}
          />
        </label>

        <label className="grid gap-2">
          <span className={labelClass}>RUBRIC</span>
          <select
            name="rubricId"
            value={form.rubricId}
            onChange={handleChange}
            className={inputClass + ' bg-white'}
          >
            <option value="">No rubric</option>
            {rubricChoices.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
        </label>

        {error && <p className="text-lg text-[#b83f45]">{error}</p>}
        <button type="submit" disabled={saving} className={primaryButton}>
          {saving ? 'Saving...' : 'Save assignment'}
        </button>
      </form>
    </>
  )
}

export default AssignmentForm