interface LoaderProps {
  size?: 'sm' | 'md' | 'lg'
  label?: string
  className?: string
}

const sizeClasses = {
  sm: 'h-4 w-4 border-2',
  md: 'h-5 w-5 border-2',
  lg: 'h-8 w-8 border-[3px]',
} as const

export function Loader({ size = 'md', label, className = '' }: LoaderProps) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} role="status">
      <span
        aria-hidden="true"
        className={`animate-spin rounded-full border-current border-t-transparent motion-reduce:animate-none ${sizeClasses[size]}`}
      />
      {label ? (
        <span className="text-sm">{label}</span>
      ) : (
        <span className="sr-only">Memuat...</span>
      )}
    </span>
  )
}
