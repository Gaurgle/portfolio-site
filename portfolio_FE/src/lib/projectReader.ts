import { pauseForProject } from "./smoothScroll";

/** Keep the live demos, selected tab and scroll position in the same document.
 * The links are still regular Astro pages for deep links and new tabs. */
export function bindProjectReader(reader: HTMLDialogElement) {
    const pages = new Map(Array.from(document.querySelectorAll<HTMLTemplateElement>("template[data-project-path]"),
        page => [page.dataset.projectPath, page]));
    const root = document.documentElement;
    const title = document.title;
    const events = new AbortController();
    const { signal } = events;
    let origin: HTMLAnchorElement | null = null;
    let active = false;

    function open(page: HTMLTemplateElement) {
        active = true;
        reader.replaceChildren(page.content.cloneNode(true));
        const heading = reader.querySelector("h1")!;
        heading.id = "reader-heading";
        document.title = heading.textContent + " | Andreas Roos";
        root.classList.add("has-reader");
        pauseForProject(true);
        if (!reader.open) reader.showModal();
        reader.scrollTop = 0;
        heading.tabIndex = -1;
        heading.focus({preventScroll:true});
        // Establish the starting position before the two columns begin moving.
        reader.getBoundingClientRect();
        root.classList.add("reading-project");
    }

    async function close() {
        active = false;
        document.title = title;
        root.classList.remove("reading-project");
        await Promise.allSettled(reader.getAnimations().map(animation => animation.finished));
        if (active || signal.aborted) return;
        reader.close();
        reader.replaceChildren();
        root.classList.remove("has-reader");
        pauseForProject(false);
        origin?.focus({preventScroll:true});
    }

    document.querySelector("main")!.addEventListener("click", event => {
        if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = (event.target as Element).closest<HTMLAnchorElement>("a[data-reader]");
        if (!link || link.target || link.origin !== location.origin) return;
        const page = pages.get(link.pathname);
        if (!page) return;
        event.preventDefault();
        origin = link;
        // The router skips null entries. Keep both ends local, including
        // repeated Back/Forward traversals, without swapping the live page.
        history.replaceState(null, "");
        history.pushState(null, "", link.href);
        open(page);
    }, {signal});

    // Only the history pair created above is local to this reader. Other
    // traversals stay with Astro's ClientRouter.
    window.addEventListener("popstate", event => {
        const page = pages.get(location.pathname);
        if (event.state !== null || !origin) return;
        if (page) {
            open(page);
        } else if (active && location.pathname === "/") {
            void close();
        }
    }, {signal});
    const back = (event: Event) => {
        event.preventDefault();
        if (active) history.back();
    };
    reader.addEventListener("cancel", back, {signal});
    reader.addEventListener("click", event => {
        if ((event.target as Element).closest(".back")) back(event);
    }, {signal});
    document.addEventListener("astro:before-swap", () => {
        events.abort();
        root.classList.remove("has-reader","reading-project");
        if (reader.open) reader.close();
    }, {once:true});
}
