import { useState } from 'react'
import {
  approveDeletionRequest,
  getTeacherDeletionRequests,
} from '../../api/deletionRequests.js'
import Card from '../../components/Card.jsx'
import PageHeader from '../../components/PageHeader.jsx'
import Status from '../../components/Status.jsx'
import { primaryButton } from '../../components/ui.js'
import { formatDate } from '../../format.js'
import { useCurrentUser, useFetch } from '../../hooks.js'
import { logAction } from '../../api/auditLog.js'

function DeletionRequestManagement() {
  const { currentUser } = useCurrentUser()
  const teacherId = Number(currentUser?.user_id)
  const { data, loading, error, reload } = useFetch(
    () => getTeacherDeletionRequests(teacherId),
    [teacherId],
  )
  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState('')

  async function handleApprove(request) {
    const confirmed = window.confirm(
      'Approve this request? The student submission and associated data will be permanently deleted.',
    )
    if (!confirmed) return

    setBusyId(request.id)
    setActionError('')

    try {
      await approveDeletionRequest({
        requestId: request.id,
        teacherId,
      })
      logAction(
        teacherId,
        'APPROVE_DELETION_REQUEST ' + request.id,
        'DeletionRequest',
      )
      reload()
    } catch (err) {
      setActionError(err.message || 'Unable to approve the deletion request.')
    } finally {
      setBusyId(null)
    }
  }

  if (loading || error) {
    return (
      <>
        <PageHeader title="Deletion requests" />
        <Status loading={loading} error={error} />
      </>
    )
  }

  const requests = data || []

  return (
    <>
      <PageHeader title="Deletion requests" />

      {actionError && (
        <p role="alert" className="mb-4 text-sm text-red-600">
          {actionError}
        </p>
      )}

      <Status
        empty={requests.length === 0}
        emptyText="No deletion requests for your classrooms"
      />

      <ul className="grid max-w-4xl gap-4">
        {requests.map((request) => (
          <li key={request.id}>
            <Card>
              <h2 className="text-lg font-bold text-[#183044]">
                {request.assignment_title}
              </h2>
              <p className="mt-2 text-sm text-[#546b7d]">
                Student ID: {request.student_id} · Classroom ID:{' '}
                {request.classroom_id}
              </p>
              <p className="mt-1 text-sm text-[#546b7d]">
                Requested {formatDate(request.requested_at)}
              </p>
              <p className="mt-2 text-sm font-semibold">
                Status: {request.status}
              </p>

              {request.status === 'PENDING' && (
                <button
                  type="button"
                  disabled={busyId === request.id}
                  onClick={() => handleApprove(request)}
                  className={primaryButton + ' mt-4'}
                >
                  {busyId === request.id
                    ? 'Approving...'
                    : 'Approve deletion'}
                </button>
              )}

              {request.status === 'COMPLETED' && (
                <p className="mt-2 text-sm text-emerald-700">
                  Processed {formatDate(request.processed_at)}
                </p>
              )}
            </Card>
          </li>
        ))}
      </ul>
    </>
  )
}

export default DeletionRequestManagement