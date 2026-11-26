import { useState } from 'react'
import type { FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

interface RedirectState {
  from?: { pathname?: string; search?: string; hash?: string }
}

const sanitizeRedirect = (state: unknown): string => {
  if (typeof state !== 'object' || state === null || !('from' in state)) return '/'
  const from = (state as RedirectState).from
  if (!from || typeof from.pathname !== 'string') return '/'
  if (!from.pathname.startsWith('/') || from.pathname.startsWith('/login')) return '/'
  return `${from.pathname}${from.search ?? ''}${from.hash ?? ''}`
}

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (login(username, password)) {
      navigate(sanitizeRedirect(location.state), { replace: true })
      return
    }
    setError('Sai tên đăng nhập hoặc mật khẩu. Mật khẩu đúng là "123456".')
  }

  return (
    <section className="auth">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1>Đăng nhập</h1>
        <label>
          Tên đăng nhập
          <input
            type="text"
            value={username}
            onChange={(event) => {
              setUsername(event.target.value)
              setError(null)
            }}
            placeholder="ví dụ: sinhvien"
            autoComplete="username"
          />
        </label>
        <label>
          Mật khẩu
          <input
            type="password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              setError(null)
            }}
            placeholder="123456"
            autoComplete="current-password"
          />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="btn btn-primary btn-block">
          Đăng nhập
        </button>
      </form>
    </section>
  )
}
