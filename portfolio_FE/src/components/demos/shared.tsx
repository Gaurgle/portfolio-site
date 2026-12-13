import { useEffect, useRef, useState, type ReactNode } from "react";

/** Catppuccin Mocha, the palette all four tools ship with. */
export const C = {
    base: "#1e1e2e",
    mantle: "#181825",
    crust: "#11111b",
    surface0: "#313244",
    surface1: "#596079",
    overlay0: "#a1a8bc",
    subtext: "#a6adc8",
    text: "#cdd6f4",
    lavender: "#b4befe",
    blue: "#89b4fa",
    sapphire: "#74c7ec",
    teal: "#94e2d5",
    green: "#a6e3a1",
    yellow: "#f9e2af",
    peach: "#fab387",
    red: "#f38ba8",
    mauve: "#cba6f7",
    pink: "#f5c2e7",
};

/** Deterministic random numbers, so the server render and the first
 *  client render agree (no hydration mismatch). */
export function seeded(seed: number) {
    let s = seed | 0;
    return () => {
        s = (Math.imul(s, 1664525) + 1013904223) | 0;
        return (s >>> 8) / 16777216;
    };
}

/** True while the element is on screen and the visitor allows motion.
 *  Demos only run then, so a card off stage costs nothing. */
export function useActive<T extends Element>() {
    const ref = useRef<T>(null);
    const [onScreen, setOnScreen] = useState(false);
    const [active, setActive] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const still = window.matchMedia("(prefers-reduced-motion: reduce)");
        let visible = false;
        const update = () => {
            setOnScreen(visible && !document.hidden);
            setActive(visible && !document.hidden && !still.matches);
        };
        const io = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            update();
        });
        io.observe(el);
        document.addEventListener("visibilitychange", update);
        still.addEventListener("change", update);
        return () => {
            io.disconnect();
            document.removeEventListener("visibilitychange", update);
            still.removeEventListener("change", update);
        };
    }, []);
    return [ref, active, onScreen] as const;
}

/** A counter that steps `fps` times a second while `active`. TUIs redraw
 *  in steps, so the replicas do too. */
export function useTick(active: boolean, fps: number) {
    const [tick, setTick] = useState(0);
    useEffect(() => {
        if (!active) return;
        const id = window.setInterval(() => setTick((t) => t + 1), 1000 / fps);
        return () => window.clearInterval(id);
    }, [active, fps]);
    return tick;
}

/** A ratatui-style block: rounded border with its title set in the top
 *  edge. */
export function Pane({ title, right, focused, children, className = "", style }: {
    title?: ReactNode;
    right?: ReactNode;
    focused?: boolean;
    children: ReactNode;
    className?: string;
    style?: React.CSSProperties;
}) {
    return (
        <div className={`tui-pane ${className}`}
             style={{ borderColor: focused ? C.lavender : C.surface1, ...style }}>
            {title && <span className="tui-pane-title" style={{ color: focused ? C.lavender : C.subtext }}>{title}</span>}
            {right && <span className="tui-pane-title tui-pane-right">{right}</span>}
            {children}
        </div>
    );
}

/** The terminal window every demo sits in. `cols` and `rows` size the type
 *  so the whole grid fits the card's media band (container units). */
export function Terminal({ name, cols, rows, children, label, innerRef, onKeyDown }: {
    name: string;
    cols: number;
    rows: number;
    children: ReactNode;
    label: string;
    innerRef?: React.Ref<HTMLDivElement>;
    onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
}) {
    return (
        <div ref={innerRef} className="tui-demo" role="group" aria-label={label}
             tabIndex={onKeyDown ? 0 : undefined} onKeyDown={onKeyDown}
             style={{ "--cols": cols, "--rows": rows } as React.CSSProperties}>
            <div className="tui-bar"><span>~/</span>{name}<span className="tui-live">{onKeyDown ? "interactive" : "sample data"}</span></div>
            <div className="tui-screen">{children}</div>
        </div>
    );
}

/** A meter drawn in cells: `fraction` of `width` as solid blocks, the rest
 *  as dots. */
export function cells(fraction: number, width: number, on = "■", off = "·") {
    const n = Math.max(0, Math.min(width, Math.round(fraction * width)));
    return on.repeat(n) + off.repeat(width - n);
}
