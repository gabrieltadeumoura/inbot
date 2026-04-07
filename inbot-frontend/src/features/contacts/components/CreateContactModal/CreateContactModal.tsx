import { zodResolver } from '@hookform/resolvers/zod'
import { isAxiosError } from 'axios'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'

import {
  
  
  createContactSchema,
  useCreateContact,
  useUpdateContact,
  useCepLookup,
  buildContactPayload
} from '#/features/contacts'
import type {Contact, CreateContactFormValues} from '#/features/contacts';
import styles from './CreateContactModal.module.css'

type CreateContactModalProps = {
  open: boolean
  onClose: () => void
  contactToEdit?: Contact | null
}

function emptyDefaults(): CreateContactFormValues {
  return {
    name: '',
    email: '',
    cpf: '',
    phone: '',
    cep: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: '',
  }
}

function contactToFormValues(c: Contact): CreateContactFormValues {
  return {
    name: c.name,
    email: c.email,
    cpf: c.cpf ?? '',
    phone: c.phone,
    cep: c.cep,
    street: c.street,
    number: c.number,
    complement: c.complement ?? '',
    neighborhood: c.neighborhood,
    city: c.city,
    state: c.state,
  }
}

export default function CreateContactModal({
  open,
  onClose,
  contactToEdit = null,
}: CreateContactModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const isEdit = Boolean(contactToEdit?.id)

  const createMutation = useCreateContact()
  const updateMutation = useUpdateContact()
  const cepMutation = useCepLookup()

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    reset,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<CreateContactFormValues>({
    resolver: zodResolver(createContactSchema),
    defaultValues: emptyDefaults(),
  })

  useEffect(() => {
    const el = dialogRef.current
    if (!el) return
    if (open) {
      el.showModal()
    } else {
      el.close()
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    if (contactToEdit) {
      reset(contactToFormValues(contactToEdit))
    } else {
      reset(emptyDefaults())
    }
  }, [open, contactToEdit, reset])

  async function onCepBlur() {
    const cep = getValues('cep')
    try {
      const data = await cepMutation.mutateAsync(cep)
      setValue('street', data.street)
      setValue('neighborhood', data.neighborhood)
      setValue('city', data.city)
      setValue('state', data.state)
      setValue('cep', data.cep)
    } catch {
      setError('cep', { message: 'CEP não encontrado' })
    }
  }

  async function onSubmit(values: CreateContactFormValues) {
    const payload = buildContactPayload(values)
    try {
      if (isEdit && contactToEdit) {
        await updateMutation.mutateAsync({ id: contactToEdit.id, payload })
      } else {
        await createMutation.mutateAsync(payload)
      }
      reset(emptyDefaults())
      onClose()
    } catch (err) {
      if (isAxiosError<{ error?: string }>(err)) {
        const fallback = isEdit
          ? 'Não foi possível atualizar o contato'
          : 'Não foi possível criar o contato'
        const msg = err.response?.data.error ?? fallback
        setError('root', { message: msg })
      }
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.modal}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose()
      }}
    >
      <div className={styles.panel}>
        <div className={styles.header}>
          <h2 className={styles.title}>
            {isEdit ? 'Editar contato' : 'Novo contato'}
          </h2>
          <button
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label="Fechar"
          >
            ×
          </button>
        </div>
        <form
          className={styles.grid}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          {errors.root?.message ? (
            <p className={`${styles.error} ${styles.errorGlobal}`} role="alert">
              {errors.root.message}
            </p>
          ) : null}
          <label className={styles.field}>
            <span>Nome</span>
            <input type="text" autoComplete="name" {...register('name')} />
            {errors.name ? (
              <span className={styles.error}>{errors.name.message}</span>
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
            <span>CPF</span>
            <input
              type="text"
              inputMode="numeric"
              maxLength={11}
              autoComplete="off"
              {...register('cpf')}
            />
            {errors.cpf ? (
              <span className={styles.error}>{errors.cpf.message}</span>
            ) : null}
          </label>
          <label className={styles.field}>
            <span>Telefone</span>
            <input type="tel" autoComplete="tel" {...register('phone')} />
            {errors.phone ? (
              <span className={styles.error}>{errors.phone.message}</span>
            ) : null}
          </label>
          <label className={styles.field}>
            <span>CEP</span>
            <input
              type="text"
              inputMode="numeric"
              maxLength={8}
              autoComplete="postal-code"
              {...register('cep', {
                onBlur: () => {
                  void onCepBlur()
                },
              })}
            />
            {errors.cep ? (
              <span className={styles.error}>{errors.cep.message}</span>
            ) : null}
          </label>
          <label className={`${styles.field} ${styles.fieldSpan2}`}>
            <span>Rua</span>
            <input
              type="text"
              autoComplete="street-address"
              {...register('street')}
            />
            {errors.street ? (
              <span className={styles.error}>{errors.street.message}</span>
            ) : null}
          </label>
          <label className={styles.field}>
            <span>Número</span>
            <input type="text" {...register('number')} />
            {errors.number ? (
              <span className={styles.error}>{errors.number.message}</span>
            ) : null}
          </label>
          <label className={styles.field}>
            <span>Complemento</span>
            <input type="text" {...register('complement')} />
            {errors.complement ? (
              <span className={styles.error}>{errors.complement.message}</span>
            ) : null}
          </label>
          <label className={styles.field}>
            <span>Bairro</span>
            <input type="text" {...register('neighborhood')} />
            {errors.neighborhood ? (
              <span className={styles.error}>
                {errors.neighborhood.message}
              </span>
            ) : null}
          </label>
          <label className={styles.field}>
            <span>Cidade</span>
            <input type="text" {...register('city')} />
            {errors.city ? (
              <span className={styles.error}>{errors.city.message}</span>
            ) : null}
          </label>
          <label className={styles.field}>
            <span>UF</span>
            <input
              type="text"
              maxLength={2}
              autoComplete="address-level1"
              {...register('state')}
            />
            {errors.state ? (
              <span className={styles.error}>{errors.state.message}</span>
            ) : null}
          </label>
          <div className={`${styles.actions} ${styles.fieldSpan2}`}>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnSecondary}`}
              onClick={onClose}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`${styles.btn} ${styles.btnPrimary}`}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Salvando…'
                : isEdit
                  ? 'Salvar alterações'
                  : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  )
}
