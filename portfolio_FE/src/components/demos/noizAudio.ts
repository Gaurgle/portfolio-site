/**
 * A small Web Audio twin of noiz's engine: looped noise (white, pink,
 * brown), a binaural pair and a rain layer, each behind its own gain.
 * Every level change is a short exponential approach (setTargetAtTime), so
 * nothing ever clicks on or off, as in noiz's 1.5 s crossfades.
 */
export type Noise = "off" | "white" | "pink" | "brown";
export type Binaural = "off" | "delta" | "theta" | "alpha" | "beta" | "gamma";
export type Rain = "off" | "light" | "calm" | "heavy";

/** Beat frequency of each binaural band, in Hz. */
const BEAT: Record<Exclude<Binaural, "off">, number> = {
    delta: 2, theta: 6, alpha: 10, beta: 18, gamma: 40,
};
const FADE = 0.35; // time constant of every level change, in seconds
const LOOP_SECONDS = 4;

/** Fills a buffer with one noise colour. Pink uses Paul Kellet's filter;
 *  brown is integrated white noise with its drift removed, so the loop's
 *  end meets its start without a jump. */
function noiseBuffer(ctx: AudioContext, colour: Exclude<Noise, "off">): AudioBuffer {
    const length = ctx.sampleRate * LOOP_SECONDS;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        if (colour === "white") data[i] = white * 0.5;
        else if (colour === "pink") {
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.969 * b2 + white * 0.153852;
            b3 = 0.8665 * b3 + white * 0.3104856;
            b4 = 0.55 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.016898;
            data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
            b6 = white * 0.115926;
        } else {
            last = (last + 0.02 * white) / 1.02;
            data[i] = last * 3.5;
        }
    }
    if (colour === "brown") {
        const drift = (data[length - 1] - data[0]) / length;
        for (let i = 0; i < length; i++) data[i] -= drift * i;
    }
    return buffer;
}

export class NoizEngine {
    readonly analyser: AnalyserNode;
    private ctx: AudioContext;
    private master: GainNode;
    private noiseGains = new Map<Exclude<Noise, "off">, GainNode>();
    private binGain: GainNode;
    private left: OscillatorNode;
    private right: OscillatorNode;
    private rainGains = new Map<Rain, GainNode>();
    private rainLoads = new Map<Rain, Promise<GainNode>>();
    private selectedRain: Rain = "off";

    constructor() {
        this.ctx = new AudioContext();
        const ctx = this.ctx;
        this.master = ctx.createGain();
        this.master.gain.value = 0;
        this.analyser = ctx.createAnalyser();
        this.analyser.fftSize = 256;
        this.master.connect(this.analyser).connect(ctx.destination);

        for (const colour of ["white", "pink", "brown"] as const) {
            const source = ctx.createBufferSource();
            source.buffer = noiseBuffer(ctx, colour);
            source.loop = true;
            const gain = ctx.createGain();
            gain.gain.value = 0;
            source.connect(gain).connect(this.master);
            source.start();
            this.noiseGains.set(colour, gain);
        }

        // Binaural: one sine per ear, `beat` Hz apart around the tone.
        const merger = ctx.createChannelMerger(2);
        this.left = ctx.createOscillator();
        this.right = ctx.createOscillator();
        this.left.connect(merger, 0, 0);
        this.right.connect(merger, 0, 1);
        this.binGain = ctx.createGain();
        this.binGain.gain.value = 0;
        merger.connect(this.binGain).connect(this.master);
        this.left.start();
        this.right.start();

    }

    /** Fetch a baked stereo loop only after the visitor selects a sound. */
    private async loadRain(rain: Rain) {
        const response = await fetch(`/audio/${rain}.mp3`);
        if (!response.ok) throw new Error(`Rain sample returned ${response.status}`);
        const buffer = await this.ctx.decodeAudioData(await response.arrayBuffer());
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        const gain = this.ctx.createGain();
        gain.gain.value = 0;
        source.connect(gain).connect(this.master);
        source.start();
        this.rainGains.set(rain, gain);
        return gain;
    }

    private async mixRain(rain: Rain, level: number) {
        this.selectedRain = rain;
        for (const [type, gain] of this.rainGains) {
            if (type !== rain) this.ramp(gain.gain, 0);
        }
        if (rain === "off") return;
        if (!this.rainLoads.has(rain)) this.rainLoads.set(rain, this.loadRain(rain));
        try {
            const gain = await this.rainLoads.get(rain)!;
            if (this.selectedRain === rain) this.ramp(gain.gain, level);
        } catch (error) {
            this.rainLoads.delete(rain);
            if (this.selectedRain === rain) throw error;
        }
    }

    private ramp(param: AudioParam, value: number) {
        param.setTargetAtTime(value, this.ctx.currentTime, FADE);
    }

    resume() {
        if (this.ctx.state === "suspended") void this.ctx.resume();
    }

    set({ noise, noiseLevel, binaural, binLevel, tone, rain, rainLevel, volume }: {
        noise: Noise; noiseLevel: number;
        binaural: Binaural; binLevel: number; tone: number;
        rain: Rain; rainLevel: number;
        volume: number;
    }) {
        for (const [colour, gain] of this.noiseGains) {
            this.ramp(gain.gain, colour === noise ? noiseLevel : 0);
        }
        const beat = binaural === "off" ? 0 : BEAT[binaural];
        this.ramp(this.left.frequency, tone - beat / 2);
        this.ramp(this.right.frequency, tone + beat / 2);
        this.ramp(this.binGain.gain, binaural === "off" ? 0 : binLevel * 0.25);
        this.ramp(this.master.gain, volume);
        return this.mixRain(rain, rainLevel);
    }

    /** Fades everything out; the graph stays built for the next play. */
    hush() {
        this.selectedRain = "off";
        this.ramp(this.master.gain, 0);
    }

    close() {
        void this.ctx.close();
    }
}
