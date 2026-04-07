import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute, Link } from '@tanstack/react-router'
import { isAxiosError } from 'axios'
import { useForm } from 'react-hook-form'

import {
  
  loginSchema,
  useRedirectIfAuthed,
  useLoginMutation,
  APP_ROUTES
} from '#/features/auth'
import type {LoginFormValues} from '#/features/auth';
import styles from './styles/AuthForm.module.css'

export const Route = createFileRoute('/')({
  component: LoginPage,
})

function LoginPage() {
  const { isLoading: checkingAuth, isAuthenticated } = useRedirectIfAuthed()
  const loginMutation = useLoginMutation()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  async function onSubmit(values: LoginFormValues) {
    try {
      await loginMutation.mutateAsync(values)
    } catch (err) {
      if (isAxiosError<{ error?: string }>(err)) {
        const msg = err.response?.data.error ?? 'Não foi possível entrar'
        setError('root', { message: msg })
      }
    }
  }

  if (checkingAuth) {
    return (
      <main className="page page-narrow">
        <p className="page-loading">Carregando…</p>
      </main>
    )
  }

  if (isAuthenticated) {
    return null
  }

  return (
    <main className="page page-narrow">
      <h1 className="page-title">Entrar</h1>
      <form
        className={styles.stack}
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        {errors.root?.message ? (
          <p className={`${styles.error} ${styles.errorGlobal}`} role="alert">
            {errors.root.message}
          </p>
        ) : null}
        <label className={styles.field}>
          <span>Email</span>
          <input type="email" autoComplete="email" {...register('email')} />
          {errors.email ? (
            <span className={styles.error}>{errors.email.message}</span>
          ) : null}
        </label>
        <label className={styles.field}>
          <span>Senha</span>
          <input
            type="password"
            autoComplete="current-password"
            {...register('password')}
          />
          {errors.password ? (
            <span className={styles.error}>{errors.password.message}</span>
          ) : null}
        </label>
        <button type="submit" className={styles.btn} disabled={isSubmitting}>
          {isSubmitting ? 'Entrando…' : 'Entrar'}
        </button>
        <p className={styles.footer}>
          Não tem conta? <Link to={APP_ROUTES.SIGNUP}>Cadastre-se</Link>
        </p>
      </form>
    </main>
  )
}
