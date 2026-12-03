import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { UserPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import AuthShell, { GoogleSignIn, PasswordInput } from '../components/AuthShell'
import { Field, Notice, Spinner } from '../components/ui'

const signupSchema = z.object({
  full_name: z.string().max(60, 'Keep your name under 60 characters').optional().or(z.literal('')),
  email: z.string().min(1, 'Enter your email address').email('That email address looks incomplete'),
  password: z.string().min(6, 'Use at least 6 characters').max(72, 'Use 72 characters or fewer'),
  confirmPassword: z.string().min(1, 'Type the password again'),
}).refine((d) => d.password === d.confirmPassword, { message: 'The two passwords differ', path: ['confirmPassword'] })

function PasswordStrength({ password }) {
  if (!password) return null
  const s = password.length >= 12 ? 3 : password.length >= 8 ? 2 : password.length >= 6 ? 1 : 0
  const label = ['Too short', 'Weak', 'Good', 'Strong'][s]
  return (
    <div className="mt-2 flex items-center gap-2" aria-live="polite">
      <div className="flex gap-1 flex-1" aria-hidden="true">
        {[1, 2, 3].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-200 ${i <= s ? (s === 1 ? 'bg-signal' : 'bg-leaf') : 'bg-grey'}`} />)}
      </div>
      <span className="text-[0.8rem] text-ash w-16 text-right">{label}</span>
    </div>
  )
}

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState('')
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(signupSchema), mode: 'onBlur' })
  const passwordValue = watch('password', '')

  const onSubmit = async (data) => {
    setServerError('')
    try {
      await signup(data.email, data.password, data.full_name || '')
      navigate('/visualizer')
    } catch (err) {
      setServerError(err.message)
    }
  }

  return (
    <AuthShell
      title="Start learning"
      subtitle="A free account saves your runs, practice and reports."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-ink underline">Log in</Link></>}
    >
      <GoogleSignIn onError={setServerError} />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {serverError && <Notice>{serverError}</Notice>}
        <Field label="Name (optional)" htmlFor="signup-name" error={errors.full_name?.message}>
          <input id="signup-name" type="text" autoComplete="name" placeholder="What should we call you?" className={`field ${errors.full_name ? 'field-error' : ''}`} {...register('full_name')} />
        </Field>
        <Field label="Email" htmlFor="signup-email" error={errors.email?.message}>
          <input id="signup-email" type="email" autoComplete="email" placeholder="you@university.edu" aria-invalid={!!errors.email} className={`field ${errors.email ? 'field-error' : ''}`} {...register('email')} />
        </Field>
        <Field label="Password" htmlFor="signup-password" error={errors.password?.message}>
          <PasswordInput id="signup-password" autoComplete="new-password" placeholder="At least 6 characters" invalid={!!errors.password} registration={register('password')} />
          {!errors.password && <PasswordStrength password={passwordValue} />}
        </Field>
        <Field label="Confirm password" htmlFor="signup-confirm" error={errors.confirmPassword?.message}>
          <PasswordInput id="signup-confirm" autoComplete="new-password" placeholder="Type it once more" invalid={!!errors.confirmPassword} registration={register('confirmPassword')} />
        </Field>
        <button id="signup-submit-btn" type="submit" disabled={isSubmitting} className="tab-btn tab-btn-primary tab-btn-lg w-full !mt-6">
          {isSubmitting ? <><Spinner /> Creating your account…</> : <><UserPlus size={18} aria-hidden="true" /> Create account</>}
        </button>
      </form>
    </AuthShell>
  )
}
