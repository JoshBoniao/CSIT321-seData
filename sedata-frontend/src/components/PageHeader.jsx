function PageHeader({ title, children }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <h2 className="text-3xl">{title}</h2>
      <div className="flex gap-3">{children}</div>
    </div>
  )
}

export default PageHeader