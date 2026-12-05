import type { OrderStatus } from '../api'
import { STATUS_BADGE, STATUS_LABEL } from '../lib/catalog'
import { cx } from './ui'

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={cx('inline-flex h-6 items-center rounded-md px-2 text-[12px] font-semibold', STATUS_BADGE[status])}>
      {STATUS_LABEL[status]}
    </span>
  )
}
