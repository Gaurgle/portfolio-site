import { useEffect, useState } from "react";
import { C, cells, Pane, Terminal, useActive, useTick } from "./shared";

type Light = "up" | "late" | "down" | "off";
const LIGHT: Record<Light, string> = { up: C.green, late: C.yellow, down: C.red, off: C.overlay0 };

/** Made-up machines and services: the demo shows the tool, not a fleet. */
const MACHINES = [
    { name: "anvil", uptime: "41 d", disk: 0.62, load: 0.3, mem: 0.52 },
    { name: "forge", uptime: "3 d", disk: 0.48, load: 0.12, mem: 0.64 },
];
const DEVICES: [string, boolean, string?][] = [
    ["ada-phone", true], ["lathe", true], ["bo-phone", false, "seen 06:12"], ["kiln", true],
];
const SERVICES = [
    { name: "backups", source: "healthchecks", uptime: "99.9%" },
    { name: "nightly-sync", source: "healthchecks", uptime: "98.2%" },
    { name: "claude.com", source: "statuspage", uptime: "99.7%" },
    { name: "github.com", source: "statuspage", uptime: "100%" },
    { name: "media-bucket", source: "cloudwatch", uptime: "100%" },
];
const HISTORY = 16;

/**
 * beatz, scripted: one light per service. Meters breathe, a scheduled job
 * runs late, turns yellow, then checks in green again. A stale source is
 * never shown green, which is the tool's whole point.
 */
export default function BeatzDemo() {
    const [ref, active] = useActive<HTMLDivElement>();
    const tick = useTick(active, 4);
    const [clock, setClock] = useState("08:00:00");
    useEffect(() => {
        if (!active) return;
        setClock(new Date().toTimeString().slice(0, 8));
    }, [active, tick]);

    const scene = Math.floor(tick / 8) % 6;
    const late = scene >= 2 && scene < 5;
    const blink = tick % 2 === 0;
    const lights: Light[] = SERVICES.map((s) => (s.name === "nightly-sync" && late ? "late" : "up"));
    const counts = { up: lights.filter((l) => l === "up").length + 4, late: late ? 1 : 0 };
    const breathe = (base: number, phase: number) => Math.max(0, Math.min(1, base + Math.sin(tick * 0.4 + phase) * 0.06));

    return (
        <Terminal name="beatz" cols={74} rows={21} label="beatz, a terminal heartbeat monitor: scripted replica" innerRef={ref}>
            <div className="beatz">
                <div className="tui-line">
                    <span style={{ color: C.lavender, fontWeight: 700 }}>beatz</span>
                    <span style={{ color: C.overlay0 }}> v0.1.1 · orchard</span>
                    <span className="tui-spacer" />
                    {counts.late > 0 && <span style={{ color: C.yellow }}>1 late  </span>}
                    <span style={{ color: C.green }}>{counts.up} up  </span>
                    <span style={{ color: C.overlay0 }}>1 off  </span>
                    <span style={{ color: C.subtext }}>{clock}</span>
                </div>
                <div className="beatz-top">
                    <Pane title="¹machines" focused className="beatz-machines">
                        {MACHINES.map((m, i) => (
                            <div key={m.name} className="beatz-machine">
                                <div className="tui-line">
                                    <span style={{ color: C.green }}>● </span>
                                    <span style={{ color: C.text, fontWeight: 700 }}>{m.name}</span>
                                    <span style={{ color: C.overlay0 }}>&nbsp;&nbsp;up {m.uptime}</span>
                                    <span className="tui-spacer" />
                                    <span style={{ color: C.overlay0 }}>tailscale</span>
                                </div>
                                {([["disk", breathe(m.disk, i), "%"], ["load", breathe(m.load, i + 2), ""], ["mem", breathe(m.mem, i + 4), "%"]] as const).map(([label, v, unit]) => (
                                    <div key={label} className="tui-line">
                                        <span style={{ color: C.subtext }}>{label.padEnd(5)}</span>
                                        <span style={{ color: v > 0.8 ? C.peach : C.teal }}>{cells(v, 14)}</span>
                                        <span className="tui-spacer" />
                                        <span style={{ color: C.subtext }}>{unit ? `${Math.round(v * 100)}%` : v.toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </Pane>
                    <Pane title="³devices" className="beatz-devices">
                        <div className="tui-line" style={{ color: C.subtext }}>3 online  1 offline</div>
                        {DEVICES.map(([name, online, seen], i) => (
                            <div key={name} className="tui-line">
                                <span style={{ color: online ? C.green : C.overlay0 }}>{online ? "●" : "○"}</span>
                                <span style={{ color: C.mauve }}>{i === 0 && blink ? "▶" : " "}</span>
                                <span style={{ color: online ? C.text : C.overlay0 }}> {name}</span>
                                <span className="tui-spacer" />
                                <span style={{ color: C.overlay0 }}>{online ? "online" : seen}</span>
                            </div>
                        ))}
                    </Pane>
                </div>
                <Pane title="²services" right={<span style={{ color: C.overlay0 }}>o sort: state</span>} className="beatz-services">
                    <div className="tui-line" style={{ color: C.overlay0 }}>
                        <span className="beatz-col-name">   name</span>
                        <span className="beatz-col-src">source</span>
                        <span className="beatz-col-up">uptime</span>
                        <span>history</span>
                    </div>
                    {SERVICES.map((s, i) => {
                        const light = lights[i];
                        return (
                            <div key={s.name} className="tui-line">
                                <span className="beatz-col-name">
                                    <span style={{ color: LIGHT[light], opacity: light === "late" && !blink ? 0.35 : 1, transition: "opacity .3s, color .6s" }}> ● </span>
                                    <span style={{ color: C.text }}>{s.name}</span>
                                </span>
                                <span className="beatz-col-src" style={{ color: C.subtext }}>{s.source}</span>
                                <span className="beatz-col-up" style={{ color: C.subtext }}>{s.uptime}</span>
                                <span>
                                    {Array.from({ length: HISTORY }, (_, h) => {
                                        const recent = h === HISTORY - 1;
                                        const colour = recent ? LIGHT[light] : s.name === "nightly-sync" && h === 6 ? C.yellow : C.green;
                                        return <span key={h} style={{ color: colour, opacity: recent ? 1 : 0.55, transition: "color .6s" }}>▮</span>;
                                    })}
                                </span>
                            </div>
                        );
                    })}
                </Pane>
            </div>
        </Terminal>
    );
}
