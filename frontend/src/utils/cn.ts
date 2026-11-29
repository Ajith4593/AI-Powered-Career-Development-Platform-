import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merges Tailwind CSS class names with conflict resolution.
 * Uses clsx for conditional logic and tailwind-merge to deduplicate
 * conflicting utility classes (e.g. `p-4` + `p-6` → `p-6`).
 *
 * @example
 * cn('px-4 py-2', isActive && 'bg-orange', 'bg-navy')
 * // → 'px-4 py-2 bg-navy'  (bg-orange overridden by bg-navy via twMerge)
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
