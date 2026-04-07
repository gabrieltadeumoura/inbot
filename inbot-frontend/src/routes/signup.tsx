import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute, Link } from '@tanstack/react-router'
import { isAxiosError } from 'axios'
import { useForm } from 'react-hook-form'

import {
  
  signupSchema,
  useRedirectIfAuthed,
  useSignupMutation,
  APP_ROUTES
} from '#/features/auth'
import type {SignupFormValues} from '#/features/auth';
import styles from './styles/AuthForm.module.css'

export const Route = createFileRoute('/signup')({
  component: SignupPage,
})

function SignupPage() {
  const { isLoading: checkingAuth, isAuthenticated } = useRedirectIfAuthed()
  const signupMutation = useSignupMutation()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      passwordConfirmation: '',
    },
  })

  async function onSubmit(values: SignupFormValues) {
    try {
      await signupMutation.mutateAsync({
        email: values.email,
        password: values.password,
        passwordConfirmation: values.passwordConfirmation,
        fullName: values.fullName?.trim() || undefined,
      })
    } catch (err) {
      if (isAxiosError<{ error?: string }>(err)) {
        const msg = err.response?.data.error ?? 'Não foi possível cadastrar'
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
      <h1 className="page-title">Criar conta</h1>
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
          <span>Nome (opcional)</span>
          <input type="text" autoComplete="name" {...register('fullName')} />
          {errors.fullName ? (
            <span className={styles.error}>{errors.fullName.message}</span>
          ) : null}
        </label>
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
            autoComplete="new-password"
            {...register('password')}
          />
          {errors.password ? (
            <span className={styles.error}>{errors.password.message}</span>
          ) : null}
        </label>
        <label className={styles.field}>
          <span>Confirmar senha</span>
          <input
            type="password"
            autoComplete="new-password"
            {...register('passwordConfirmation')}
          />
          {errors.passwordConfirmation ? (
            <span className={styles.error}>
              {errors.passwordConfirmation.message}
            </span>
          ) : null}
        </label>
        <button type="submit" className={styles.btn} disabled={isSubmitting}>
          {isSubmitting ? 'Cadastrando…' : 'Cadastrar'}
        </button>
        <p className={styles.footer}>
          Já tem conta? <Link to={APP_ROUTES.HOME}>Entrar</Link>
        </p>
      </form>
    </main>
  )
}
