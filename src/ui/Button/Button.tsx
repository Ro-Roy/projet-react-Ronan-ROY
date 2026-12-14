import type { ComponentProps } from 'react'
import './Button.scss'

type Props = ComponentProps<'button'> & {
  variant?: 'primary' | 'danger' | 'ghost'
  size?: 'small'
}

export function Button({ variant, size, type = 'button', ...props }: Props) {
  return <button {...props} type={type} className={['btn', variant && `btn--${variant}`, size && 'btn--small'].filter(Boolean).join(' ')} />
}
