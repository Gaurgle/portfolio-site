/** Light projected between the work list and the active instrument.
 * Source and target positions are local CSS pixels, measured on layout only.
 */
interface Point { x: number; y: number }
interface Projection {
    sources: Point[];
    end: Point;
    extent: Point;
    width: number;
    wide: boolean;
    selected: number;
    image?: HTMLImageElement;
}

const steps = 120;
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number,b: number,t: number) => a + (b-a)*t;
const samePoint = (a: Point, b: Point) => a.x===b.x && a.y===b.y;

function route(source: Point, index: number, layout: Projection, previous?: Ray) {
    const { end, wide, width } = layout;
    // On small screens an upper tab passes its light between the lower two
    // names. Keep the beam fine until it clears the type.
    const upper = !wide && index < 3;
    const lane = upper ? width * (index === 0 ? 1/3 : 2/3) : source.x;
    const startY = source.y + (upper ? 42 : 0);
    return Array.from({length:steps+1}, (_,i) => {
        const t = i/steps;
        let x, y;
        const u = upper ? Math.max(0,(t-.38)/.62) : t;
        if (wide) {
            x = mix(source.x,end.x,t);
            y = mix(source.y,end.y,ease(t));
        } else if (upper && t < .38) {
            const v = t/.38;
            x = mix(source.x,lane,ease(Math.min(1,v*1.8)));
            y = mix(source.y,startY,v);
        } else {
            x = mix(lane,end.x,ease(u));
            y = mix(startY,end.y,u);
        }
        const taper = Math.sin(Math.PI*u);
        const old = previous?.[i];
        const phase = t*18+index*2.7;
        const ripple = .65*Math.sin(phase)+.35*Math.sin(phase*3.1);
        return {
            x:old?.x ?? x, y:old?.y ?? y, targetX:x, targetY:y,
            taper, ripple, offset:old?.offset ?? 0, velocity:old?.velocity ?? 0, split:0,
        };
    });
}

type Ray = (Point & {
    targetX: number; targetY: number;
    taper: number; ripple: number; offset: number; velocity: number; split: number;
})[];

// Pick up thin bands of the screen and fan them back into the beam.
// Reuse a still, faint impression of the screen behind the line.
function scatterImage(image: HTMLImageElement) {
    const film = document.createElement("canvas");
    film.width = 360;
    film.height = 400;
    const ctx = film.getContext("2d");
    if (!ctx) return;
    ctx.translate(film.width,film.height/2);
    ctx.scale(-1,1);
    for (let i=-90; i<90; i++) {
        const area = 1-(i/90)**2;
        const offset = Math.sin(i*81)*Math.cos(i*13.4);
        const row = (.5 + i/210)*image.naturalHeight;
        const width = 235 + 42*Math.cos(i*.07)+offset*24;
        const x = Math.abs(offset)*55+15*Math.cos(i*.2);
        ctx.globalAlpha = area*(.42+.5*Math.abs(offset));
        ctx.drawImage(image,0,row,image.naturalWidth,5,x,i*2,width,1.7);
    }
    ctx.globalCompositeOperation = "destination-in";
    const falloff = ctx.createLinearGradient(0,0,350,0);
    falloff.addColorStop(0,"#fff");
    falloff.addColorStop(1,"transparent");
    ctx.fillStyle = falloff;
    ctx.fillRect(0,-200,360,400);
    return film;
}

