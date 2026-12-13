import { useEffect, useRef, useState } from "react";
import { C, Terminal, seeded, useActive, useTick } from "./shared";
import { type Binaural, type Noise, NoizEngine, type Rain } from "./noizAudio";

const NOISES: Noise[] = ["off", "white", "pink", "brown"];
const BINAURALS: Binaural[] = ["off", "delta", "theta", "alpha", "beta", "gamma"];
const RAINS: Rain[] = ["off", "light", "calm", "heavy"];
const VIS_ROWS = 5;

type Row = "noise" | "bin" | "rain";
const COLOUR: Record<Row, string> = { noise: C.peach, bin: C.mauve, rain: C.sapphire };

/**
 * noiz in the page, and audible: picking a source starts real synthesis
 * (noizAudio.ts). The first click is the gesture the browser needs before
 * it allows sound. Leaving the card, or the tab, fades the sound out.
 */
export default function NoizDemo() {
    const [ref, active, onScreen] = useActive<HTMLDivElement>();
    const tick = useTick(active, 12);
    const engine = useRef<NoizEngine | null>(null);
    const [noise, setNoise] = useState<Noise>("brown");
    const [binaural, setBinaural] = useState<Binaural>("off");
    const [rain, setRain] = useState<Rain>("calm");
    const [levels, setLevels] = useState({ noise: 0.3, bin: 0.16, rain: 0.35 });
    const [playing, setPlaying] = useState(false);
    const [muted, setMuted] = useState(false);
    const [focus, setFocus] = useState<Row>("noise");
    const spectrum = useRef(new Uint8Array(128));

    const [error, setError] = useState("");
    const audible = playing && onScreen && !muted;
    useEffect(() => {
        const e = engine.current;
        if (!e) return;
        if (!audible) return e.hush();
        setError("");
        e.set({
            noise, noiseLevel: levels.noise,
            binaural, binLevel: levels.bin, tone: 300,
            rain, rainLevel: levels.rain,
            volume: 0.8,
        }).catch(() => setError("Rain unavailable. Try another sound."));
    }, [audible, noise, binaural, rain, levels]);
    useEffect(() => () => engine.current?.close(), []);

    /** Every control goes through here: the first one builds the engine. */
    const start = () => {
        if (!engine.current) {
            engine.current = new NoizEngine();
        }
        engine.current.resume();
        setPlaying(true);
    };
    const pick = <T,>(set: (v: T) => void, row: Row) => (value: T) => {
        set(value);
        setFocus(row);
        void start();
    };
    const cycle = <T,>(list: T[], value: T) => list[(list.indexOf(value) + 1) % list.length];

    const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
        const key = e.key;
        if (key === " " && e.target !== e.currentTarget) return;
        if (key === "n") pick(setNoise, "noise")(cycle(NOISES, noise));
        else if (key === "b") pick(setBinaural, "bin")(cycle(BINAURALS, binaural));
        else if (key === "r") pick(setRain, "rain")(cycle(RAINS, rain));
        else if (key === "m") setMuted((m) => !m);
        else if (key === "p" || key === " ") playing ? setPlaying(false) : void start();
        else if (key === "j" || key === "k") {
            const rows: Row[] = ["noise", "bin", "rain"];
            setFocus(rows[(rows.indexOf(focus) + (key === "j" ? 1 : 2)) % 3]);
        } else if (key === "h" || key === "l") {
            const step = key === "l" ? 0.05 : -0.05;
            setLevels((v) => ({ ...v, [focus]: Math.max(0, Math.min(1, v[focus] + step)) }));
        } else return;
        e.preventDefault();
    };

    // Visualizers: the analyser's spectrum while sound plays, a seeded
    // stand-in shape otherwise (the server render shows that too).
    if (audible && engine.current) engine.current.analyser.getByteFrequencyData(spectrum.current);
    const random = seeded(tick + 7);
    const bars = Array.from({ length: 10 }, (_, i) => {
        if (audible) return Math.round((spectrum.current[2 + i * 4] / 255) * VIS_ROWS * 1.3);
        const shape = noise === "white" ? 3 : noise === "pink" ? 4 - i * 0.25 : noise === "brown" ? 5 - i * 0.45 : 0;
        return Math.max(0, Math.round(shape + (active ? random() * 1.2 - 0.6 : 0)));
    });
    const sweep = binaural === "off" ? -1 : Math.round((Math.sin(tick * 0.35) * 0.5 + 0.5) * 6);
    const drops = Array.from({ length: VIS_ROWS }, () =>
        Array.from({ length: 7 }, () => {
            const r = random();
            const density = rain === "heavy" ? 0.35 : rain === "calm" ? 0.2 : rain === "light" ? 0.1 : 0;
            return r < density * 0.5 ? "|" : r < density ? "·" : " ";
        }).join(""));

    const option = <T extends string>(row: Row, list: T[], value: T, set: (v: T) => void) => (
        <div className="noiz-row">
            <span className="noiz-label" style={{ color: focus === row ? COLOUR[row] : C.subtext }}>
                {focus === row ? `[${row}]` : ` ${row} `}
            </span>
            {list.map((v) => (
                <button key={v} type="button" className="tui-hit"
                        aria-pressed={v === value} aria-label={`${row} ${v}`}
                        style={{ color: v === value ? COLOUR[row] : C.subtext, fontWeight: v === value ? 700 : 400 }}
                        onClick={() => pick(set, row)(v)}>{v}</button>
            ))}
        </div>
    );
    const slider = (row: Row, label: string, value: number, text: string) => (
        <div className="noiz-row" key={label}>
            <span className="noiz-label" style={{ color: COLOUR[row] }}> {label.padEnd(6)}</span>
            <input type="range" min="0" max="1" step=".01" value={value}
                   aria-label={`${label} level`} aria-valuetext={text} style={{accentColor: COLOUR[row]}}
                   onChange={(event) => {
                       const level = event.currentTarget.valueAsNumber;
                       setLevels((v) => ({ ...v, [row]: level }));
                       setFocus(row);
                       start();
                   }} />
            <span style={{ color: C.subtext }}> {text.padStart(5)}</span>
        </div>
    );

    return (
        <Terminal name="noiz" cols={42} rows={21} label="noiz, a terminal noise generator: playable demo"
                  innerRef={ref} onKeyDown={onKey}>
            <div className="noiz">
                <div className="noiz-row">
                    <span style={{ color: C.lavender, fontWeight: 700 }}> noiz </span>
                    <button type="button" className="tui-hit" style={{ color: playing ? C.green : C.text }}
                            onClick={() => (playing ? setPlaying(false) : void start())}>
                        {playing ? "Pause" : "Play mix"}
                    </button>
                </div>
                <div className="noiz-gap" />
                {option("noise", NOISES, noise, setNoise)}
                {option("bin", BINAURALS, binaural, setBinaural)}
                {option("rain", RAINS, rain, setRain)}
                <div className="noiz-gap" />
                {slider("noise", "noise", levels.noise, `${Math.round(levels.noise * 100)}%`)}
                {slider("bin", "bin", levels.bin, `${Math.round(levels.bin * 100)}%`)}
                {slider("rain", "rain", levels.rain, `${Math.round(levels.rain * 100)}%`)}
                <div className="noiz-row" role="status" style={{ color: C.subtext }}>
                    {error || (muted ? "Muted" : binaural !== "off" ? "300 Hz" : "")}
                </div>
                <div className="noiz-gap" />
                <div className="noiz-vis" aria-hidden="true">
                    {Array.from({ length: VIS_ROWS }, (_, row) => {
                        const level = VIS_ROWS - row;
                        return (
                            <div key={row} className="noiz-row">
                                {" "}
                                <span style={{ color: C.peach }}>
                                    {bars.map((h) => (h >= level ? "█" : " ")).join("")}
                                </span>
                                {"   "}
                                <span style={{ color: C.mauve }}>
                                    {Array.from({ length: 7 }, (_, c) => (c === sweep ? "▓" : sweep >= 0 ? "░" : " ")).join("")}
                                </span>
                                {"   "}
                                <span style={{ color: C.sapphire }}>{drops[row]}</span>
                            </div>
                        );
                    })}
                </div>
                <div className="noiz-gap" />
                <div className="noiz-row noiz-keys">
                    {[["n", "oise"], ["b", "in"], ["r", "ain"], ["m", "ute"], ["p", "lay"]].map(([k, rest]) => (
                        <span key={k} style={{ marginRight: "1.2ch" }}>
                            <span style={{ color: k === "m" ? C.green : k === "p" ? C.red : C.peach }}>{k}</span>
                            <span style={{ color: C.subtext }}>{rest}</span>
                        </span>
                    ))}
                </div>
            </div>
        </Terminal>
    );
}
