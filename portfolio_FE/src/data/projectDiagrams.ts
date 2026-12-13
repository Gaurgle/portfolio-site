/** Small node-and-line pictures of how a project works.
 * In the simple form, x is the step along the flow and y is a parallel branch (0 or 1).
 * A larger drawing sets `map` and places every node by hand.
 * Keep labels under 16 characters: the phone layout has 110px for each. */
type Side = "below" | "right" | "left-up";
type Node = { id: string; label: string; sub?: string; x?: number; y?: number; gate?: boolean };
type Link = [from: string, to: string, both?: boolean];
/** A hand-placed drawing: one set of positions for wide screens, one for phones. */
type Layout = { w: number; h: number; at: Record<string, [x: number, y: number, side: Side]> };
export type Diagram = { alt: string; nodes: Node[]; links: Link[]; map?: { wide: Layout; tall: Layout } };

export const projectDiagrams: Record<string, Diagram> = {
    bluetooth: {
        alt: "A Lua script drives the Android app. The app talks to the Bluetooth device and sends each run to a backend, which streams results to a browser.",
        nodes: [
            { id: "script", label: "Lua script", x: 0, y: 0 },
            { id: "app", label: "Android app", sub: "Kotlin, Compose", x: 1, y: 0 },
            { id: "device", label: "BLE device", sub: "GATT, LE Audio", x: 1, y: 1 },
            { id: "api", label: "Backend", sub: "Ktor, PostgreSQL", x: 2, y: 0 },
            { id: "web", label: "Browser", sub: "live results", x: 3, y: 0 },
        ],
        links: [["script","app"],["app","device",true],["app","api"],["api","web"]],
    },
    fleetz: {
        alt: "A Git sweep and a GitHub poll both feed one event queue. The queue updates the app state, and the terminal redraws.",
        nodes: [
            { id: "git", label: "Git sweep", x: 0, y: 0 },
            { id: "hub", label: "GitHub poll", x: 0, y: 1 },
            { id: "queue", label: "Event queue", sub: "with keystrokes", x: 1, y: 0 },
            { id: "state", label: "App state", x: 2, y: 0 },
            { id: "draw", label: "Terminal", sub: "redraw", x: 3, y: 0 },
        ],
        links: [["git","queue"],["hub","queue"],["queue","state"],["state","draw"]],
    },
    noiz: {
        alt: "A rain recording is trimmed, crossfaded end to start, and then played as a loop from memory.",
        nodes: [
            { id: "file", label: "Rain recording", x: 0, y: 0 },
            { id: "trim", label: "Trim", sub: "the quiet tail", x: 1, y: 0 },
            { id: "fade", label: "Crossfade", sub: "ends overlap", x: 2, y: 0 },
            { id: "loop", label: "Audio loop", sub: "from memory", x: 3, y: 0 },
        ],
        links: [["file","trim"],["trim","fade"],["fade","loop"]],
    },
    pinz: {
        alt: "A note's text and its position are saved in one Markdown file, and Git syncs that file.",
        nodes: [
            { id: "text", label: "Note text", x: 0, y: 0 },
            { id: "place", label: "Position", sub: "in the header", x: 0, y: 1 },
            { id: "file", label: "Markdown file", sub: "one per note", x: 1, y: 0 },
            { id: "git", label: "Git", sub: "sync", x: 2, y: 0 },
        ],
        links: [["text","file"],["place","file"],["file","git"]],
    },
    beatz: {
        alt: "The last good reading and the latest check go through freshness rules into a snapshot, which sets the status light.",
        nodes: [
            { id: "good", label: "Last reading", sub: "result and time", x: 0, y: 0 },
            { id: "try", label: "Latest check", x: 0, y: 1 },
            { id: "rules", label: "Freshness rules", x: 1, y: 0 },
            { id: "snap", label: "Snapshot", x: 2, y: 0 },
            { id: "light", label: "Status light", sub: "dims when stale", x: 3, y: 0 },
        ],
        links: [["good","rules"],["try","rules"],["rules","snap"],["snap","light"]],
    },
    relay: {
        alt: "I write the tickets. A lead agent hands each one out through a dispatch gate to a worker, a reviewer or a small agent. A worker writes only inside its own branch, a reviewer writes nothing, and a ship gate sits before main. An advisor and an architect sit beside the lead, and a handoff file carries the state between leads.",
        nodes: [
            { id: "me", label: "Me", sub: "write the tickets" },
            { id: "advisor", label: "Advisor", sub: "second opinion" },
            { id: "lead", label: "Lead", sub: "hands out work" },
            { id: "architect", label: "Architect", sub: "the code map" },
            { id: "baton", label: "Handoff file", sub: "the baton" },
            { id: "dispatch", label: "dispatch gate", gate: true },
            { id: "worker", label: "Worker", sub: "one ticket" },
            { id: "reviewer", label: "Reviewer", sub: "writes nothing" },
            { id: "small", label: "Small agents", sub: "lookups" },
            { id: "scope", label: "scope gate", gate: true },
            { id: "branch", label: "Own branch", sub: "own worktree" },
            { id: "ship", label: "ship gate", gate: true },
            { id: "main", label: "main", sub: "what ships" },
        ],
        links: [
            ["me","lead"],["advisor","lead"],["lead","architect"],["lead","baton"],["lead","dispatch"],
            ["dispatch","worker"],["dispatch","reviewer"],["dispatch","small"],
            ["worker","scope"],["scope","branch"],["branch","ship"],["reviewer","ship"],["ship","main"],
        ],
        map: {
            wide: { w: 720, h: 492, at: {
                me: [360,24,"right"], advisor: [120,124,"below"], lead: [360,124,"below"], architect: [600,124,"below"],
                baton: [600,222,"right"], dispatch: [360,222,"left-up"],
                worker: [120,306,"below"], reviewer: [360,306,"below"], small: [600,306,"below"],
                scope: [120,384,"right"], branch: [120,440,"below"], ship: [360,440,"below"], main: [600,440,"below"],
            } },
            tall: { w: 340, h: 470, at: {
                me: [170,16,"right"], advisor: [56,104,"below"], lead: [170,104,"below"], architect: [284,104,"below"],
                baton: [284,196,"below"], dispatch: [170,200,"left-up"],
                worker: [56,290,"below"], reviewer: [170,290,"below"], small: [284,290,"below"],
                scope: [56,366,"right"], branch: [56,420,"below"], ship: [170,420,"below"], main: [284,420,"below"],
            } },
        },
    },
    askz: {
        alt: "A question goes to an agent loop that talks to a local model. Tool calls pass a permission check before they read the project board.",
        nodes: [
            { id: "ask", label: "Question", x: 0, y: 0 },
            { id: "loop", label: "Agent loop", sub: "Kotlin", x: 1, y: 0 },
            { id: "model", label: "Local model", sub: "Ollama", x: 1, y: 1 },
            { id: "gate", label: "Permissions", sub: "member or guest", x: 2, y: 0 },
            { id: "tools", label: "Read-only tools", sub: "project board", x: 3, y: 0 },
        ],
        links: [["ask","loop"],["loop","model",true],["loop","gate"],["gate","tools"]],
    },
    syncz: {
        alt: "One machine pushes a config change to a shared Git repository. syncz on another machine fetches it without merging and sends a notification.",
        nodes: [
            { id: "from", label: "One machine", sub: "pushes a change", x: 0, y: 0 },
            { id: "git", label: "Git repos", sub: "shared config", x: 1, y: 0 },
            { id: "syncz", label: "syncz", sub: "fetches, no merge", x: 2, y: 0 },
            { id: "to", label: "Another machine", sub: "gets a notice", x: 3, y: 0 },
        ],
        links: [["from","git"],["git","syncz"],["syncz","to"]],
    },
    "noiz-kmp": {
        alt: "Touch input in the Compose interface goes through shared Kotlin code and a C interface to a Rust engine that renders the audio.",
        nodes: [
            { id: "touch", label: "Touch", sub: "Compose UI", x: 0, y: 0 },
            { id: "kotlin", label: "Kotlin", sub: "shared code", x: 1, y: 0 },
            { id: "c", label: "C interface", sub: "through JNA", x: 2, y: 0 },
            { id: "rust", label: "Rust engine", sub: "renders audio", x: 3, y: 0 },
        ],
        links: [["touch","kotlin"],["kotlin","c"],["c","rust"]],
    },
};

