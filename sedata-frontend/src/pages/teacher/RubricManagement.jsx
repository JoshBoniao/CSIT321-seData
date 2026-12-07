import { useState } from 'react'
import { getAssignments } from '../../api/assignments.js'
import { logAction } from '../../api/auditLog.js'
import {
  createCriterion,
  deleteCriterion,
  getCriteria,
  updateCriterion,
} from '../../api/rubricCriteria.js'
import { createRubric, deleteRubric, getRubrics, updateRubric } from '../../api/rubrics.js'
import Card from '../../components/Card.jsx'
import PageHeader from '../../components/PageHeader.jsx'
import Status from '../../components/Status.jsx'
import { inputClass, labelClass, linkButton, primaryButton } from '../../components/ui.js'
import { useCurrentUser, useFetch } from '../../hooks.js'

function loadRubrics() {
  return Promise.all([getAssignments(), getRubrics(), getCriteria()]).then(
    ([assignments, rubrics, criteria]) => ({ assignments, rubrics, criteria })
  )
}

function RubricManagement() {
  const { currentUser } = useCurrentUser()
  const { data, loading, error, reload } = useFetch(loadRubrics)
  const [assignmentId, setAssignmentId] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [actionError, setActionError] = useState('')

  const userId = currentUser?.user_id

  // Runs an API action, logs it, refreshes, and shows any error.
  async function run(action, logText, entityType) {
    try {
      await action()
      if (logText) logAction(userId, logText, entityType)
      setActionError('')
      reload()
    } catch (err) {
      setActionError(err.message)
    }
  }

  function handleCreateRubric(e) {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title || !assignmentId) return
    run(
      () => createRubric({ assignment_id: Number(assignmentId), title }).then(() => setNewTitle('')),
      'CREATE_RUBRIC for assignment ' + assignmentId,
      'Rubric'
    )
  }

  if (loading || error) {
    return (
      <>
        <PageHeader title="Rubrics" />
        <Status loading={loading} error={error} />
      </>
    )
  }

  const rubrics = data.rubrics.filter((r) => String(r.assignment_id) === assignmentId)

  return (
    <>
      <PageHeader title="Rubrics" />

      <div className="mb-8 grid max-w-xl gap-3">
        <label className="grid gap-2">
          <span className={labelClass}>ASSIGNMENT</span>
          <select
            value={assignmentId}
            onChange={(e) => setAssignmentId(e.target.value)}
            className={inputClass + ' bg-white'}
          >
            <option value="">Choose an assignment</option>
            {data.assignments.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title}
              </option>
            ))}
          </select>
        </label>

        {assignmentId && (
          <form onSubmit={handleCreateRubric} className="flex gap-3">
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="New rubric title"
              className={inputClass}
            />
            <button type="submit" className={primaryButton}>
              Add rubric
            </button>
          </form>
        )}
      </div>

      {actionError && <p className="mb-4 text-lg text-[#b83f45]">{actionError}</p>}
      {!assignmentId && <Status empty emptyText="Choose an assignment to see its rubrics" />}
      {assignmentId && <Status empty={rubrics.length === 0} emptyText="No rubric for this assignment yet" />}

      <ul className="grid max-w-3xl gap-5">
        {rubrics.map((rubric) => (
          <li key={rubric.id}>
            <RubricCard
              rubric={rubric}
              criteria={data.criteria.filter((c) => c.rubric_id === rubric.id)}
              run={run}
            />
          </li>
        ))}
      </ul>
    </>
  )
}

function RubricCard({ rubric, criteria, run }) {
  const [title, setTitle] = useState(rubric.title)
  const [draft, setDraft] = useState({ criterion: '', max_points: '' })
  const [editing, setEditing] = useState(null) // { id, criterion, max_points }

  const total = criteria.reduce((sum, c) => sum + (c.max_points || 0), 0)

  function handleAddCriterion(e) {
    e.preventDefault()
    const criterion = draft.criterion.trim()
    const points = Number(draft.max_points)
    if (!criterion || !(points > 0)) return
    run(
      () =>
        createCriterion({ rubric_id: rubric.id, criterion, max_points: points }).then(() =>
          setDraft({ criterion: '', max_points: '' })
        ),
      'CREATE_CRITERION in rubric ' + rubric.id,
      'RubricCriterion'
    )
  }

  function handleSaveEdit() {
    const criterion = editing.criterion.trim()
    const points = Number(editing.max_points)
    if (!criterion || !(points > 0)) return
    run(
      () =>
        updateCriterion(editing.id, {
          rubric_id: rubric.id,
          criterion,
          max_points: points,
        }).then(() => setEditing(null)),
      'UPDATE_CRITERION ' + editing.id,
      'RubricCriterion'
    )
  }

  async function handleDeleteRubric() {
    if (!window.confirm('Delete this rubric and its criteria?')) return
    run(
      async () => {
        // the backend does not cascade, so remove the criteria first
        for (const c of criteria) await deleteCriterion(c.id)
        await deleteRubric(rubric.id)
      },
      'DELETE_RUBRIC ' + rubric.id,
      'Rubric'
    )
  }

  return (
    <Card>
      <div className="flex items-center gap-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={inputClass}
        />
        <button
          type="button"
          onClick={() =>
            run(
              () => updateRubric(rubric.id, { assignment_id: rubric.assignment_id, title: title.trim() }),
              'UPDATE_RUBRIC ' + rubric.id,
              'Rubric'
            )
          }
          className={linkButton}
        >
          Save
        </button>
        <button type="button" onClick={handleDeleteRubric} className={linkButton}>
          Delete
        </button>
      </div>

      <p className="mt-4 text-[15px] text-[#949494]">Total: {total} points</p>
      <ul className="mt-2 grid gap-3">
        {criteria.map((c) =>
          editing?.id === c.id ? (
            <li key={c.id} className="flex gap-3">
              <input
                value={editing.criterion}
                onChange={(e) => setEditing({ ...editing, criterion: e.target.value })}
                className={inputClass}
              />
              <input
                type="number"
                min="1"
                value={editing.max_points}
                onChange={(e) => setEditing({ ...editing, max_points: e.target.value })}
                className={inputClass + ' max-w-[110px]'}
              />
              <button type="button" onClick={handleSaveEdit} className={linkButton}>
                Save
              </button>
              <button type="button" onClick={() => setEditing(null)} className={linkButton}>
                Cancel
              </button>
            </li>
          ) : (
            <li key={c.id} className="flex items-center justify-between gap-4">
              <span className="text-[17px]">{c.criterion}</span>
              <span className="flex items-center gap-4">
                <span className="text-[17px] text-[#4d4d4d]">{c.max_points} pts</span>
                <button type="button" onClick={() => setEditing({ ...c })} className={linkButton}>
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => run(() => deleteCriterion(c.id), 'DELETE_CRITERION ' + c.id, 'RubricCriterion')}
                  className={linkButton}
                >
                  Remove
                </button>
              </span>
            </li>
          )
        )}
      </ul>

      <form onSubmit={handleAddCriterion} className="mt-4 flex gap-3">
        <input
          value={draft.criterion}
          onChange={(e) => setDraft({ ...draft, criterion: e.target.value })}
          placeholder="Criterion"
          className={inputClass}
        />
        <input
          type="number"
          min="1"
          value={draft.max_points}
          onChange={(e) => setDraft({ ...draft, max_points: e.target.value })}
          placeholder="Points"
          className={inputClass + ' max-w-[110px]'}
        />
        <button type="submit" className={primaryButton}>
          Add
        </button>
      </form>
    </Card>
  )
}

export default RubricManagement