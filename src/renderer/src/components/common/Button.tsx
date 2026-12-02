import type { ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger'
}

export function Button({ variant = 'primary', className, children, ...rest }: ButtonProps) {
  const classes = `btn btn-${variant} ${className ?? ''}`
  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  )
}