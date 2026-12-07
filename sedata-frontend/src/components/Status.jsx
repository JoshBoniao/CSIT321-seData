// Shared loading / error / empty messages (same classes as the Notes lab).
function Status({ loading, error, empty, emptyText = 'Nothing here yet' }) {
  if (loading) return <p className="text-lg text-[#949494]">Loading...</p>
  if (error) return <p className="text-lg text-[#b83f45]">{error}</p>
  if (empty) return <p className="text-lg text-[#949494]">{emptyText}</p>
  return null
}

export default Status