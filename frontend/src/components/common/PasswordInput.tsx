import { useState } from 'react'
import type { InputHTMLAttributes } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Input } from './Input'

interface PasswordInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  id: string
  label: string
  error?: string
  hint?: string
}

export function PasswordInput({
  id,
  label,
  error,
  hint,
  ...rest
}: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false)
  const toggleLabel = isVisible
    ? 'Sembunyikan password'
    : 'Tampilkan password'

  return (
    <Input
      id={id}
      label={label}
      error={error}
      hint={hint}
      type={isVisible ? 'text' : 'password'}
      endAdornment={
        <button
          type="button"
          onClick={() => setIsVisible((visible) => !visible)}
          aria-label={toggleLabel}
          title={toggleLabel}
          className="rounded-md p-1.5 text-gray-500 transition-colors duration-150 hover:text-blue-600 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none"
        >
          {isVisible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      }
      {...rest}
    />
  )
}
