import { useEffect, useRef } from 'react'

import styles from './DeleteConfirmModal.module.css'

type DeleteConfirmModalProps = {
  open: boolean
  contactName: string
  confirming: boolean
  onCancel: () => void
  onConfirm: () => void
}

export default function DeleteConfirmModal({
  open,
  contactName,
  confirming,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open) {
      dialog.showModal()
    } else {
      dialog.close()
    }
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      className={styles.modal}
      onClose={onCancel}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onCancel()
        }
      }}
    >
      <div className={styles.panel}>
        <div className={styles.header}>
          <h2 className={styles.title}>Confirmar exclusão</h2>
          <button
            type="button"
            className={styles.close}
            onClick={onCancel}
            aria-label="Fechar"
          >
            ×
          </button>
        </div>
        <p>
          Deseja mesmo excluir o contato <strong>{contactName}</strong>?
        </p>
        <div className={styles.actions}>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnSecondary}`}
            onClick={onCancel}
            disabled={confirming}
          >
            Cancelar
          </button>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnDanger}`}
            onClick={onConfirm}
            disabled={confirming}
          >
            {confirming ? 'Excluindo…' : 'Excluir'}
          </button>
        </div>
      </div>
    </dialog>
  )
}
