function Card({ children, className = '' }) {
  return (
    <div
      className={
        'bg-white px-6 py-5 shadow-[0_2px_4px_0_rgba(0,0,0,0.2),0_25px_50px_0_rgba(0,0,0,0.1)] ' +
        className
      }
    >
      {children}
    </div>
  )
}

export default Card