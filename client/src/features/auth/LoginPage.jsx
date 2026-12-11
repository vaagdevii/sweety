import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle } from 'lucide-react'
import { authApi } from '../../api/endpoints'
import { loginSchema } from '../../lib/validation'
import { Button } from '../../components/ui/Button'
import { Field, Input } from '../../components/ui/Field'
import { AuthLayout } from './AuthLayout'
import { PasswordInput } from './PasswordInput'
import { useAuth } from './authContext'
import { applyServerErrors } from './serverErrors'
import { DemoAccounts } from './DemoAccounts'

export default function LoginPage() {
  const { signIn } = useAuth()
  const [formError, setFormError] = useState(null)
  const {
    register,
    handleSubmit,
    setError,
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

  // Demo cards sign in directly. If the demo data hasn't been seeded, say how to fix it.
  const demoSignIn = async (credentials) => {
    setFormError(null)
    try {
      signIn(await authApi.login(credentials))
    } catch (err) {
      setFormError(err.status === 401 ? 'Demo accounts aren’t set up yet. Run “npm run seed” in the server folder.' : err.message)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to your Sweety account."
      footer={
        <>
          New to Sweety?{' '}
          <Link to="/register" className="inline-block py-2 font-semibold text-brand-700 hover:underline">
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

      <DemoAccounts onSignIn={demoSignIn} />
    </AuthLayout>
  )
}