/** Keep the slow drift local to the visible Work section. */
export function projectLight(canvas: HTMLCanvasElement, group: HTMLElement) {
    const context = canvas.getContext("2d");
    if (!context) return;
    const ctx = context;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let pointer: Point | null = null;
    let projection: Projection | undefined;
    let rays: Ray[] = [];
    const brightness: number[] = [];
    let frame = 0, last = 0, visible = false;
    let phase = 0, pulse = 0, pressed = false;
    let left = 0, top = 0;
    let pending: Projection | undefined;
    let scatter: HTMLCanvasElement | undefined;
    let scatterIndex = -1;

    function line(ray: Ray, wide: boolean, fringe: number, colour: string | CanvasGradient, width: number, alpha: number) {
        ctx.beginPath();
        for (const p of ray) {
            const shift = p.offset + p.taper*p.ripple*.55 + p.split*fringe;
            ctx.lineTo(p.x+(wide ? 0 : shift),p.y+(wide ? shift : 0));
        }
        ctx.lineWidth = width;
        ctx.strokeStyle = colour;
        ctx.globalAlpha = alpha;
        ctx.stroke();
    }

    function advance(ray: Ray, wide: boolean, blend: number, dt: number, index: number) {
        for (const p of ray) {
            if (Math.abs(p.x-p.targetX)+Math.abs(p.y-p.targetY)<.05) {
                p.x = p.targetX;
                p.y = p.targetY;
            } else {
                p.x = mix(p.x,p.targetX,blend);
                p.y = mix(p.y,p.targetY,blend);
            }
            const t = index*2.7 + phase;
            let target = p.taper*(1.9*Math.sin(t+p.taper*2)+.7*Math.sin(t*.61+p.ripple));
            if (pointer && !still.matches) {
                const dx = pointer.x-p.x, dy = pointer.y-p.y;
                const pull = pressed ? .9 : .5;
                const reach = pressed ? 6500 : 2800;
                target += p.taper*(wide ? dy : dx)*pull*Math.exp(-(dx*dx+dy*dy)/reach);
            }
            // Damped tension lets a brushed strand give, then settle back.
            if (still.matches) p.offset = p.velocity = 0;
            else {
                p.velocity += ((target-p.offset)*320-19*p.velocity)*dt;
                p.offset += p.velocity*dt;
            }
            // Uneven dispersion through the middle, still joined at both ends.
            p.split = p.taper*(1+.48*p.ripple+.035*Math.abs(p.offset));
        }
    }

    function trace(ray: Ray, wide: boolean, strength: number) {
        const light = (wide ? .25 : 0)+strength*.75;
        const spread = wide ? 3 : 1.65;
        line(ray,wide,0,"#c6c1ff",spread*5.5,.04*light);
        line(ray,wide,-spread,"#ff825e",spread*1.9,.13*light);
        line(ray,wide,-spread*.45,"#ffd69b",spread*1.3,.16*light);
        line(ray,wide,spread*.42,"#87e6dc",spread*1.25,.16*light);
        line(ray,wide,spread,"#9588ff",spread*2,.18*light);
        line(ray,wide,0,"#fff4e3",spread*.85,.17*light);
    }

    function fit(next: Projection) {
        const {sources,extent,selected,wide,end} = next;
        const previous = projection;
        if (previous?.selected !== selected) pulse = 0;
        projection = next;
        const resize = !previous || wide !== previous.wide || next.width !== previous.width;
        if (!resize && samePoint(previous.end,end) && samePoint(previous.extent,extent)
            && sources.every((p,i) => samePoint(p,previous.sources[i]))) return;
        rays = sources.map((p,i) => {
            brightness[i] ??= i===selected ? 1 : 0;
            return route(p,i,next,resize ? undefined : rays[i]);
        });
        const points = [...sources,extent];
        const pad = wide ? 100 : 38;
        const xs = points.map(p=>p.x), ys = points.map(p=>p.y);
        left = Math.floor(Math.min(...xs))-pad;
        top = Math.floor(Math.min(...ys))-pad;
        const w = Math.ceil(Math.max(...xs))-left+pad;
        const h = Math.ceil(Math.max(...ys))-top+pad;
        const ratio = Math.min(devicePixelRatio,1.75);
        canvas.style.cssText = `left:${left}px;top:${top}px;width:${w}px;height:${h}px`;
        // Even assigning the same dimensions erases the bitmap. Resize only in the paint frame.
        if (canvas.width !== Math.ceil(w*ratio)) canvas.width = Math.ceil(w*ratio);
        if (canvas.height !== Math.ceil(h*ratio)) canvas.height = Math.ceil(h*ratio);
        ctx.setTransform(ratio,0,0,ratio,-left*ratio,-top*ratio);
    }

    function tick(now: number) {
        frame = 0;
        if (!visible || document.hidden) return;
        if (!pending && !still.matches && !pointer && now-last<1000/32) return refresh();
        if (pending) fit(pending);
        pending = undefined;
        if (!projection) return;
        const {selected,wide,image} = projection;
        const dt = Math.min((now-last)/1000, .04);
        const blend = still.matches ? 1 : 1-Math.exp(-dt/.164);
        if (!still.matches) phase += dt*1.25;
        pulse = still.matches ? 1 : Math.min(1,pulse+dt/1.65);
        last = now;
        ctx.clearRect(left,top,canvas.width,canvas.height);
        ctx.globalCompositeOperation = "lighter";
        ctx.lineJoin = "round";
        if (image?.naturalWidth && !scatter) {
            scatter = scatterImage(image);
            scatterIndex = selected;
        }
        rays.forEach((ray,i) => {
            const goal = i===selected ? 1 : 0;
            if (Math.abs(goal-brightness[i]) < .003) brightness[i] = goal;
            else {
                brightness[i] = mix(brightness[i],goal,blend);
            }
            const strength = brightness[i];
            if (!wide && !strength) return;
            advance(ray,wide,blend,dt,i);
            if (i===scatterIndex && scatter && strength) {
                ctx.save();
                ctx.translate(ray[steps].x,ray[steps].y);
                if (!wide) ctx.rotate(Math.PI/2);
                ctx.globalAlpha = .13*strength;
                const w = wide ? 165 : 56;
                ctx.drawImage(scatter,-w,-w*.58,w,w*1.16);
                ctx.restore();
            }
            trace(ray,wide,strength);
            if (i===selected && pulse<1) {
                const p = ray[Math.round(pulse*steps)];
                const x = p.x+(wide ? 0 : p.offset), y = p.y+(wide ? p.offset : 0);
                const glow = ctx.createRadialGradient(x,y,0,x,y,wide ? 68 : 32);
                glow.addColorStop(0,"#fff4df");
                glow.addColorStop(1,"#fff4df00");
                line(ray,wide,0,glow,wide ? 5 : 3,.26*strength*Math.sin(Math.PI*pulse));
            }
        });
        if (!still.matches) refresh();
    }

    function refresh() {
        if (!frame) frame = requestAnimationFrame(tick);
    }
    function move(event: PointerEvent) {
        if (still.matches) return;
        pressed = event.buttons !== 0;
        const rect = group.getBoundingClientRect();
        pointer = {x:event.clientX-rect.left,y:event.clientY-rect.top};
        refresh();
    }
    function release() {
        if (!pointer) return;
        pressed = false;
        pointer = null;
        refresh();
    }
    const observer = new IntersectionObserver(([entry]) => {
        visible = entry.intersectionRatio >= .32;
        refresh();
    },{threshold:.32});
    observer.observe(group);
    const events = new AbortController();
    const {signal} = events;
    group.addEventListener("load",refresh,{capture:true,signal});
    group.addEventListener("pointermove",move,{passive:true,signal});
    group.addEventListener("pointerdown",move,{passive:true,signal});
    group.addEventListener("pointerup",release,{signal});
    group.addEventListener("pointerleave",release,{signal});
    group.addEventListener("pointercancel",release,{signal});
    document.addEventListener("visibilitychange",refresh,{signal});
    still.addEventListener("change",refresh,{signal});
    return {
        layout(next: Projection) {
            pending = next;
            refresh();
        },
        destroy() {
            cancelAnimationFrame(frame);
            observer.disconnect();
            events.abort();
        },
    };
}
