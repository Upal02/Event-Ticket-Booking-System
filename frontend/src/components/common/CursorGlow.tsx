// Decorative glow that follows the mouse pointer. Wraps the whole app.
// Position is written straight to the element's style instead of React state,
// so moving the mouse does not re-render the page.

import { useRef, type ReactNode, type PointerEvent } from 'react'

interface CursorGlowProps {
    children: ReactNode
}

function CursorGlow({ children }: CursorGlowProps) {
    const glowRef = useRef<HTMLDivElement>(null)

    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
        // Touch and pen input do not show the glow.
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
            className="relative min-h-dvh w-full overflow-x-hidden bg-[#0B0B10]"
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
        >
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

            <div className="relative z-10 min-h-dvh">
                {children}
            </div>
        </div>
    )
}

export default CursorGlow
