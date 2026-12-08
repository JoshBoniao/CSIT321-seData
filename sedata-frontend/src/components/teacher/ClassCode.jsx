import { useState } from 'react'

// Shows a class code as a chip with a Copy button.
function ClassCode({ code }) {
  const [status, setStatus] = useState('idle') // idle | copied | failed

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
    setTimeout(() => setStatus('idle'), 1500)
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="rounded-lg bg-[#e1edf7] px-3 py-2 font-mono text-lg font-bold tracking-widest text-[#23465a]">
        {code || '------'}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        className="cursor-pointer text-sm font-semibold text-[#105f5b] hover:underline"
      >
        {status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed' : 'Copy'}
      </button>
    </div>
  )
}

export default ClassCode