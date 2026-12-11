export const projects = [
  /* ============================ featured ============================ */
  {
    projectTitle: "Bluetooth Test Platform",
    description:
      "An Android workbench and web dashboard for testing Bluetooth LE devices, with test sequences written in Lua.",
    tags: ["Kotlin", "Compose", "BLE", "LE Audio", "Lua", "Ktor", "PostgreSQL", "Svelte"],
    image: [
      "/pictures/ble-app-1.webp",
      "/pictures/ble-app-2.webp",
      "/pictures/wtp-1.webp",
      "/pictures/wtp-2.webp",
      "/pictures/wtp-3.webp",
    ],
    link: "#",
    featured: true,
    featuredOrder: 1,
    details: {
      long:
        "Built at Sigma Connectivity. The Android app finds devices, walks their GATT tables, decodes LE Audio capabilities and runs scripted tests. I designed the Lua API, so testers write new sequences without a new app release. A Ktor backend keeps scripts, devices and results together, and a Svelte dashboard follows a run live over server-sent events.",
      highlights: [
        "Lua test sequences, no app release needed",
        "LE Audio capability decoding",
        "Live runs in the browser",
      ],
    },
  },
  {
    projectTitle: "fleetz",
    description:
      "A live terminal dashboard for every repository on every machine: what's behind, what's dirty, which PRs are open, which CI runs failed.",
    tags: ["Rust", "ratatui", "tokio", "GitHub API", "Git"],
    image: "/pictures/fleetz.webp",
    link: "https://github.com/Gaurgle/fleetz",
    demo: "fleetz",
    featured: true,
    featuredOrder: 2,
    details: {
      long:
        "I work across many repos and several machines, often with coding agents running in them. fleetz shows the whole fleet at once and acts on it: fetch, prune branches, rerun CI, open lazygit. It spaces its polls to last out GitHub's hourly rate limit, and it fetches without file contents, with a watchdog that kills a stalled fetch.",
      highlights: [
        "Polls on GitHub's rate-limit budget",
        "Commit graph ported from lazygit",
        "v0.7, used every day",
      ],
    },
  },
  {
    projectTitle: "noiz",
    description:
      "Noise in your terminal: white, pink or brown, synthesised live, with binaural tones and rain on top.",
    tags: ["Rust", "cpal", "ratatui", "DSP"],
    image: "/pictures/noiz.webp",
    link: "https://github.com/Gaurgle/noiz",
    demo: "noiz",
    featured: true,
    featuredOrder: 3,
    details: {
      long:
        "Every layer is synthesised on the audio thread and crossfades over a second and a half, so nothing ever clicks. Rain recordings become seamless loops at startup: trimmed, resampled to the device, joined with an equal-power crossfade. The demo here runs a Web Audio copy of the engine. Pick a sound.",
      highlights: [
        "Real-time synthesis on the audio callback",
        "Seamless loops built at startup",
        "A timer that fades out and signs off in Morse",
      ],
    },
  },
  {
    projectTitle: "beatz",
    description:
      "A heartbeat monitor for the terminal. One light per service or machine, and it never shows a green it can't vouch for.",
    tags: ["Rust", "ratatui", "Tailscale", "AWS", "Monitoring"],
    image: null,
    link: "#",
    demo: "beatz",
    wip: true,
    featured: true,
    featuredOrder: 4,
    details: {
      long:
        "beatz reads healthchecks.io, status pages, machines over Tailscale and SSH, and storage metrics from CloudWatch. A stale source dims and says since when, instead of staying green. It signs its own AWS requests with a key that can read metrics and nothing else.",
      highlights: [
        "Stale is never green",
        "Hand-rolled SigV4 with a metrics-only key",
        "Works without colour, through letters and shapes",
      ],
    },
  },
  {
    projectTitle: "pinz",
    description:
      "A corkboard in the terminal. Pan, zoom and move notes around; boards sync through your own Git repository.",
    tags: ["Rust", "ratatui", "Git"],
    image: "/pictures/pinz.webp",
    link: "https://github.com/Gaurgle/pinz",
    demo: "pinz",
    featured: true,
    featuredOrder: 5,
    details: {
      long:
        "A terminal can't zoom smoothly, so pinz has a ladder instead: clusters, titles, previews, the full note. Each rung draws notes differently. The core has no UI, so the same board also runs inside a desktop app. Drag the notes in the demo.",
      highlights: [
        "Four-rung zoom ladder",
        "Git-backed sync with guarded recovery",
        "brew install Gaurgle/tap/pinz",
      ],
    },
  },

  /* =========================== more projects =========================== */
  {
    projectTitle: "Relay",
    description:
      "How I run coding agents: a lead hands tickets to worker and reviewer agents, with a handoff file as the baton. fleetz, notez and beatz are built this way.",
    tags: ["Agentic development", "Claude Code", "Workflow"],
    image: null,
    link: "#",
  },
  {
    projectTitle: "Audio Watermarking",
    description:
      "Experimental leak tracing: a different identifier hidden in each recipient's copy of a recording, meant to survive trimming and compression without being heard.",
    tags: ["DSP", "Psychoacoustics", "Security", "JUCE / C++"],
    image: ["/pictures/wm-1.webp", "/pictures/wm-2.webp"],
    link: "#",
    wip: true,
  },
  {
    projectTitle: "askz",
    description:
      "A local LLM agent that answers team-status questions from a project board through read-only tools, with guest access that redacts names. An eval suite keeps it honest.",
    tags: ["Kotlin", "Ollama", "Tool calling", "Evals"],
    image: null,
    link: "#",
    wip: true,
  },
  {
    projectTitle: "syncz",
    description:
      "Watches shared config repos across machines and flags incoming changes without merging them. CLI plus a macOS menu-bar app.",
    tags: ["Rust", "Swift", "Git", "macOS"],
    image: null,
    link: "#",
    wip: true,
  },
  {
    projectTitle: "glanze",
    description:
      "A menu-bar light for each running coding agent, so you see which one needs you without checking every terminal.",
    tags: ["Swift", "macOS", "Claude Code hooks"],
    image: null,
    link: "#",
    wip: true,
  },
  {
    projectTitle: "notez",
    description:
      "Notes and todos kept next to a project without committing them to it. Private, shared and scratch notes, searchable from the terminal.",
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
    projectTitle: "codez",
    description:
      "Look up any status or error code from the terminal: HTTP, exit codes, git, Docker, errno, and BLE HCI and ATT errors.",
    tags: ["Rust", "CLI", "TUI"],
    image: null,
    link: "https://github.com/Gaurgle/codez",
  },
  {
    projectTitle: "noiz-kmp",
    description:
      "noiz on a phone: one blob you touch to shape the sound. The Rust engine sits behind a C API and plays through Kotlin Multiplatform.",
    tags: ["Rust", "Kotlin Multiplatform", "Compose", "Android", "FFI"],
    image: null,
    link: "#",
    wip: true,
  },
  {
    projectTitle: "airwavez",
    description:
      "Design work on tools for running Auracast in practice: checking broadcasts, mapping coverage, and sharing audio in a venue.",
    tags: ["LE Audio", "Auracast", "nRF5340", "System design"],
    image: null,
    link: "#",
    wip: true,
  },
  {
    projectTitle: "zalary",
    description:
      "Swedish salary maths in the terminal. Work backwards from a salary, take-home or invoice; income tax computed exactly to the 2026 tables.",
    tags: ["Rust", "ratatui"],
    image: "/pictures/zalary.webp",
    link: "#",
  },
  {
    projectTitle: "repoz",
    description:
      "One command that shows which repos need pulling, which have unpushed commits, and where you left unfinished work.",
    tags: ["Bash", "GitHub CLI", "jq"],
    image: "/pictures/repoz.webp",
    link: "https://github.com/Gaurgle/repoz",
  },
  {
    projectTitle: "spaze",
    description:
      "Self-hosted team chat for the terminal, organised around projects. Messages are signed per device with Ed25519.",
    tags: ["Rust", "WebSocket", "SQLite", "TUI"],
    image: null,
    wip: true,
    link: "https://github.com/Gaurgle/spaze",
  },
  {
    projectTitle: "stdz",
    description:
      "A terminal reference for Kotlin and Android: searchable signatures, examples and common mistakes.",
    tags: ["Rust", "ratatui", "Kotlin"],
    image: "/pictures/stdz.webp",
    link: "#",
  },
  {
    projectTitle: "Studio Tools",
    description:
      "Kotlin tools and service integrations at IMRSV that cut repetitive work. Some run in production; more are in development.",
    tags: ["Kotlin", "API integrations", "Automation"],
    image: "/pictures/release-pipeline.webp",
    link: "#",
    wip: true,
    // The screenshot is a mockup, not the live tool.
    mockup: true,
  },
  {
    projectTitle: "This Site",
    description:
      "A WebGL sky, light and scroll-driven motion around the work. Astro and React underneath; a small terminal hidden inside.",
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
