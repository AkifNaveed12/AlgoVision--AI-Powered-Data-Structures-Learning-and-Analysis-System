import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { LogIn } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import AuthShell, { GoogleSignIn, PasswordInput } from '../components/AuthShell'
import { Field, Notice, Spinner } from '../components/ui'

const loginSchema = z.object({
  email: z.string().min(1, 'Enter your email address').email('That email address looks incomplete'),
  password: z.string().min(1, 'Enter your password').min(6, 'Passwords are at least 6 characters'),
})

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [serverError, setServerError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(loginSchema), mode: 'onBlur' })

  const onSubmit = async (data) => {
    setServerError('')
    try {
      await login(data.email, data.password)
      navigate(location.state?.from || '/visualizer', { replace: true })
    } catch (err) {
      setServerError(err.message)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to pick up where you left the crank."
      footer={<>New to AlgoVision? <Link to="/signup" className="font-semibold text-ink underline">Create a free account</Link></>}
    >
      <GoogleSignIn onError={setServerError} />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {serverError && <Notice>{serverError}</Notice>}
        <Field label="Email" htmlFor="login-email" error={errors.email?.message}>
          <input id="login-email" type="email" autoComplete="email" placeholder="you@university.edu" aria-invalid={!!errors.email} className={`field ${errors.email ? 'field-error' : ''}`} {...register('email')} />
        </Field>
        <Field label="Password" htmlFor="login-password" error={errors.password?.message}>
          <PasswordInput id="login-password" autoComplete="current-password" placeholder="Your password" invalid={!!errors.password} registration={register('password')} />
        </Field>
        <button id="login-submit-btn" type="submit" disabled={isSubmitting} className="tab-btn tab-btn-primary tab-btn-lg w-full">
          {isSubmitting ? <><Spinner /> Logging in…</> : <><LogIn size={18} aria-hidden="true" /> Log in</>}
        </button>
        {isSubmitting && <p className="muted text-[0.82rem] text-center">The first request after a quiet spell can take up to a minute while the server wakes.</p>}
      </form>
    </AuthShell>
  )
}
