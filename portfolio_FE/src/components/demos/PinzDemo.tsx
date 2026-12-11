import { useEffect, useRef, useState } from "react";
import { C, Terminal, useActive, useTick } from "./shared";

type Note = { id: string; title: string; body: string; colour: string; x: number; y: number };
type Zoom = "cluster" | "titles" | "preview";
const ZOOMS: Zoom[] = ["cluster", "titles", "preview"];

const WORLDS: Record<string, Note[]> = {
    ideas: [
        { id: "a", title: "Terminal dashboard", body: "One pane per machine. Uptime, load, disk.", colour: C.yellow, x: 6, y: 14 },
        { id: "b", title: "Read the ratatui source", body: "How the buffer diffing works. Steal ideas for the board.", colour: C.yellow, x: 20, y: 40 },
        { id: "c", title: "Bird feeder cam", body: "Pi Zero + the old lens. Motion detect, keep 10s either side.", colour: C.blue, x: 54, y: 10 },
        { id: "d", title: "Podcast: build logs", body: "15 minutes. What broke this week and what fixed it.", colour: C.pink, x: 64, y: 46 },
        { id: "e", title: "Learn a keyboard layout", body: "Colemak or nothing. Two weeks of being slow.", colour: C.green, x: 4, y: 62 },
    ],
    reading: [
        { id: "f", title: "Designing Data-Intensive Apps", body: "Ch. 5 again: replication lag.", colour: C.blue, x: 10, y: 16 },
        { id: "g", title: "Rust Atomics and Locks", body: "Memory ordering, slowly.", colour: C.peach, x: 46, y: 22 },
        { id: "h", title: "Bluetooth Core spec", body: "Vol 3, Part G. GATT, the real thing.", colour: C.mauve, x: 24, y: 56 },
    ],
    today: [
        { id: "i", title: "Release pinz 0.7", body: "Changelog, tag, tap bump.", colour: C.green, x: 12, y: 20 },
        { id: "j", title: "Answer the PR review", body: "Rename the sync key flag.", colour: C.red, x: 52, y: 36 },
    ],
};

/**
 * pinz in the page: a corkboard of notes you can drag, three worlds to
 * switch between, and the zoom ladder (cluster, titles, preview). Until
 * the visitor touches it, it walks the ladder on its own.
 */
export default function PinzDemo() {
    const [ref, active] = useActive<HTMLDivElement>();
    const tick = useTick(active, 1);
    const [world, setWorld] = useState("ideas");
    const [zoomIndex, setZoomIndex] = useState(2);
    const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>({});
    const [touched, setTouched] = useState(false);
    const board = useRef<HTMLDivElement>(null);
    const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);

    useEffect(() => {
        if (touched || !active || tick === 0 || tick % 4 !== 0) return;
        setZoomIndex((z) => (z + 1) % ZOOMS.length);
    }, [tick, active, touched]);

    const zoom = ZOOMS[zoomIndex];
    const notes = WORLDS[world].map((n) => ({ ...n, ...positions[n.id] }));

    const percent = (e: React.PointerEvent) => {
        const box = board.current!.getBoundingClientRect();
        return { x: ((e.clientX - box.left) / box.width) * 100, y: ((e.clientY - box.top) / box.height) * 100 };
    };
    const grab = (note: Note) => (e: React.PointerEvent<HTMLDivElement>) => {
        setTouched(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        const p = percent(e);
        drag.current = { id: note.id, dx: p.x - note.x, dy: p.y - note.y };
    };
    const move = (e: React.PointerEvent) => {
        const d = drag.current;
        if (!d) return;
        const p = percent(e);
        setPositions((all) => ({
            ...all,
            [d.id]: { x: Math.max(-5, Math.min(80, p.x - d.dx)), y: Math.max(-5, Math.min(80, p.y - d.dy)) },
        }));
    };
    const drop = () => (drag.current = null);
    const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === "+" || e.key === "=") setZoomIndex((z) => Math.min(2, z + 1));
        else if (e.key === "-") setZoomIndex((z) => Math.max(0, z - 1));
        else if (/^[1-3]$/.test(e.key)) setWorld(Object.keys(WORLDS)[Number(e.key) - 1]);
        else return;
        setTouched(true);
        e.preventDefault();
    };

    return (
        <Terminal name="pinz" cols={64} rows={22} label="pinz, a terminal corkboard: drag the notes" innerRef={ref} onKeyDown={onKey}>
            <div className="pinz">
                <div className="tui-line">
                    <span>📌 </span><span style={{ color: C.text, fontWeight: 700 }}>pinz</span>
                    <span style={{ color: C.overlay0 }}>&nbsp;&nbsp;v0.7.0</span>
                    <span className="tui-spacer" />
                    <span style={{ color: C.overlay0 }}>{zoom}&nbsp;&nbsp;</span>
                    {ZOOMS.map((z, i) => (
                        <button key={z} type="button" className="tui-hit" aria-label={`Zoom: ${z}`}
                                style={{ color: i <= zoomIndex ? C.lavender : C.surface1 }}
                                onClick={() => { setTouched(true); setZoomIndex(i); }}>
                            {i <= zoomIndex ? "●" : "○"}
                        </button>
                    ))}
                </div>
                <div className="tui-line">
                    {Object.entries(WORLDS).map(([name, list]) => (
                        <button key={name} type="button" className="tui-hit pinz-tab"
                                style={{ color: name === world ? C.text : C.overlay0, fontWeight: name === world ? 700 : 400,
                                         borderColor: name === world ? C.lavender : "transparent" }}
                                onClick={() => { setTouched(true); setWorld(name); }}>
                            {name} <span style={{ color: C.overlay0, fontWeight: 400 }}>{list.length}</span>
                        </button>
                    ))}
                </div>
                <div ref={board} className="pinz-board" data-zoom={zoom}
                     onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}>
                    {notes.map((n) => (
                        <div key={`${world}-${n.id}`} className="pinz-note" onPointerDown={grab(n)}
                             style={{ left: `${n.x}%`, top: `${n.y}%`, background: n.colour }}>
                            <span className="pinz-pin" aria-hidden="true">📌</span>
                            <strong>{n.title}</strong>
                            <p>{n.body}</p>
                        </div>
                    ))}
                </div>
                <div className="tui-line" style={{ color: C.overlay0 }}>
                    drag notes · <span style={{ color: C.subtext }}>+/-</span> zoom · <span style={{ color: C.subtext }}>1-3</span> worlds
                </div>
            </div>
        </Terminal>
    );
}
