
import { useRef, type ReactNode, type PointerEvent } from 'react'

interface CursorGlowProps {
  children: ReactNode
}

function CursorGlow({ children }: CursorGlowProps) {
  const glowRef = useRef<HTMLDivElement>(null)

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return

    const glow = glowRef.current
    if (!glow) return

    glow.style.opacity = '1'
    glow.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`
  }

  const handlePointerLeave = () => {
    if (glowRef.current) {
      glowRef.current.style.opacity = '0'
    }
  }

  return (
    <div
      className="relative min-h-screen bg-[#0B0B10]"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Soft crimson cursor glow */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[100] rounded-full"
        style={{
          width: '110px',
          height: '110px',
          opacity: 0,
          background:
            'radial-gradient(circle, rgba(180, 35, 59, 0.22) 0%, rgba(180, 35, 59, 0.10) 35%, rgba(180, 35, 59, 0.03) 65%, transparent 100%)',
          filter: 'blur(8px)',
          transition: 'opacity 200ms ease',
          willChange: 'transform',
        }}
      />

      <div className="relative z-10">
        {children}
      </div>
    </div>
  )
}

export default CursorGlow
