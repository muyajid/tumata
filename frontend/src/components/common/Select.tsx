import type { SelectHTMLAttributes } from 'react'

export interface SelectOption {
  value: string
  label: string
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string
  label: string
  options: SelectOption[]
  error?: string
}

export function Select({
  id,
  label,
  options,
  error,
  className = '',
  ...rest
}: SelectProps) {
  return (
    <div className="space-y-1.5">
      <select
        id={id}
        aria-label={label}
        aria-invalid={error ? true : undefined}
        className={`min-h-10 rounded-lg border bg-white px-2.5 py-2 text-sm text-gray-900 transition-colors duration-150 focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-50 motion-reduce:transition-none ${
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-500/30'
            : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500/30'
        } ${className}`}
        {...rest}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  )
}
