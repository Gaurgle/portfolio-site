/** Short paths through the implementations. Keep each path with its source reference. */
export const projectFlows = {
    fleetz: {
        title: "How a Git change reaches the dashboard",
        inputs: ["Git sweep", "GitHub poll"], stages: ["AppEvent channel", "Update app state", "Redraw terminal"],
        reason: "A slow fetch can finish after the next keypress. Background tasks send results through one channel, so the dashboard can keep taking input while Git and GitHub work.",
        source: "fleetz · docs/architecture.md §1",
    },
    beatz: {
        title: "What happens when a check stops answering?",
        inputs: ["Last good reading", "Latest attempt"], stages: ["Freshness rules", "Snapshot", "Status light"],
        reason: "A failed poll carries a different meaning from a failed service. The core retains the last good reading and its timestamp. The terminal dims stale evidence so an old success can’t pass for a fresh one.",
        source: "beatz-core · rules.rs and snapshot.rs",
    },
    noiz: {
        title: "How rain becomes a seamless loop",
        inputs: ["Rain recording"], stages: ["Trim & resample", "Blend the seam", "Audio callback"],
        reason: "At startup, Noiz trims the quiet tail and resamples the recording to the output device. An equal-power crossfade joins the end to the beginning. The audio callback can then repeat the prepared stereo buffer.",
        source: "noiz · src/samples.rs · bake_loop",
    },
    pinz: {
        title: "What gets saved when you move a pin?",
        inputs: ["Note text", "Position & colour"], stages: ["FileStore", "One .md file", "Git sync"],
        reason: "The file store writes the pin’s coordinates into its Markdown header and skips files whose bytes are unchanged. Moving one pin leaves the others alone, so two machines can edit different pins independently.",
        source: "pinz-core · src/file_store.rs",
    },
} as const;
