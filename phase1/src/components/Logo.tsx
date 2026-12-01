import { cn } from '../utils/cn'

/** Text/geometric SGA mark — no external assets required. */
export function LogoMark({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={cn('shrink-0', className)}
      role="img"
      aria-label="Sri Ganesh Agencies logo"
    >
      <rect width="48" height="48" rx="12" fill="#245C32" />
      <path d="M27.5 8 14 26.5h8.4L20 40l13.5-18.5h-8.4L27.5 8Z" fill="#F3C64E" />
      <path
        d="M36.5 12.5a4.5 4.5 0 1 0 0-1"
        stroke="#ffffff"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
        opacity="0.55"
      />
    </svg>
  )
}

export function Logo({
  compact = false,
  dark = false,
  size = 38,
}: {
  compact?: boolean
  dark?: boolean
  size?: number
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <LogoMark size={size} />
      {!compact && (
        <div className="min-w-0 leading-tight">
          <p className={cn('truncate text-[15px] font-semibold tracking-tight', dark ? 'text-white' : 'text-ink-900')}>
            Sri Ganesh Agencies
          </p>
          <p className={cn('truncate text-[11px] font-medium tracking-wide', dark ? 'text-white/55' : 'text-ink-500')}>
            Erode · Tamil Nadu
          </p>
        </div>
      )}
    </div>
  )
}
