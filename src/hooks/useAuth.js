import { useDispatch, useSelector } from 'react-redux'
import { useCallback } from 'react'
import { login, signup, logout, clearAuthError, selectAuth, selectIsAuthenticated } from '../redux/authSlice'

export function useAuth() {
  const dispatch = useDispatch()
  const auth = useSelector(selectAuth)
  const isAuthenticated = useSelector(selectIsAuthenticated)

  const signIn = useCallback((credentials) => dispatch(login(credentials)), [dispatch])
  const signUp = useCallback((data) => dispatch(signup(data)), [dispatch])
  const signOut = useCallback(() => dispatch(logout()), [dispatch])
  const clearError = useCallback(() => dispatch(clearAuthError()), [dispatch])

  return { ...auth, isAuthenticated, signIn, signUp, signOut, clearError }
}
