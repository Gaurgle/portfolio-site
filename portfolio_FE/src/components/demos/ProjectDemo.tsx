import "./demos.css";
import BeatzDemo from "./BeatzDemo";
import FleetzDemo from "./FleetzDemo";
import NoizDemo from "./NoizDemo";
import PinzDemo from "./PinzDemo";

export type DemoKind = "noiz" | "fleetz" | "beatz" | "pinz";

const DEMOS: Record<DemoKind, () => React.JSX.Element> = {
    noiz: NoizDemo,
    fleetz: FleetzDemo,
    beatz: BeatzDemo,
    pinz: PinzDemo,
};

/** One island for every featured demo: Astro hydrates a component, so the
 *  card names its demo and this picks it. */
export default function ProjectDemo({ kind }: { kind: DemoKind }) {
    const Demo = DEMOS[kind];
    return <Demo />;
}
