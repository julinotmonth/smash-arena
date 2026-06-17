import { format, formatDistanceToNow, isToday, isTomorrow, parseISO } from 'date-fns'
import { id } from 'date-fns/locale'

export function formatDate(date, pattern = 'dd MMMM yyyy') {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, pattern, { locale: id })
}

export function formatDateShort(date) {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, 'dd MMM yyyy', { locale: id })
}

export function formatDay(date) {
  const d = typeof date === 'string' ? parseISO(date) : date
  if (isToday(d)) return 'Hari Ini'
  if (isTomorrow(d)) return 'Besok'
  return format(d, 'EEEE', { locale: id })
}

export function formatFullDate(date) {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, 'EEEE, dd MMMM yyyy', { locale: id })
}

export function formatRelative(date) {
  const d = typeof date === 'string' ? parseISO(date) : date
  return formatDistanceToNow(d, { addSuffix: true, locale: id })
}