/** Index projects whose page is a diagram, with no screenshots. Title matches projects.ts. */
export const sketchPages: { slug: string; title: string; more?: [heading: string, text: string][] }[] = [
    { slug: "relay", title: "Relay", more: [
        ["", "A lead agent runs the work. It hands each ticket to a worker, which gets one branch and one worktree. A reviewer in a separate session reads every diff and can't edit anything. Small agents do the lookups."],
        ["", "Only the lead can start other agents, and it picks which model each job gets. Most of the code is written by the cheaper models."],
        ["", "The state lives in a handoff file and on the issue board. Any lead can read them and take over, on another machine too."],
        ["", "The rules run as hooks. A hook blocks a worker that writes outside its ticket, and a push nobody approved."],
        ["", "The lead merges when tests and review pass. Releases wait for me."],
        ["", "It runs on Claude Code, in about ten repositories so far."],
    ] },
    { slug: "askz", title: "askz", more: [
        ["", "People in a project ask it things like \"what is blocked?\" or \"which projects are behind?\". It answers from the data we give it and nothing else."],
        ["", "The model gets a handful of read-only tools. It picks one and answers from what the tool returns. This is plain tool calling. There is no document search as in RAG and no MCP server. The tools are part of the program."],
        ["", "It runs on a local model and the data never leaves the machine."],
        ["", "A guest gets counts and dates from the tools. A member also gets names."],
        ["", "I use it through Slack."],
        ["", "The agent loop is one Kotlin class, written without a framework."],
    ] },
    { slug: "syncz", title: "syncz" },
    { slug: "noiz-kmp", title: "noiz-kmp" },
];
