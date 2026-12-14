import type { ReactNode } from 'react'

/**
 * Hand-drawn, single-weight icon set (24px grid, 1.5 stroke, round caps).
 * Each glyph is drawn for its meaning — an artboard with selection handles for
 * interface design, not a feather — so the icon reads before the label does.
 */

type IconProps = { size?: number; className?: string; strokeWidth?: number }

function Svg({
  size = 24,
  className,
  strokeWidth = 1.5,
  children,
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

/* ---------------------------------- work --------------------------------- */

export function IconCode(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="2.8" y="4.4" width="18.4" height="15.2" rx="2.6" />
      <path d="M2.8 8.6h18.4" />
      <path d="M9.4 12.1 7.2 14.3l2.2 2.2" />
      <path d="M14.6 12.1l2.2 2.2-2.2 2.2" />
    </Svg>
  )
}

export function IconStore(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5.4 8h13.2l-1 11.1a1.7 1.7 0 0 1-1.7 1.5H8.1a1.7 1.7 0 0 1-1.7-1.5z" />
      <path d="M9 8V6.7a3 3 0 0 1 6 0V8" />
      <path d="M9.6 13h4.8M9.6 16h2.8" />
    </Svg>
  )
}

export function IconSystem(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="2.8" y="4.4" width="18.4" height="15.2" rx="2.6" />
      <path d="M2.8 9h18.4M8.8 9v10.6" />
      <path d="M12 16.4v-3.1M15 16.4v-5.2M18 16.4v-1.6" />
    </Svg>
  )
}

export function IconOffline(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="6.4" y="2.6" width="11.2" height="18.8" rx="2.8" />
      <path d="M10.6 5.3h2.8" />
      <path d="M12 8.4v4.9" />
      <path d="M9.8 11.4 12 13.6l2.2-2.2" />
      <path d="M9.4 17.4h5.2" />
    </Svg>
  )
}

export function IconGauge(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3.6 17.6a8.4 8.4 0 1 1 16.8 0" />
      <path d="m12 17.6 3.8-5.1" />
      <circle cx="12" cy="17.6" r="1.4" />
      <path d="M6.3 11.4l1 .7M12 8.2v1.3M17.7 11.4l-1 .7" />
    </Svg>
  )
}

/** Interface / UX design: an artboard with selection handles and a cursor. */
export function IconInterface(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="5" y="6.6" width="13.6" height="9.4" rx="1.4" />
      <path d="M9.4 6.6v4.2M14.2 6.6v2.6" />
      <rect x="3.6" y="5.2" width="2.8" height="2.8" rx=".5" />
      <rect x="17.6" y="5.2" width="2.8" height="2.8" rx=".5" />
      <rect x="3.6" y="15.2" width="2.8" height="2.8" rx=".5" />
      <path d="m14.6 12.6 5.4 2.1-2.4.9 1.1 2.2-1.4.7-1.1-2.2-1.6 1.7z" fill="currentColor" stroke="none" />
    </Svg>
  )
}

/* -------------------------------- process -------------------------------- */

export function IconSearch(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="10.4" cy="10.4" r="6.2" />
      <path d="m15.1 15.1 4.5 4.5" />
      <path d="M7.8 9.2h5.2M7.8 12h3.1" />
    </Svg>
  )
}

export function IconRoute(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="5.4" cy="18.4" r="2" />
      <circle cx="18.6" cy="5.6" r="2" />
      <path d="M7.8 18.2h4.6a3 3 0 0 0 3-3v-3.6a3 3 0 0 1 3-3" strokeDasharray="2.6 2.3" />
    </Svg>
  )
}

export function IconStack(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m12 3.4 8.2 4-8.2 4-8.2-4z" />
      <path d="m3.8 12 8.2 4 8.2-4" />
      <path d="m3.8 16.6 8.2 4 8.2-4" />
    </Svg>
  )
}

export function IconShip(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3.6 12.4 20.4 4l-5.6 16.4-3.5-6.6z" />
      <path d="m11.3 13.8 4.2-4.2" />
    </Svg>
  )
}

/* --------------------------------- notes --------------------------------- */

export function IconInfo(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 11.2v5" />
      <circle cx="12" cy="8.2" r=".9" fill="currentColor" stroke="none" />
    </Svg>
  )
}

export function IconLock(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="4.4" y="10.4" width="15.2" height="10.2" rx="2.6" />
      <path d="M8 10.4V7.9a4 4 0 0 1 8 0v2.5" />
      <path d="M12 14.4v2.6" />
    </Svg>
  )
}

export function IconDrive(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.4" y="6.4" width="17.2" height="11.2" rx="2.4" />
      <path d="M3.4 13.2h17.2" />
      <circle cx="7" cy="9.8" r=".9" fill="currentColor" stroke="none" />
      <path d="M6.6 16.6h3.2" />
    </Svg>
  )
}

export function IconShield(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3.2 19 6v5.5c0 4.1-2.9 7.3-7 9.5-4.1-2.2-7-5.4-7-9.5V6z" />
      <path d="m9.1 12.2 2.2 2.2 4-4.2" />
    </Svg>
  )
}

/* ------------------------------ ui glyphs -------------------------------- */

export function IconMenu(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 8.6h16M4 15.4h9.6" />
    </Svg>
  )
}

export function IconClose(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6.4 6.4l11.2 11.2M17.6 6.4 6.4 17.6" />
    </Svg>
  )
}

export function IconArrowUpRight(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7 17 17 7" />
      <path d="M8.6 7H17v8.4" />
    </Svg>
  )
}

export function IconArrowDown(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 4.4v15.2" />
      <path d="m6.6 14.2 5.4 5.4 5.4-5.4" />
    </Svg>
  )
}

export function IconArrowUp(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 19.6V4.4" />
      <path d="M6.6 9.8 12 4.4l5.4 5.4" />
    </Svg>
  )
}

export function IconMail(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="2.8" y="5.4" width="18.4" height="13.2" rx="2.6" />
      <path d="m3.6 7 8.4 6.1L20.4 7" />
    </Svg>
  )
}

export function IconChat(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M20.6 11.4a8.2 8.2 0 0 1-12 7.3L4 20.2l1.4-4.6a8.2 8.2 0 1 1 15.2-4.2z" />
      <path d="M8.8 11.4h.1M12 11.4h.1M15.2 11.4h.1" strokeWidth="2.2" />
    </Svg>
  )
}

export function IconCheck(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m4.6 12.4 5 5L19.4 6.6" />
    </Svg>
  )
}

export function IconWarn(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 4.2 20.8 19.4H3.2z" />
      <path d="M12 9.8v4.1" />
      <circle cx="12" cy="16.6" r=".85" fill="currentColor" stroke="none" />
    </Svg>
  )
}

export function IconSpark(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3.2l1.9 5.9 5.9 1.9-5.9 1.9L12 18.8l-1.9-5.9L4.2 11l5.9-1.9z" />
    </Svg>
  )
}
