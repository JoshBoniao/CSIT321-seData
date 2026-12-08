import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getAssignments } from '../../api/assignments.js'
import { logAction } from '../../api/auditLog.js'
import { generateAiEvaluation, getEvaluationBySubmissionId } from '../../api/evaluations.js'
import { getCriteria } from '../../api/rubricCriteria.js'
import { getRubrics } from '../../api/rubrics.js'
import { finalizeScore, getScoreHistory } from '../../api/scoreHistory.js'
import { getSubmissionById } from '../../api/submissions.js'
import { getUsers } from '../../api/users.js'
import Card from '../../components/Card.jsx'
import PageHeader from '../../components/PageHeader.jsx'
import Status from '../../components/Status.jsx'
import { inputClass, labelClass, linkButton, primaryButton } from '../../components/ui.js'
import { formatDate } from '../../format.js'
import { useCurrentUser, useFetch } from '../../hooks.js'

function loadGrading(submissionId) {
  return Promise.all([
    getSubmissionById(submissionId),
    getAssignments(),
    getRubrics(),
    getCriteria(),
    getUsers(),
    getScoreHistory(),
    getEvaluationBySubmissionId(submissionId),
  ]).then(([submission, assignments, rubrics, criteria, users, history, evaluation]) => {
    const assignment = assignments.find((a) => a.id === submission.assignment_id)
    const rubric = rubrics.find((r) => r.assignment_id === submission.assignment_id)
    return {
      submission,
      assignment,
      rubric,
      criteria: rubric ? criteria.filter((c) => c.rubric_id === rubric.id) : [],
      student: users.find((u) => u.user_id === submission.student_id),
      evaluation,
      history: history
        .filter((h) => h.submission_id === submission.id)
        .sort((a, b) => new Date(b.finalized_at) - new Date(a.finalized_at)),
    }
  })
}

function GradingPage() {
  const { submissionId } = useParams()
  const { data, loading, error, reload } = useFetch(() => loadGrading(submissionId), [submissionId])

  if (loading || error) {
    return (
      <>
        <PageHeader title="Grade submission" />
        <Status loading={loading} error={error} />
      </>
    )
  }

  return <GradingWorkspace key={submissionId} data={data} reload={reload} />
}

