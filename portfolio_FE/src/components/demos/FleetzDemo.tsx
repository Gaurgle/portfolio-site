import { C, Pane, seeded, Terminal, useActive, useTick } from "./shared";

type Repo = { name: string; behind?: number; ahead?: number; dirty?: number; ci: "pass" | "fail" | "run" | "none"; wt?: boolean };

/** The fleet on screen: only public repositories. */
const REPOS: Repo[] = [
    { name: "fleetz", ci: "run", ahead: 1 },
    { name: "notez", ci: "pass", behind: 3 },
    { name: "pinz", ci: "pass", wt: true },
    { name: "noiz", ci: "pass" },
    { name: "repoz", ci: "pass", dirty: 2 },
    { name: "portfolio-site", ci: "pass", behind: 1 },
    { name: "clockz", ci: "none" },
    { name: "codez", ci: "pass" },
    { name: "spaze", ci: "fail" },
];
const TABS = ["Info", "Commits", "Graph", "Branches", "CI"];
const COMMITS = [
    ["a41f9c2", "fix: fetch without blobs so big pushes don't hang"],
    ["9be01d7", "feat(ci): rerun a failed job from the inspector"],
    ["5c2e8aa", "refactor: poll on GitHub's rate-limit budget"],
    ["e07b3f1", "feat: worktree badges in the repo list"],
    ["71d4c90", "fix(fetch): kill a stalled fetch and its tmp packs"],
    ["2fa6e15", "feat: contributions strip, local and GitHub"],
];
const LAMP = { pass: C.green, fail: C.red, run: C.peach, none: C.surface1 };
const STEP = 9; // ticks per scripted beat

/**
 * fleetz, scripted: the cursor walks the fleet, the right pane steps
 * through its tabs, a CI run finishes green, and a fetch brings commits in.
 */
export default function FleetzDemo() {
    const [ref, active] = useActive<HTMLDivElement>();
    const tick = useTick(active, 6);
    const beat = Math.floor(tick / STEP);
    const selected = beat % REPOS.length;
    const tab = Math.floor(beat / 2) % TABS.length;
    // The story loops every 12 beats: CI goes green, then a fetch lands.
    const scene = beat % 12;
    const ciDone = scene >= 3;
    const fetched = scene >= 5;
    const blink = tick % 6 < 3;
    const repo = REPOS[selected];
    const random = seeded(41);
    const weeks = 30;

    const lamp = (r: Repo) => {
        const state = r.ci === "run" && ciDone ? "pass" : r.ci;
        return <span style={{ color: LAMP[state], opacity: state === "run" && !blink ? 0.35 : 1, transition: "opacity .25s" }}>◉</span>;
    };

    return (
        <Terminal name="fleetz" cols={78} rows={22} label="fleetz, a multi-repository dashboard: scripted replica" innerRef={ref}>
            <div className="fleetz">
                <div className="tui-line">
                    <span style={{ color: C.lavender, fontWeight: 700 }}>fleetz</span>
                    <span style={{ color: C.overlay0 }}> v0.7.1</span>
                    <span className="tui-spacer" />
                    <span style={{ color: C.green }}>● github connected</span>
                    <span style={{ color: C.red, opacity: blink ? 1 : 0.5, transition: "opacity .4s" }}>  ◉ watch</span>
                    <span style={{ color: C.overlay0 }}>  swept 14:0{Math.min(9, 2 + scene)}</span>
                </div>
                <div className="fleetz-grid">
                    <Pane title={<>[1] repos · <span style={{ color: C.teal }}>since 1 week</span></>} focused className="fleetz-list">
                        {REPOS.map((r, i) => (
                            <div key={r.name} className="tui-line"
                                 style={{ background: i === selected ? C.surface0 : "transparent", transition: "background .2s" }}>
                                <span style={{ color: i === selected ? C.lavender : C.overlay0 }}>{i === selected ? "▌" : " "}</span>
                                <span style={{ color: C.text }}>{r.name}</span>
                                <span className="tui-spacer" />
                                {r.behind && (r.name !== "notez" || !fetched) && <span style={{ color: C.yellow }}>{r.behind}↓ </span>}
                                {r.name === "pinz" && fetched && <span style={{ color: C.yellow }}>2↓ </span>}
                                {r.ahead && <span style={{ color: C.teal }}>{r.ahead}↑ </span>}
                                {r.dirty && <span style={{ color: C.peach }}>{r.dirty}! </span>}
                                {r.wt && <span style={{ color: C.mauve }}>WT </span>}
                                {lamp(r)}
                            </div>
                        ))}
                        <div className="tui-line fleetz-sum" style={{ color: C.subtext }}>
                            {fetched ? "2↓" : "4↓"} · 1↑ · 2! · {fetched ? 6 : 5} synced · 3 PRs
                        </div>
                    </Pane>
                    <Pane className="fleetz-view"
                          title={<>[2] {TABS.map((t, i) => (
                              <span key={t} style={{ color: i === tab ? C.lavender : C.overlay0, fontWeight: i === tab ? 700 : 400 }}>{t} </span>
                          ))}</>}>
                        <div className="tui-line">
                            <span style={{ color: C.subtext }}>local</span><span className="tui-spacer" />
                            <span style={{ color: C.subtext }}>remote</span>
                        </div>
                        <div className="tui-line">
                            <span style={{ color: C.text }}>~/repos/{repo.name}</span><span className="tui-spacer" />
                            <span style={{ color: C.text }}>Gaurgle/{repo.name}</span>
                        </div>
                        <div className="tui-line">
                            <span style={{ color: C.green }}>* main</span><span className="tui-spacer" />
                            <span style={{ color: C.subtext }}>CI {lamp(repo)} main</span>
                        </div>
                        <div className="tui-rule" />
                        {COMMITS.map((_, i) => {
                            const row = (i + selected) % COMMITS.length;
                            return (
                                <div key={i} className="tui-line">
                                    <span style={{ color: tab === 2 ? C.mauve : C.surface1 }}>{tab === 2 ? (i === 2 ? "├─╮ " : "│ ● ") : "● "}</span>
                                    <span style={{ color: C.peach }}>{COMMITS[row][0]} </span>
                                    <span style={{ color: C.text }}>{COMMITS[row][1]}</span>
                                </div>
                            );
                        })}
                    </Pane>
                </div>
                <Pane title="[4] contributions" className="fleetz-strip">
                    {Array.from({ length: 4 }, (_, row) => (
                        <div key={row} className="tui-line fleetz-squares">
                            {Array.from({ length: weeks }, (_, w) => {
                                const r = random();
                                const level = w === weeks - 1 && row === 3 && fetched ? 4 : Math.floor(r * r * 5);
                                const colour = [C.surface0, "#40603f", "#5f8f5c", "#86c07f", C.green][level];
                                return <span key={w} style={{ color: colour, transition: "color .6s" }}>■</span>;
                            })}
                        </div>
                    ))}
                </Pane>
                <div className="tui-line" style={{ color: C.overlay0 }}>
                    <span style={{ color: C.green }}>j/k</span>&nbsp;move&nbsp;&nbsp;
                    <span style={{ color: fetched && scene < 7 ? C.green : C.subtext }}>f</span>&nbsp;fetch&nbsp;&nbsp;
                    <span style={{ color: C.subtext }}>[ ]</span>&nbsp;tabs&nbsp;&nbsp;
                    <span style={{ color: C.subtext }}>/</span>&nbsp;search&nbsp;&nbsp;
                    <span style={{ color: C.subtext }}>⏎</span>&nbsp;lazygit
                </div>
            </div>
        </Terminal>
    );
}
