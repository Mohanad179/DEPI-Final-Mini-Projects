import { createContext, useState } from 'react'

export const authContext = createContext(null)

export default function AuthProvider({children}) {
  const [firstName, setFirstNameState] = useState(
    () => localStorage.getItem("firstName") || sessionStorage.getItem("firstName") || ""
  )
  const [token, setTokenState] = useState(
    () => localStorage.getItem("token") || sessionStorage.getItem("token")
  )

  function setFirstName(value, keepSignedIn = true) {
    if (value) {
      const storage = keepSignedIn ? localStorage : sessionStorage
      const otherStorage = keepSignedIn ? sessionStorage : localStorage
      storage.setItem("firstName", value)
      otherStorage.removeItem("firstName")
    } else {
      localStorage.removeItem("firstName")
      sessionStorage.removeItem("firstName")
    }

    setFirstNameState(value || "")
  }

  function setToken(value, keepSignedIn = true) {
    if (value) {
      const storage = keepSignedIn ? localStorage : sessionStorage
      const otherStorage = keepSignedIn ? sessionStorage : localStorage
      storage.setItem("token", value)
      otherStorage.removeItem("token")
    } else {
      localStorage.removeItem("token")
      sessionStorage.removeItem("token")
      setFirstName(null)
    }

    setTokenState(value)
  }

  return (
    <authContext.Provider value={{ token, setToken, firstName, setFirstName }}>
        {children}
    </authContext.Provider>
  )
}
