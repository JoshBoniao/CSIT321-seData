import { useState } from 'react'
import { getAssignments } from '../../api/assignments.js'
import { logAction } from '../../api/auditLog.js'
import { getChallenges, resolveChallenge } from '../../api/challenges.js'
import { finalizeScore, getScoreHistory, latestScoreFor } from '../../api/scoreHistory.js'
import { getSubmissions } from '../../api/submissions.js'
import { getUsers } from '../../api/users.js'
import Card from '../../components/Card.jsx'
import PageHeader from '../../components/PageHeader.jsx'
import Status from '../../components/Status.jsx'
import { inputClass, labelClass, linkButton, primaryButton } from '../../components/ui.js'
import { formatDate } from '../../format.js'
import { useCurrentUser, useFetch } from '../../hooks.js'

function loadChallenges() {
  return Promise.all([
    getChallenges(),
    getSubmissions(),
    getAssignments(),
    getUsers(),
    getScoreHistory(),
  ]).then(([challenges, submissions, assignments, users, history]) => ({
    challenges,
    submissions,
    assignments,
    users,
    history,
  }))
}

function ChallengeManagement() {
  const { data, loading, error, reload } = useFetch(loadChallenges)
  const [filter, setFilter] = useState('PENDING')

  if (loading || error) {
    return (
      <>
        <PageHeader title="Challenges" />
        <Status loading={loading} error={error} />
      </>
    )
  }

  const challenges = data.challenges
    .filter((c) => filter === 'ALL' || c.status === filter)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

  return (
    <>
      <PageHeader title="Challenges">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className={inputClass + ' w-[200px] bg-white'}
        >
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="ALL">All</option>
        </select>
      </PageHeader>

      <Status empty={challenges.length === 0} emptyText="No challenges to show" />
      <ul className="grid max-w-4xl gap-5">
        {challenges.map((challenge) => {
          const submission = data.submissions.find((s) => s.id === challenge.submission_id)
          return (
            <li key={challenge.id}>
              <ChallengeCard
                challenge={challenge}
                submission={submission}
                assignment={data.assignments.find((a) => a.id === submission?.assignment_id)}
                student={data.users.find((u) => u.user_id === submission?.student_id)}
                currentScore={latestScoreFor(data.history, challenge.submission_id)}
                revisedScore={data.history.find((h) => h.challenge_id === challenge.id)}
                onChanged={reload}
              />
            </li>
          )
        })}
      </ul>
    </>
  )
}

function ChallengeCard({ challenge, submission, assignment, student, currentScore, revisedScore, onChanged }) {
  const { currentUser } = useCurrentUser()
  const [showAnswer, setShowAnswer] = useState(false)
  const [newScore, setNewScore] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const userId = currentUser?.user_id

  async function handleResolve(status) {
    setBusy(true)
    setError('')
    try {
      await resolveChallenge(challenge.id, status)
      logAction(userId, status + '_CHALLENGE ' + challenge.id, 'Challenge')
      onChanged()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleRecordScore(e) {
    e.preventDefault()
    if (newScore === '' || Number(newScore) < 0) {
      setError('Enter a score of 0 or more')
      return
    }
    setBusy(true)
    setError('')
    try {
      // the backend only accepts this once the challenge is APPROVED
      const saved = await finalizeScore({
        submission_id: challenge.submission_id,
        challenge_id: challenge.id,
        final_score: Number(newScore),
        scored_by: 'TEACHER',
      })
      logAction(userId, 'REVISE_SCORE ' + saved.id + ' for challenge ' + challenge.id, 'ScoreHistory')
      onChanged()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-[22px] font-normal">
            {assignment ? assignment.title : 'Submission ' + challenge.submission_id}
          </h3>
          <p className="text-[15px] text-[#949494]">
            {student ? student.username : 'Student ' + submission?.student_id} · Raised{' '}
            {formatDate(challenge.created_at)}
          </p>
        </div>
        <span className="text-[15px] font-normal text-[#b83f45]">{challenge.status}</span>
      </div>

      <p className={labelClass + ' mt-4'}>REASON</p>
      <p className="mt-1 text-[17px] break-words whitespace-pre-wrap text-[#4d4d4d]">{challenge.reason}</p>
      <p className="mt-3 text-[15px] text-[#949494]">
        Current score: {currentScore ? currentScore.final_score : 'none'}
      </p>

      {showAnswer && submission && (
        <p className="mt-3 text-[17px] break-words whitespace-pre-wrap text-[#4d4d4d]">{submission.content}</p>
      )}

      <div className="mt-3 flex items-center gap-4">
        <button type="button" onClick={() => setShowAnswer(!showAnswer)} className={linkButton}>
          {showAnswer ? 'Hide answer' : 'Show answer'}
        </button>
        {challenge.status === 'PENDING' && (
          <>
            <button type="button" disabled={busy} onClick={() => handleResolve('APPROVED')} className={primaryButton}>
              Approve
            </button>
            <button type="button" disabled={busy} onClick={() => handleResolve('REJECTED')} className={linkButton}>
              Reject
            </button>
          </>
        )}
      </div>

      {challenge.status === 'APPROVED' && !revisedScore && (
        <form onSubmit={handleRecordScore} className="mt-4 flex items-center gap-3">
          <input
            type="number"
            min="0"
            step="0.5"
            value={newScore}
            onChange={(e) => setNewScore(e.target.value)}
            placeholder="Revised score"
            className={inputClass + ' max-w-[200px]'}
          />
          <button type="submit" disabled={busy} className={primaryButton}>
            Record revised score
          </button>
        </form>
      )}
      {revisedScore && (
        <p className="mt-3 text-[15px] text-[#4d4d4d]">
          Revised score recorded: {revisedScore.final_score} ({formatDate(revisedScore.finalized_at)})
        </p>
      )}
      {error && <p className="mt-3 text-lg text-[#b83f45]">{error}</p>}
    </Card>
  )
}

export default ChallengeManagement