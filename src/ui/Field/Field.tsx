import { cloneElement, useId, type ComponentProps, type ReactElement, type ReactNode } from 'react'
import './Field.scss'

interface FieldProps {
  label: string
  error?: string
  inline?: boolean
  full?: boolean
  children: ReactElement<{ id?: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string }>
}

export function Field({ label, error, inline, full, children }: FieldProps) {
  const id = useId()
  const classes = ['field', inline && 'field--inline', full && 'full'].filter(Boolean).join(' ')
  const control = cloneElement(children, {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
  })
  return (
    <label htmlFor={id} className={classes}>
      {inline && control}
      <span>{label}</span>
      {!inline && control}
      {error && <small className="field__error" id={`${id}-error`}>{error}</small>}
    </label>
  )
}

export function FormGrid({ children }: { children: ReactNode }) {
  return <div className="form-grid">{children}</div>
}

export function SeatsInput(props: ComponentProps<'input'>) {
  return <input {...props} className="seats-input" type="number" min={1} max={200} required />
}
