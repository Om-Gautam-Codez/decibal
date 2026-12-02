import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

export function Input({ label, id, className, ...rest }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')
  return (
    <div className="input-group">
      {label && <label htmlFor={inputId}>{label}</label>}
      <input id={inputId} className={`input-field ${className ?? ''}`} {...rest} />
    </div>
  )
}