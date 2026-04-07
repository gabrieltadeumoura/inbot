import { Link } from '@tanstack/react-router'

import { useAuthSession, useLogoutMutation, APP_ROUTES } from '#/features/auth'
import styles from './Header.module.css'

export default function Header() {
  const { data: user, isLoading } = useAuthSession()
  const logoutMutation = useLogoutMutation()

  const showGuestNav = !isLoading && !user
  const showLogout = !isLoading && !!user

  function handleLogout() {
    logoutMutation.mutate()
  }

  return (
    <header className={styles.header}>
      <Link to={APP_ROUTES.HOME} className={styles.brand}>
        Inbot
      </Link>
      {showGuestNav ? (
        <nav className={styles.nav} aria-label="Principal">
          <Link to={APP_ROUTES.HOME} className={styles.navLink}>
            Login
          </Link>
          <Link to={APP_ROUTES.SIGNUP} className={styles.navLink}>
            Cadastro
          </Link>
        </nav>
      ) : null}
      {showLogout ? (
        <button
          type="button"
          className={styles.btn}
          onClick={handleLogout}
          disabled={logoutMutation.isPending}
        >
          {logoutMutation.isPending ? 'Saindo…' : 'Sair'}
        </button>
      ) : null}
    </header>
  )
}
