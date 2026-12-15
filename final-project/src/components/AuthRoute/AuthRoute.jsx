import { useContext } from 'react'
import { authContext } from '../AuthContext/auth-context'
import { Navigate } from 'react-router-dom'

export default function AuthRoute({children}) {

    const {token} = useContext(authContext)

    if(token) return <Navigate to="/" replace />

  return children
}
