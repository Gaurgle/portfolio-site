class ProjectScreens extends HTMLElement {
    connectedCallback() {
        const shots = Array.from(this.querySelectorAll<HTMLButtonElement>(".shot"));
        const viewer = this.querySelector<HTMLElement>(".viewport")!;
        const pager = this.querySelectorAll<HTMLButtonElement>(".pager button");
        let index = 0;
        const zoom = (on: boolean) => {
            viewer.classList.toggle("zoomed", on);
            shots[index].setAttribute("aria-pressed", String(on));
            shots[index].setAttribute("aria-label", on ? "Fit screenshot" : "Enlarge screenshot");
            viewer.scrollTo(0,0);
        };
        const move = (delta: number) => {
            zoom(false);
            const focused = document.activeElement === shots[index];
            shots[index].hidden = true;
            index = (index + delta + shots.length) % shots.length;
            shots[index].hidden = false;
            this.querySelector(".caption")!.textContent = shots[index].querySelector("img")!.alt;
            this.querySelector(".count")!.textContent = (index + 1) + " / " + shots.length;
            if (focused) shots[index].focus({preventScroll:true});
        };
        shots.forEach(shot => shot.onclick = () => zoom(!viewer.classList.contains("zoomed")));
        if (!pager.length) return;
        pager[0].onclick = () => move(-1);
        pager[1].onclick = () => move(1);
        this.onkeydown = event => {
            if (viewer.classList.contains("zoomed") || !["ArrowLeft","ArrowRight"].includes(event.key)) return;
            event.preventDefault();
            move(event.key === "ArrowRight" ? 1 : -1);
        };
        let x = 0, y = 0;
        viewer.ontouchstart = event => {
            x = event.touches[0].clientX;
            y = event.touches[0].clientY;
        };
        viewer.ontouchend = event => {
            if (viewer.classList.contains("zoomed") || event.touches.length) return;
            const dx = event.changedTouches[0].clientX - x;
            const dy = event.changedTouches[0].clientY - y;
            if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.5)) move(dx < 0 ? 1 : -1);
        };
    }
}
customElements.define("project-screens", ProjectScreens);
