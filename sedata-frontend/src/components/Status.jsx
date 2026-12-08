// Shared loading / error / empty messages.
function Status({ loading, error, empty, emptyText = 'Nothing here yet' }) {
  if (loading) return <p className="text-sm text-[#546b7d]">Loading...</p>
  if (error) return <p className="text-sm text-red-600">{error}</p>
  if (empty)
    return (
      <div className="rounded-lg border border-dashed border-[#dce5ea] px-4 py-8 text-center">
        <p className="text-sm text-[#546b7d]">{emptyText}</p>
      </div>
    )
  return null
}

export default Status