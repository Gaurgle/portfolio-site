// Signed CSS pixels from the top of the viewport. An Index too tall to pin has no
// stage to absorb the tail of a gesture, so give it a little more room on each side.
export function shouldSnap(distance: number, startDistance: number, height: number, index = false) {
    const reach = index ? Math.min(125,height*.14) : Math.min(84,height*.09);
    if (Math.abs(distance)<1 || Math.abs(distance)>reach) return false;
    if (distance*startDistance>0) return Math.abs(distance)<Math.abs(startDistance);
    const crossed = index ? Math.abs(startDistance)>reach*.5 : Math.abs(startDistance)>reach;
    return crossed && Math.abs(distance)<reach*(index ? .6 : .3);
}

// A pin rests exactly at zero. Free sections can settle either side of it.
// Allow more room on approach, while the title is still fully visible.
export function headingArrived(distance: number, height: number, lifted: boolean, atRest = false) {
    if (lifted) return Math.abs(distance) <= height * .26;
    if (atRest) return distance >= -height * .12 && distance <= height * .20;
    return Math.abs(distance) <= 1;
}
