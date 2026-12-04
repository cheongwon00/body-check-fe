// 화면에 쓰는 작은 아이콘들 (프로토타입의 SVG 그대로)

export function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 5l-7 7 7 7" />
    </svg>
  )
}

export function ChevronIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--muted)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 5l7 7-7 7" />
    </svg>
  )
}

export function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

export function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="var(--accent-text)" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

export function MachoLogo() {
  return (
    <svg viewBox="0 0 40 24" width="30" height="18" fill="none" stroke="#FFD400" strokeWidth="3.5" strokeLinecap="square" aria-hidden="true">
      <path d="M4 7v10M10 3v18M10 12h20M30 3v18M36 7v10" />
    </svg>
  )
}

export function PrincessLogo() {
  return (
    <svg viewBox="0 0 32 24" width="26" height="20" fill="#F5B700" stroke="#C98A00" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 20L5 6l7 7 4-10 4 10 7-7 2 14Z" />
    </svg>
  )
}

export function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
      <path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8Z" />
    </svg>
  )
}

export function TabIcon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}
