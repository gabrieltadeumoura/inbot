import { createFileRoute } from '@tanstack/react-router'
import { isAxiosError } from 'axios'
import { useState } from 'react'

import { useRequireAuth } from '#/features/auth'
import {
  
  CreateContactModal,
  DeleteConfirmModal,
  useContacts,
  useDeleteContact
} from '#/features/contacts'
import type {Contact} from '#/features/contacts';
import styles from './styles/Dashboard.module.css'

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
})

function DashboardPage() {
  const { isLoading: authLoading, isAuthenticated } = useRequireAuth()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingContact, setEditingContact] = useState<Contact | null>(null)

  function openCreate() {
    setEditingContact(null)
    setModalOpen(true)
  }

  function openEdit(contact: Contact) {
    setEditingContact(contact)
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setEditingContact(null)
  }

  if (authLoading || !isAuthenticated) {
    return (
      <main className="page">
        <p className="page-loading">Carregando…</p>
      </main>
    )
  }

  return (
    <main className="page">
      <div className={styles.toolbar}>
        <h1 className="page-title">Dashboard</h1>
      </div>
      <p className="page-lead">
        Área logada. Crie contatos ou gerencie depois nesta tela.
      </p>
      <button type="button" className={styles.btn} onClick={openCreate}>
        Criar contato
      </button>
      <ContactList onEdit={openEdit} />
      <CreateContactModal
        open={modalOpen}
        onClose={closeModal}
        contactToEdit={editingContact}
      />
    </main>
  )
}

type ContactListProps = {
  onEdit: (contact: Contact) => void
}

function ContactList({ onEdit }: ContactListProps) {
  const { data: items, isLoading, error } = useContacts()
  const deleteMutation = useDeleteContact()
  const [pendingDelete, setPendingDelete] = useState<Contact | null>(null)

  function startDelete(contact: Contact) {
    setPendingDelete(contact)
  }

  function closeDeleteModal() {
    setPendingDelete(null)
  }

  async function confirmDelete() {
    const contact = pendingDelete
    if (!contact) return

    try {
      await deleteMutation.mutateAsync(contact.id)
      setPendingDelete(null)
    } catch (err) {
      let msg = 'Não foi possível excluir o contato'
      if (isAxiosError<{ error?: string }>(err)) {
        msg = err.response?.data.error ?? msg
      }
      alert(msg)
    }
  }

  return (
    <section className={styles.list} aria-live="polite">
      <h2 className={styles.listTitle}>Contatos</h2>
      {error ? (
        <p className={styles.error}>Não foi possível carregar os contatos</p>
      ) : null}
      {isLoading ? <p className={styles.muted}>Carregando lista…</p> : null}
      {items && items.length === 0 ? (
        <p className={styles.muted}>Nenhum contato registrado.</p>
      ) : null}
      {items && items.length > 0 ? (
        <ul className={styles.contactList}>
          {items.map((c) => {
            const isDeleting =
              deleteMutation.isPending && pendingDelete?.id === c.id
            return (
              <li key={c.id} className={styles.contactItem}>
                <div className={styles.contactMain}>
                  <strong>{c.name}</strong>
                  <span className={styles.muted}>
                    {c.email} · {c.phone} · {c.city}/{c.state}
                  </span>
                </div>
                <div className={styles.contactActions}>
                  <button
                    type="button"
                    className={`${styles.btnSm} ${styles.btnSecondary}`}
                    onClick={() => onEdit(c)}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className={`${styles.btnSm} ${styles.btnDanger}`}
                    disabled={isDeleting}
                    onClick={() => startDelete(c)}
                  >
                    {isDeleting ? 'Excluindo…' : 'Excluir'}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      ) : null}
      <DeleteConfirmModal
        open={Boolean(pendingDelete)}
        contactName={pendingDelete?.name ?? ''}
        confirming={deleteMutation.isPending && Boolean(pendingDelete)}
        onCancel={closeDeleteModal}
        onConfirm={() => void confirmDelete()}
      />
    </section>
  )
}
