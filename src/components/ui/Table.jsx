import { cn } from '../../utils/cn'

export default function Table({ columns, data, onRowClick, highlightPending = false }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-bg-elevated border-b border-border">
            {columns.map((col, i) => (
              <th
                key={i}
                className={cn(
                  'px-4 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider',
                  col.className
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {data.map((row, rowIdx) => (
            <tr
              key={row.id || rowIdx}
              onClick={() => onRowClick?.(row)}
              className={cn(
                'transition-colors hover:bg-white/[0.02]',
                onRowClick && 'cursor-pointer',
                highlightPending && row.status === 'pending' && 'bg-yellow-400/[0.03]'
              )}
            >
              {columns.map((col, colIdx) => (
                <td key={colIdx} className={cn('px-4 py-3 text-text-primary', col.cellClassName)}>
                  {col.render ? col.render(row, rowIdx) : row[col.accessor]}
                </td>
              ))}
            </tr>
          ))}
          {data.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-4 py-12 text-center text-text-muted">
                Tidak ada data
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
