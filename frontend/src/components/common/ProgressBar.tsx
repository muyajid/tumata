interface ProgressBarProps {
  value: number
  indeterminate?: boolean
  label?: string
  className?: string
}

export function ProgressBar({
  value,
  indeterminate = false,
  label = 'Progres',
  className = '',
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value))

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={indeterminate ? undefined : clamped}
      className={`h-2 w-full overflow-hidden rounded-full bg-gray-100 ${className}`}
    >
      <div
        className={`h-full rounded-full bg-blue-600 transition-[width] duration-200 ease-out motion-reduce:transition-none ${
          indeterminate ? 'w-full animate-pulse' : ''
        }`}
        style={indeterminate ? undefined : { width: `${clamped}%` }}
      />
    </div>
  )
}
