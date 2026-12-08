function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-[#183044] sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-[#546b7d]">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap gap-3">{children}</div>
    </div>
  )
}

export default PageHeader