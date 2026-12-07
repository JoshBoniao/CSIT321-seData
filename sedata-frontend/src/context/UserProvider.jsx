import { useState } from 'react'
import { UserContext } from './UserContext.js'

function loadUser() {
  try {
    const saved = localStorage.getItem('currentUser')
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

// There is no AuthController yet, so the app remembers which User row is
// "signed in". Swap this for real session handling when auth exists.
function UserProvider({ children }) {
  const [currentUser, setCurrentUserState] = useState(loadUser)

  function setCurrentUser(user) {
    setCurrentUserState(user)
    try {
      if (user) localStorage.setItem('currentUser', JSON.stringify(user))
      else localStorage.removeItem('currentUser')
    } catch {
      // storage unavailable; keep it in memory only
    }
  }

  return (
    <UserContext value={{ currentUser, setCurrentUser }}>{children}</UserContext>
  )
}

export default UserProvider