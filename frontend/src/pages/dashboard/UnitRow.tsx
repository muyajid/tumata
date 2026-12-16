import { Check, Package } from 'lucide-react'
import { Badge } from '../../components/common/Badge'
import { UNIT_STATUS_BADGE } from '../../constant/unit-status'
import type { UnitStatus } from '../../constant/unit-status'

export interface UnitSummary {
  id: string
  code: string
  imgUrl: string | null
  status: UnitStatus
}

interface UnitRowProps {
  unit: UnitSummary
  selected?: boolean
  onSelect?: () => void
}

export function UnitRow({ unit, selected = false, onSelect }: UnitRowProps) {
  const content = (
    <>
      {unit.imgUrl ? (
        <img
          src={unit.imgUrl}
          alt={`Foto unit ${unit.code}`}
          className="h-10 w-10 shrink-0 rounded-lg border border-gray-200 bg-gray-50 object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-400"
        >
          <Package className="h-4 w-4" />
        </span>
      )}
      <span className="min-w-0 flex-1 truncate font-mono text-sm font-medium text-gray-900">
        {unit.code}
      </span>
      <Badge variant={UNIT_STATUS_BADGE[unit.status]}>{unit.status}</Badge>
      {onSelect && selected ? (
        <span
          aria-hidden="true"
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white"
        >
          <Check className="h-3.5 w-3.5" />
        </span>
      ) : null}
    </>
  )

  if (!onSelect) {
    return (
      <li className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-2">
        {content}
      </li>
    )
  }

  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className={`flex w-full items-center gap-3 rounded-lg border p-2 text-left transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none ${
          selected
            ? 'border-blue-500 bg-blue-50/60 ring-1 ring-blue-500'
            : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
        }`}
      >
        {content}
      </button>
    </li>
  )
}
