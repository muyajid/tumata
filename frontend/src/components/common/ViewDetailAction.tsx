import { Eye } from 'lucide-react'
import { Link } from 'react-router-dom'

interface ViewDetailActionBaseProps {
  label: string
  title?: string
  className?: string
}

type ViewDetailActionProps = ViewDetailActionBaseProps &
  (
    | { to: string; onClick?: never }
    | { to?: never; onClick: () => void }
  )

const baseClassName =
  'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-600 shadow-xs transition-colors duration-150 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none'

export function ViewDetailAction({
  label,
  title,
  className = '',
  ...actionProps
}: ViewDetailActionProps) {
  const resolvedTitle = title ?? label

  if (actionProps.to) {
    return (
      <Link
        to={actionProps.to}
        aria-label={label}
        title={resolvedTitle}
        className={`${baseClassName} ${className}`}
      >
        <Eye className="h-4 w-4" aria-hidden="true" />
      </Link>
    )
  }

  return (
    <button
      type="button"
      onClick={actionProps.onClick}
      aria-label={label}
      title={resolvedTitle}
      className={`${baseClassName} ${className}`}
    >
      <Eye className="h-4 w-4" aria-hidden="true" />
    </button>
  )
}
