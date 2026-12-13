/** Light projected between the work list and the active instrument.
 * Source and target positions are local CSS pixels, measured on layout only.
 */
interface Point { x: number; y: number }
interface Projection {
    sources: Point[];
    end: Point;
    width: number;
    wide: boolean;
    selected: number;
    image?: HTMLImageElement;
}

const steps = 120;
const pulseDuration = 1450;
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number,b: number,t: number) => a + (b-a)*t;

function route(source: Point, index: number, layout: Projection) {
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
        return {x,y,taper,offset:0};
    });
}

type Ray = ReturnType<typeof route>;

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

/** A single pulse per selection. No animation clock runs on an idle line. */
export function projectLight(canvas: HTMLCanvasElement, group: HTMLElement) {
    const context = canvas.getContext("2d");
    if (!context) return;
    const ctx = context;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let pointer: Point | null = null;
    let projection: Projection | undefined;
    let rays: Ray[] = [];
    let brightness: number[] = [];
    let frame = 0, last = 0, visible = false;
    let left = 0, top = 0;
    let pending = true;
    let started = -Infinity;
    let scatter: HTMLCanvasElement | undefined;

    function line(ray: Ray, wide: boolean, fringe: number, colour: string, width: number, alpha: number) {
        ctx.beginPath();
        for (const p of ray) {
            const shift = p.offset + p.taper*fringe;
            ctx.lineTo(p.x+(wide ? 0 : shift),p.y+(wide ? shift : 0));
        }
        ctx.lineWidth = width;
        ctx.strokeStyle = colour;
        ctx.globalAlpha = alpha;
        ctx.stroke();
    }

    // Only the part under a finger or cursor yields. The endpoints stay fixed.
    function touch(ray: Ray, wide: boolean, blend: number) {
        let moving = false;
        for (const p of ray) {
            let target = 0;
            if (pointer && !still.matches) {
                const dx = pointer.x-p.x, dy = pointer.y-p.y;
                target = p.taper*(wide ? dy : dx)*.24*Math.exp(-(dx*dx+dy*dy)/900);
            }
            if (Math.abs(target-p.offset) < .02) p.offset = target;
            else {
                p.offset = mix(p.offset,target,blend);
                moving = true;
            }
        }
        return moving;
    }

    function pulse(ray: Ray, wide: boolean, t: number) {
        const sample = t*steps;
        const i = Math.floor(sample);
        const a = ray[i], b = ray[i+1];
        const offset = mix(a.offset,b.offset,sample-i);
        const x = mix(a.x,b.x,sample-i) + (wide ? 0 : offset);
        const y = mix(a.y,b.y,sample-i) + (wide ? offset : 0);
        // Stretch the light along the tangent so it reads as part of the trace.
        const r = wide ? 27 : 14;
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));
        ctx.scale(1,.38);
        const glow = ctx.createRadialGradient(0,0,0,0,0,r);
        glow.addColorStop(0,"#ffffff");
        glow.addColorStop(.14,"#d4edff96");
        glow.addColorStop(1,"#b5cdff00");
        ctx.fillStyle = glow;
        ctx.globalAlpha = .68*Math.sin(Math.PI*t);
        ctx.fillRect(-r,-r,2*r,2*r);
        ctx.restore();
    }

    function tick(now: number) {
        frame = 0;
        if (!visible || !projection || document.hidden) return;
        const {selected,wide,image,end} = projection;
        if (pending) {
            started = now;
            pending = false;
        }
        if (still.matches) started = -Infinity;
        const t = (now-started)/pulseDuration;
        const blend = still.matches ? 1 : 1-Math.exp(-Math.min(now-last,40)/124);
        last = now;
        let moving = t<1;
        ctx.clearRect(left,top,canvas.width,canvas.height);
        ctx.globalCompositeOperation = "lighter";
        ctx.lineJoin = "round";
        if (image?.naturalWidth) {
            scatter ??= scatterImage(image);
            if (scatter) {
                ctx.save();
                ctx.translate(end.x,end.y);
                if (!wide) ctx.rotate(Math.PI/2);
                ctx.globalAlpha = .22*brightness[selected];
                const w = wide ? 165 : 56;
                ctx.drawImage(scatter,-w,-w*.58,w,w*1.16);
                ctx.restore();
            }
        }
        rays.forEach((ray,i) => {
            const goal = i===selected ? 1 : 0;
            if (Math.abs(goal-brightness[i]) < .003) brightness[i] = goal;
            else {
                brightness[i] = mix(brightness[i],goal,blend);
                moving = true;
            }
            const strength = brightness[i];
            if (!wide && !strength) return;
            if (touch(ray,wide,blend)) moving = true;
            const fringe = wide ? 1.65 : 1;
            line(ray,wide,-fringe,"#ffaf86",.83,.24*strength);
            line(ray,wide,fringe,"#8acaff",.83,.29*strength);
            line(ray,wide,0,"#d5e4f6",.95,(wide ? .25 : 0)+strength*.45);
            if (i===selected && t<1) pulse(ray,wide,t);
        });
        if (moving && !still.matches) refresh();
    }

    function refresh() {
        if (!frame) frame = requestAnimationFrame(tick);
    }
    function move(event: PointerEvent) {
        if (still.matches) return;
        const rect = group.getBoundingClientRect();
        pointer = {x:event.clientX-rect.left,y:event.clientY-rect.top};
        refresh();
    }
    function release() {
        if (!pointer) return;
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
    group.addEventListener("pointerleave",release,{signal});
    group.addEventListener("pointercancel",release,{signal});
    document.addEventListener("visibilitychange",refresh,{signal});
    still.addEventListener("change",refresh,{signal});
    return {
        layout(next: Projection) {
            if (next.selected !== projection?.selected) pending = true;
            projection = next;
            const {sources,end,selected,wide} = next;
            rays = sources.map((p,i) => route(p,i,next));
            if (!brightness.length) brightness = rays.map((_,i) => i===selected ? 1 : 0);
            const points = [...sources,end];
            const pad = wide ? 100 : 38;
            const xs = points.map(p=>p.x), ys = points.map(p=>p.y);
            left = Math.floor(Math.min(...xs))-pad;
            top = Math.floor(Math.min(...ys))-pad;
            const w = Math.ceil(Math.max(...xs))-left+pad;
            const h = Math.ceil(Math.max(...ys))-top+pad;
            const ratio = Math.min(devicePixelRatio,1.75);
            canvas.style.cssText = `left:${left}px;top:${top}px;width:${w}px;height:${h}px`;
            canvas.width = Math.ceil(w*ratio);
            canvas.height = Math.ceil(h*ratio);
            ctx.setTransform(ratio,0,0,ratio,-left*ratio,-top*ratio);
            refresh();
        },
        destroy() {
            cancelAnimationFrame(frame);
            observer.disconnect();
            events.abort();
        },
    };
}
