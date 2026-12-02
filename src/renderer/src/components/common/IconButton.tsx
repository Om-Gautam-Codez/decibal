import type { ButtonHTMLAttributes } from 'react'

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  title?: string
}

export function IconButton({ title, className, children, ...rest }: IconButtonProps) {
  return (
    <button className={`icon-button ${className ?? ''}`} title={title} {...rest}>
      {children}
    </button>
  )
}