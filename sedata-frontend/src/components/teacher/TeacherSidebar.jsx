import { NavLink } from 'react-router-dom'
import { useCurrentUser } from '../../hooks.js'

function TeacherSidebar({ links }) {
  const { currentUser } = useCurrentUser()

  return (
    <aside className="sticky top-0 flex h-screen flex-col gap-5 overflow-y-auto bg-white px-8 py-9 shadow-[0_2px_4px_0_rgba(0,0,0,0.2),0_25px_50px_0_rgba(0,0,0,0.1)]">
      <h1 className="text-[56px] leading-none font-extralight text-[#b83f45]">
        sedata
      </h1>
      <nav className="grid gap-2">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/'}
            className={({ isActive }) =>
              isActive
                ? 'text-lg font-normal text-[#b83f45]'
                : 'text-lg text-[#4d4d4d] hover:text-[#b83f45]'
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
      <p className="mt-auto text-[13px] text-[#949494]">
        {currentUser
          ? 'Signed in as ' + currentUser.username
          : 'Not signed in'}
      </p>
    </aside>
  )
}

export default TeacherSidebar