import { createContext, useState } from 'react'

export const authContext = createContext(null)

export default function AuthProvider({children}) {
  const [token, setTokenState] = useState(
    () => localStorage.getItem("token") || sessionStorage.getItem("token")
  )

  function setToken(value, keepSignedIn = true) {
    if (value) {
      const storage = keepSignedIn ? localStorage : sessionStorage
      const otherStorage = keepSignedIn ? sessionStorage : localStorage
      storage.setItem("token", value)
      otherStorage.removeItem("token")
    } else {
      localStorage.removeItem("token")
      sessionStorage.removeItem("token")
    }

    setTokenState(value)
  }

  return (
    <authContext.Provider value={ {token, setToken} }>
        {children}
    </authContext.Provider>
  )
}