function GradingWorkspace({ data, reload }) {
  const navigate = useNavigate()
  const { currentUser } = useCurrentUser()
  const { submission, assignment, rubric, criteria, student, evaluation, history } = data

  // one entry per criterion id, plus "total" used when there is no rubric
  const [scores, setScores] = useState({})
  const [manualTotal, setManualTotal] = useState('')
  const [saving, setSaving] = useState(false)
  const [evaluating, setEvaluating] = useState(false)
  const [aiError, setAiError] = useState('')
  const [error, setError] = useState('')

  const hasRubric = criteria.length > 0
  const maxTotal = criteria.reduce((sum, c) => sum + c.max_points, 0)
  const total = hasRubric
    ? criteria.reduce((sum, c) => sum + (Number(scores[c.id]) || 0), 0)
    : Number(manualTotal) || 0
async function handleAiEvaluate() {
    setEvaluating(true)
    setAiError('')
    try {
      const saved = await generateAiEvaluation(submission.id)
      logAction(currentUser?.user_id, 'AI_EVALUATE ' + saved.id + ' for submission ' + submission.id, 'AiEvaluation')
      reload()
    } catch (err) {
      setAiError(err.message)
    } finally {
      setEvaluating(false)
    }
  }

  async function handleFinalize(e) {
    e.preventDefault()
    if (hasRubric) {
      const bad = criteria.find((c) => {
        const value = Number(scores[c.id] ?? 0)
        return value < 0 || value > c.max_points
      })
      if (bad) {
        setError('"' + bad.criterion + '" must be between 0 and ' + bad.max_points)
        return
      }
    } else if (manualTotal === '' || total < 0) {
      setError('Enter a score of 0 or more')
      return
    }
    setSaving(true)
    setError('')
    try {
      // ScoreHistory always appends, so regrading keeps the old records.
      const saved = await finalizeScore({
        submission_id: submission.id,
        final_score: total,
        scored_by: 'TEACHER',
      })
      logAction(currentUser?.user_id, 'FINALIZE_SCORE ' + saved.id + ' for submission ' + submission.id, 'ScoreHistory')
      navigate('/grading')
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Grade submission">
        <Link to="/grading" className={linkButton}>
          Back to grading
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="text-lg font-bold text-[#183044]">
            {assignment ? assignment.title : 'Assignment ' + submission.assignment_id}
          </h3>
          <p className="text-sm text-[#546b7d]">
            {student ? student.username : 'Student ' + submission.student_id} · Submitted{' '}
            {formatDate(submission.submitted_at)}
          </p>
          {assignment?.instructions && (
            <>
              <p className={labelClass + ' mt-4'}>Instructions</p>
              <p className="mt-1 text-base whitespace-pre-wrap text-[#183044]">{assignment.instructions}</p>
            </>
          )}
          <p className={labelClass + ' mt-4'}>Answer</p>
          <p className="mt-1 text-base break-words whitespace-pre-wrap text-[#183044]">{submission.content}</p>
        </Card>

        <div className="grid gap-5">
         <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-[#183044]">AI evaluation</h3>
              <button
                type="button"
                onClick={handleAiEvaluate}
                disabled={evaluating}
                className={primaryButton}
              >
                {evaluating
                  ? 'Evaluating...'
                  : evaluation
                    ? 'Re-run AI evaluation'
                    : 'Initiate AI evaluation'}
              </button>
            </div>

            {aiError && <p className="mt-3 text-sm text-red-600">{aiError}</p>}

            {evaluation ? (
              <div className="mt-4 space-y-2">
                <p className="text-base font-semibold text-[#105f5b]">
                  Suggested score: {evaluation.ai_score}
                  {hasRubric ? ' / ' + maxTotal : ''}
                </p>
                <p className="text-sm whitespace-pre-wrap text-[#183044]">
                  {evaluation.feedback}
                </p>
                <p className="text-xs text-[#546b7d]">
                  Evaluated {formatDate(evaluation.evaluated_at)}
                </p>
              </div>
            ) : (
              <p className="mt-3 text-sm text-[#546b7d]">
                No AI evaluation yet. Click "Initiate AI evaluation" to generate a draft score and feedback.
              </p>
            )}
          </Card>



          <Card>
            <form onSubmit={handleFinalize} className="grid gap-4">
              <h3 className="text-lg font-bold text-[#183044]">{rubric ? rubric.title : 'No rubric attached'}</h3>

              {hasRubric ? (
                criteria.map((c) => (
                  <label key={c.id} className="flex items-center justify-between gap-4">
                    <span className="text-base">{c.criterion}</span>
                    <span className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max={c.max_points}
                        step="0.5"
                        value={scores[c.id] ?? ''}
                        onChange={(e) => setScores({ ...scores, [c.id]: e.target.value })}
                        className={inputClass + ' max-w-[110px]'}
                      />
                      <span className="text-sm text-[#546b7d]">/ {c.max_points}</span>
                    </span>
                  </label>
                ))
              ) : (
                <label className="grid gap-2">
                  <span className={labelClass}>Total score</span>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={manualTotal}
                    onChange={(e) => setManualTotal(e.target.value)}
                    className={inputClass}
                  />
                </label>
              )}

              <p className="text-lg font-bold text-[#183044]">
                Total: {total}
                {hasRubric && ' / ' + maxTotal}
              </p>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button type="submit" disabled={saving} className={primaryButton}>
                {saving ? 'Saving...' : 'Finalize score'}
              </button>
            </form>
          </Card>

          {history.length > 0 && (
            <Card>
              <h3 className="mb-3 text-lg font-bold text-[#183044]">Score history</h3>
              <ul className="grid gap-2">
                {history.map((h) => (
                  <li key={h.id} className="text-base">
                    {h.final_score} · {h.scored_by}
                    {h.challenge_id && ' (challenge ' + h.challenge_id + ')'}
                    <span className="text-sm text-[#546b7d]"> · {formatDate(h.finalized_at)}</span>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={reload} className={linkButton + ' mt-3'}>
                Refresh
              </button>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}

export default GradingPage