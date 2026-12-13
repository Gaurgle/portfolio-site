/** Public examples. Studio work is grouped by responsibility, never by host or service. */
export const projectFlows = {
    studio: {
        title: "Studio systems",
        steps: [
            ["Infrastructure", "I run the studio’s servers and storage, automate backups and test restores."],
            ["Release tools", "I’m building a Kotlin tool that checks each release for missing masters and artwork."],
            ["AI workflows", "My AI tool drafts the weekly report for review. I’m also designing a local inference server."],
        ],
    },
    noiz: {
        title: "Hiding the seam in a rain loop",
        steps: [
            ["Trim the silence", "The recording ends in a quiet tail that makes the loop audible. The player trims it."],
            ["Overlap the ends", "The last two seconds of calm rain fade out as the first two fade in."],
            ["Play from memory", "The player builds the crossfade once and keeps it in memory."],
        ],
        link: "https://github.com/Gaurgle/noiz/blob/main/src/samples.rs",
        source: "See the audio code",
    },
    fleetz: {
        title: "When Git takes its time",
        steps: [
            ["Background checks", "Separate tasks check local Git changes and fetch updates from GitHub."],
            ["One queue", "The app handles keystrokes and incoming results in the same event loop."],
            ["Redraw", "The right row updates even if you’ve moved on to another project."],
        ],
        link: "https://github.com/Gaurgle/fleetz/blob/main/docs/architecture.md",
        source: "Read the architecture notes",
    },
    pinz: {
        title: "Moving a note changes one file",
        steps: [
            ["Drag a note", "The board records where you drop it."],
            ["Save its position", "Each note has its own Markdown file. Its coordinates live in the header, above the text."],
            ["Sync with Git", "You can move one note on a laptop and another on a desktop. Git sees two independent edits."],
        ],
        link: "https://github.com/Gaurgle/pinz",
        source: "View pinz on GitHub",
    },
    beatz: {
        title: "When a check goes quiet",
        steps: [
            ["Last good reading", "A service reports that it’s healthy. The monitor saves the result and the time."],
            ["Missed check", "The next request times out. The service could still be running."],
            ["Stale reading", "Once the last result gets too old, beatz dims it and shows its age."],
        ],
    },
    bluetooth: {
        title: "From phone to test report",
        steps: [
            ["Lua test script", "A tester changes the test sequence without rebuilding the Android app."],
            ["Bluetooth LE", "The phone reads the device’s services and checks its LE Audio capabilities."],
            ["Live results", "The app shows results as the test runs. A Kotlin backend saves the run and streams the same results to a browser dashboard."],
        ],
    },
} as const;
