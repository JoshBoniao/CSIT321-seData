import { Outlet } from 'react-router-dom'
import TeacherSidebar from './TeacherSidebar.jsx'
import { teacherNavLinks } from '../../navigation.js'

function TeacherLayout() {
  return (
    <div className="grid min-h-screen grid-cols-[260px_1fr] bg-[#f5f5f5] font-light text-[#111]">
      <TeacherSidebar links={teacherNavLinks} />
      <main className="px-12 py-11">
        <Outlet />
      </main>
    </div>
  )
}

export default TeacherLayout