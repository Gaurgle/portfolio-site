export const projects = [
  /* ============================ featured ============================ */
  {
    projectTitle: "IMRSV Music",
    slug: "studio",
    description:
      "I run the studio’s IT: servers on Tailscale, scheduled cron jobs and backups to S3 and drives on & off prem. On top of that I build the in-house tools, from release checks in Kotlin to weekly summaries per domain, to local inference helpers via slack and other tools.",
    tags: ["System design", "Kotlin", "AI", "Automation"],
    image: null,
    link: "#",
    featured: true,
    featuredOrder: 1,
  },
  {
    projectTitle: "Bluetooth Test Platform",
    slug: "bluetooth",
    description:
      "An Android app that explores a device’s GATT services and runs Lua-scripted tests on real hardware. A Ktor and PostgreSQL backend stores every run, and a Svelte dashboard follows it live. The app works offline and syncs when it’s back on the network.",
    tags: [
      "Kotlin",
      "Compose",
      "BLE",
      "LE Audio",
      "Lua",
      "Ktor",
      "PostgreSQL",
      "Svelte",
    ],
    image: [
      "/pictures/ble-app-1.webp",
      "/pictures/ble-app-2.webp",
      "/pictures/wtp-1.webp",
      "/pictures/wtp-2.webp",
      "/pictures/wtp-3.webp",
    ],
    link: "#",
    featured: true,
    featuredOrder: 3,
  },
  {
    projectTitle: "fleetz",
    description:
      "A terminal dashboard for all my repos. It shows unpushed commits, CI runs with their jobs, commit graphs and open PRs, and it copies paths. It doesn’t commit or push. That’s what lazygit is for.",
    tags: ["Rust", "ratatui", "tokio", "GitHub API", "Git"],
    image: "/pictures/fleetz.webp",
    link: "https://github.com/Gaurgle/fleetz",
    demo: "fleetz" as const,
    featured: true,
    featuredOrder: 4,
  },
  {
    projectTitle: "noiz",
    description:
      "A terminal noise generator for focus. It makes pink, clay and brown noise and binaural tones in real time, with recorded rain on top. Set a timer and it fades out and signs off in Morse. I use it most days to lock in and zone out.",
    tags: ["Rust", "cpal", "ratatui", "DSP"],
    image: "/pictures/noiz.webp",
    link: "https://github.com/Gaurgle/noiz",
    demo: "noiz" as const,
    featured: true,
    featuredOrder: 2,
  },
  {
    projectTitle: "beatz",
    description:
      "A heartbeat monitor for my servers and scheduled jobs. It reads healthchecks.io, public status pages and my machines over Tailscale, and warns when a job misses its check-in. A live network view traces ping and the path out.",
    tags: ["Rust", "ratatui", "Tailscale", "AWS", "Monitoring"],
    image: null,
    link: "#",
    demo: "beatz" as const,
    wip: true,
    featured: true,
    featuredOrder: 6,
  },
  {
    projectTitle: "pinz",
    description:
      "A pinboard in the terminal. Every note is its own Markdown file in a private Git repo, and pinz sync keeps my machines level through GitHub. Mark a pin to 'pick up', and syncz shows it on my other machines.",
    tags: ["Rust", "ratatui", "Git"],
    image: "/pictures/pinz.webp",
    link: "https://github.com/Gaurgle/pinz",
    demo: "pinz" as const,
    featured: true,
    featuredOrder: 5,
  },

  /* =========================== more projects =========================== */
  {
    projectTitle: "Relay",
    description:
      "My workflow for building with coding agents, used in several of my projects. A lead agent hands each task to a worker in its own Git worktree, and a separate reviewer checks every diff. Hooks block risky commands. The memory lives in a handoff file and on the issue board, synced through GitHub, so when a lead’s context fills up it writes a handoff and a fresh lead takes over where it stopped. Can do agent to agent handoffs and is soon harness-agnostic",
    tags: ["Agentic development", "Claude Code", "Workflow"],
    image: null,
    link: "#",
  },
  {
    projectTitle: "Audio Watermarking",
    description:
      "Hides a signed, encrypted mark in audio so a leaked copy can be traced back to where it came from. The threat model, the robustness requirements and the psychoacoustic tuning are mine. Agentically built in C++.",
    tags: ["DSP", "Psychoacoustics", "Security", "JUCE / C++"],
    image: ["/pictures/wm-1.webp", "/pictures/wm-2.webp"],
    link: "#",
    wip: true,
  },
  {
    projectTitle: "askz",
    description:
      "A narrow agent that answers a team's questions from a fixed set of data.",
    tags: ["Kotlin", "Ollama", "Tool calling", "Evals"],
    image: null,
    link: "#",
    wip: true,
  },
  {
    projectTitle: "syncz",
    description:
      "Watches the Git repos I share between machines, such as my config and my pinz board. It tells me what changed on the other machines before I pull.",
    tags: ["Rust", "Swift", "Git", "macOS"],
    image: null,
    link: "#",
    wip: true,
  },
  {
    projectTitle: "glanze",
    description:
      "A macOS menu bar app that shows which of my coding-agent sessions is waiting for me. It starts with Claude Code, and other agents can plug in without changing the app.",
    tags: ["Swift", "macOS", "Claude Code hooks"],
    image: null,
    link: "#",
    wip: true,
  },
  {
    projectTitle: "notez",
    description:
      "Notes and todos from the terminal, kept as Markdown files in Git. A flag decides where a note goes: into the project repo, into my private notes that sync between machines, or nowhere but this machine. A note can carry a due date, and the agenda lists everything dated in one place.",
    tags: ["Rust", "CLI", "Local-first"],
    image: [
      "/pictures/notez-local.webp",
      "/pictures/notez-global.webp",
      "/pictures/todoz-local.webp",
      "/pictures/todoz-global.webp",
    ],
    link: "https://github.com/Gaurgle/notez",
  },
  {
    projectTitle: "noiz-kmp",
    description:
      "A focus-noise app with nothing on the screen but one blob. You touch it and the sound follows: moving your finger shifts the mood of the noise and rain, rather than one setting at a time. Rust makes the audio behind a Kotlin Multiplatform app, Android first.",
    tags: ["Rust", "Kotlin Multiplatform", "Compose", "Android", "FFI"],
    image: null,
    link: "#",
    wip: true,
  },
  {
    projectTitle: "airwavez",
    description:
      "A set of LE Audio and Auracast tools I’m designing on one shared base: an instrument that checks a broadcast, a transmitter on the nRF5340, and translated audio over the broadcast. Design documents so far, with the hardware ordered.",
    tags: ["LE Audio", "Auracast", "nRF5340", "System design"],
    image: null,
    link: "#",
    wip: true,
  },
  {
    projectTitle: "zalary",
    description:
      "A Swedish salary calculator in the terminal. Pick what a number stands for, such as gross, net, invoice or hourly rate, and it works out the rest of the chain, for employment or for your own company.",
    tags: ["Rust", "ratatui"],
    image: "/pictures/zalary.webp",
    link: "#",
  },
  {
    projectTitle: "spaze",
    description:
      "A team chat in the terminal that you host yourself, with notes and todos captured inline as you talk. Early days: two terminals can chat through a local server.",
    tags: ["Rust", "WebSocket", "SQLite", "TUI"],
    image: null,
    wip: true,
    link: "https://github.com/Gaurgle/spaze",
  },
  {
    projectTitle: "codez & stdz",
    description:
      "Two small terminal dictionaries. codez explains 236 status and error codes across ten domains, from HTTP and git to Bluetooth ATT and Zephyr errno. stdz is a searchable guide to the Kotlin standard library, with signatures, short examples and the common gotchas.",
    tags: ["Rust", "ratatui", "CLI", "Kotlin"],
    image: "/pictures/stdz.webp",
    link: "https://github.com/Gaurgle/codez",
  },
  {
    projectTitle: "Studio Tools",
    description:
      "A Kotlin tool for IMRSV Music that automates studio tasks that are boring, repetitive and error-prone. Another tool drafts our weekly report for review in Slack.",
    tags: ["Kotlin", "Slack", "AI", "Automation"],
    image: "/pictures/release-pipeline.webp",
    link: "#",
    wip: true,
    // The screenshot is a mockup, not the live tool.
    mockup: true,
  },
  {
    projectTitle: "This Site",
    description:
      "The clouds here are volumes drawn in WebGL. Click ROOS to open the hidden terminal.",
    tags: ["Astro", "React", "WebGL2", "Tailwind"],
    image: [
      "/pictures/portfolio-1.webp",
      "/pictures/portfolio-2.webp",
      "/pictures/portfolio-3.webp",
    ],
    link: "https://github.com/Gaurgle/portfolio-site",
    demoUrl: "https://andreasroos.vercel.app",
  },
];
