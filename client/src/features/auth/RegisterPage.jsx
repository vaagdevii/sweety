import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle } from 'lucide-react'
import { authApi } from '../../api/endpoints'
import { registerSchema } from '../../lib/validation'
import { Button } from '../../components/ui/Button'
import { Field, Input } from '../../components/ui/Field'
import { AuthLayout } from './AuthLayout'
import { PasswordInput } from './PasswordInput'
import { useAuth } from './authContext'
import { applyServerErrors } from './serverErrors'

export default function RegisterPage() {
  const { signIn } = useAuth()
  const [formError, setFormError] = useState(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(registerSchema) })

  const onSubmit = async (values) => {
    setFormError(null)
    try {
      signIn(await authApi.register(values))
    } catch (err) {
      setFormError(applyServerErrors(err, setError, ['name', 'email', 'password']))
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It takes less than a minute."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="inline-block py-2 font-semibold text-brand-700 hover:underline">
            Log in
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
        <Field label="Full name" error={errors.name?.message}>
          {(a11y) => <Input {...a11y} autoComplete="name" placeholder="Asha Verma" error={errors.name} {...register('name')} />}
        </Field>
        <Field label="Email" error={errors.email?.message}>
          {(a11y) => <Input {...a11y} type="email" autoComplete="email" placeholder="you@example.com" error={errors.email} {...register('email')} />}
        </Field>
        <Field label="Password" error={errors.password?.message} hint="At least 8 characters, with a letter and a number.">
          {(a11y) => <PasswordInput {...a11y} autoComplete="new-password" error={errors.password} {...register('password')} />}
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Create account
        </Button>
      </form>
    </AuthLayout>
  )
}
