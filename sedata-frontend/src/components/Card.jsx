function Card({ children, className = '' }) {
  return (
    <div
      className={
        'rounded-xl border border-[#dce5ea] bg-white p-5 sm:p-6 ' + className
      }
    >
      {children}
    </div>
  )
}

export default Card