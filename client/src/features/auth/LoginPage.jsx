import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, Sparkles } from 'lucide-react'
import { authApi } from '../../api/endpoints'
import { loginSchema } from '../../lib/validation'
import { Button } from '../../components/ui/Button'
import { Field, Input } from '../../components/ui/Field'
import { AuthLayout } from './AuthLayout'
import { PasswordInput } from './PasswordInput'
import { useAuth } from './authContext'
import { applyServerErrors } from './serverErrors'

const DEMO = { email: 'demo@sweety.app', password: 'Demo@1234' }

export default function LoginPage() {
  const { signIn } = useAuth()
  const [formError, setFormError] = useState(null)
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (values) => {
    setFormError(null)
    try {
      signIn(await authApi.login(values))
    } catch (err) {
      setFormError(applyServerErrors(err, setError, ['email', 'password']))
    }
  }

  const fillDemo = () => {
    setValue('email', DEMO.email, { shouldValidate: true })
    setValue('password', DEMO.password, { shouldValidate: true })
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to see today’s readings."
      footer={
        <>
          New to Sweety?{' '}
          <Link to="/register" className="font-semibold text-brand-700 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {formError && (
          <p role="alert" className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle className="size-4 shrink-0" /> {formError}
          </p>
        )}
        <Field label="Email" error={errors.email?.message}>
          {(a11y) => <Input {...a11y} type="email" autoComplete="email" placeholder="you@example.com" error={errors.email} {...register('email')} />}
        </Field>
        <Field label="Password" error={errors.password?.message}>
          {(a11y) => <PasswordInput {...a11y} autoComplete="current-password" error={errors.password} {...register('password')} />}
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Log in
        </Button>
      </form>

      <button
        type="button"
        onClick={fillDemo}
        className="mt-6 flex w-full items-center gap-3 rounded-2xl border border-dashed border-brand-200 bg-brand-50/60 px-4 py-3 text-left text-sm transition hover:border-brand-300 hover:bg-brand-50"
      >
        <Sparkles className="size-5 shrink-0 text-brand-500" aria-hidden />
        <span>
          <span className="font-semibold text-brand-800">Just looking around?</span>{' '}
          <span className="text-slate-600">Fill in the demo account.</span>
        </span>
      </button>
    </AuthLayout>
  )
}
