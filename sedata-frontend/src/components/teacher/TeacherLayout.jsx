import { Outlet } from 'react-router-dom'
import TeacherSidebar from './TeacherSidebar.jsx'
import TeacherHeader from './TeacherHeader.jsx'
import { teacherNavLinks } from '../../navigation.js'
import { useCurrentUser } from '../../hooks.js'

function TeacherLayout() {
  const { currentUser } = useCurrentUser()

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7f9] text-[#183044] md:flex-row">
      <TeacherSidebar links={teacherNavLinks} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TeacherHeader user={currentUser} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default TeacherLayout