import { projects } from "./projects";

const galleries = [
    {
        slug: "notez",
        title: "notez",
        text: "notez keeps notes next to a repository. I can have a private scratchpad beside a shared decision log and choose which one goes into Git.",
        captions: [
            "Project notes beside a daily log.",
            "The same view across projects.",
            "Tasks for a single repository in todoz.",
            "The global task list, grouped by project.",
        ],
    },
    {
        slug: "watermarking",
        title: "Audio Watermarking",
        text: "An experiment in hiding a signature in a recording and recovering it after processing. I used a spectrogram to see where the mark sits in the sound.",
        captions: [
            "The spectrum of a stereo recording in the prototype.",
            "A visible test pattern spells out my name in the spectrogram.",
        ],
    },
    {
        slug: "repoz",
        title: "repoz",
        text: "One command checks every local repository. It shows what to pull, what to push and which changes are still on disk.",
        captions: ["A scan of local repositories, grouped by the action each one needs."],
    },
    {
        slug: "stdz",
        title: "stdz",
        text: "I built a searchable Kotlin reference for the terminal. Type part of a function name to narrow the list, then open a match for the signature, an example and common mistakes.",
        captions: ["Kotlin functions filtered by search term and category."],
    },
    {
        slug: "zalary",
        title: "zalary",
        text: "I turned a spreadsheet into a Swedish salary calculator. Start with a monthly take-home figure and work backwards to a gross salary or a consulting rate.",
        captions: ["Consulting mode, with editable costs on the left and the calculation on the right."],
    },
    {
        slug: "studio-tools",
        title: "Studio Tools",
        text: "A Kotlin tool that automates studio tasks that are boring, repetitive and error-prone, and that take a lot of time.",
        captions: ["Release tool mockup with fictional tracks and artwork checks."],
    },
    {
        slug: "bluetooth-screens",
        title: "Bluetooth Test Platform",
        text: "The phone runs the Bluetooth tests and shows the results. A browser dashboard follows the same run.",
        captions: [
            "The Android device list.",
            "The phone inspecting a connected device.",
            "A browser overview of the test runs.",
            "Test scripts in the web dashboard.",
            "The results of a run.",
        ],
    },
];

export const projectGalleries = galleries.map(gallery => {
    const project = projects.find(p => p.projectTitle === gallery.title)!;
    const images = Array.isArray(project.image) ? project.image : [project.image];
    return {
        ...gallery,
        link: project.link,
        screens: gallery.captions.map((caption, i) => ({ caption, src: images[i]! })),
    };
});
export type Gallery = (typeof projectGalleries)[number];
