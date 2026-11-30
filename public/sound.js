(function () {
    var STORAGE = 'hg-mute';
    var bus = null;
    var ctx = null;

    function muted() {
        try { return localStorage.getItem(STORAGE) === '1'; } catch (err) { return false; }
    }

    function setMuted(value) {
        try { localStorage.setItem(STORAGE, value ? '1' : '0'); } catch (err) {}
    }

    function context() {
        var AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        if (!ctx) {
            ctx = new AudioCtx();
            var master = ctx.createGain();
            master.gain.value = 0.9;
            var comp = ctx.createDynamicsCompressor();
            comp.threshold.value = -16;
            comp.knee.value = 18;
            comp.ratio.value = 3.2;
            comp.attack.value = 0.003;
            comp.release.value = 0.18;
            master.connect(comp);
            comp.connect(ctx.destination);
            bus = master;
        }
        return ctx;
    }

    function resume() {
        var audio = context();
        if (audio && audio.state === 'suspended') audio.resume();
        return audio;
    }

    function running() {
        return !!(ctx && ctx.state === 'running');
    }

    function voice(audio, when, freq, dur, type, peak, slide) {
        var osc = audio.createOscillator();
        var gain = audio.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(Math.max(40, freq), when);
        if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slide), when + dur);
        gain.gain.setValueAtTime(0.0001, when);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), when + Math.min(0.03, dur * 0.25));
        gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(when);
        osc.stop(when + dur + 0.03);
    }

    function knock(audio, when, dur, peak, freq) {
        var length = Math.max(1, Math.floor(audio.sampleRate * dur));
        var buffer = audio.createBuffer(1, length, audio.sampleRate);
        var data = buffer.getChannelData(0);
        for (var i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
        var src = audio.createBufferSource();
        src.buffer = buffer;
        var filter = audio.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = freq || 1200;
        filter.Q.value = 0.8;
        var gain = audio.createGain();
        gain.gain.setValueAtTime(Math.max(0.0002, peak), when);
        gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(bus);
        src.start(when);
        src.stop(when + dur + 0.02);
    }

    function chord(audio, when, freqs, dur, type, peak) {
        freqs.forEach(function (freq) {
            voice(audio, when, freq, dur, type, peak);
        });
    }

    // Pick click. Each answer slot has its own note on a pentatonic step, so
    // flicking between answers plays a little scale.
    var PICK = [587, 659, 784, 880, 1046];

    function tick(slot) {
        if (muted()) return;
        var audio = resume();
        if (!audio) return;
        var now = audio.currentTime;
        var freq = slot >= 0 && slot < PICK.length ? PICK[slot] : 740;
        knock(audio, now, 0.025, 0.14, 2600);
        voice(audio, now, freq, 0.06, 'triangle', 0.05);
        voice(audio, now + 0.012, freq * 2, 0.04, 'sine', 0.014);
    }

    // Key the right-answer chime climbs into as a run builds.
    var LIFT = [0, 0, 2, 4, 5, 7, 9, 11, 12];

    function lift(run) {
        var step = LIFT[Math.max(0, Math.min(LIFT.length - 1, run | 0))];
        return Math.pow(2, step / 12);
    }

    // The thud of a card being locked in.
    function slam() {
        if (muted()) return;
        var audio = resume();
        if (!audio) return;
        var now = audio.currentTime;
        voice(audio, now, 120, 0.12, 'sine', 0.16, 52);
        knock(audio, now, 0.05, 0.16, 520);
    }

    // Final card heartbeat: two soft low thumps.
    function pulse(urgent) {
        if (muted()) return;
        var audio = resume();
        if (!audio || audio.state !== 'running') return;
        var now = audio.currentTime;
        var peak = urgent ? 0.13 : 0.1;
        voice(audio, now, 78, 0.13, 'sine', peak, 48);
        voice(audio, now + 0.17, 70, 0.15, 'sine', peak * 0.75, 44);
    }

    function next() {
        if (muted()) return;
        var audio = resume();
        if (!audio) return;
        var now = audio.currentTime;
        knock(audio, now, 0.045, 0.22, 900);
        voice(audio, now, 160, 0.09, 'sine', 0.16, 90);
        voice(audio, now + 0.02, 520, 0.11, 'triangle', 0.07, 780);
    }

    function last() {
        if (muted()) return;
        var audio = resume();
        if (!audio) return;
        var now = audio.currentTime;
        knock(audio, now, 0.04, 0.16, 1400);
        // A short snare roll that tightens into the final card.
        for (var i = 0; i < 7; i++) {
            var at = now + 0.05 + (1 - Math.pow(0.82, i)) * 0.34;
            knock(audio, at, 0.03, 0.035 + i * 0.008, 1800 + i * 120);
        }
        voice(audio, now, 880, 0.09, 'triangle', 0.07);
        voice(audio, now + 0.09, 1318, 0.16, 'sine', 0.06);
        voice(audio, now + 0.05, 98, 0.5, 'sine', 0.07, 147);
    }

    function miss() {
        if (muted()) return;
        var audio = resume();
        if (!audio) return;
        var now = audio.currentTime;
        voice(audio, now, 196, 0.16, 'triangle', 0.08, 110);
        knock(audio, now, 0.05, 0.06, 280);
    }

    function right(run) {
        if (muted()) return;
        var audio = resume();
        if (!audio) return;
        var now = audio.currentTime;
        var k = lift(run);
        voice(audio, now, 523 * k, 0.12, 'triangle', 0.1);
        voice(audio, now + 0.07, 659 * k, 0.12, 'triangle', 0.09);
        voice(audio, now + 0.14, 784 * k, 0.16, 'triangle', 0.1);
        voice(audio, now + 0.22, 1046 * k, 0.2, 'sine', 0.06);
        knock(audio, now + 0.14, 0.04, 0.08, 1800);
        if (run >= 3) {
            // A hot run adds a bright shimmer over the chord.
            voice(audio, now + 0.22, 1568 * k, 0.24, 'sine', 0.022);
            voice(audio, now + 0.26, 2093 * k, 0.22, 'sine', 0.016);
        }
    }

    // A step back onto the run. Shorter than a right answer, same chord.
    function back() {
        if (muted()) return;
        var audio = resume();
        if (!audio) return;
        var now = audio.currentTime;
        voice(audio, now, 392, 0.09, 'sine', 0.05);
        voice(audio, now + 0.07, 523, 0.12, 'triangle', 0.07);
        voice(audio, now + 0.14, 659, 0.16, 'sine', 0.045);
    }

    function straight(count) {
        if (muted()) return;
        var audio = resume();
        if (!audio) return;
        var now = audio.currentTime;
        // C major arpeggio, justly tuned to the chime's C. Two correct plays
        // the first two notes (C–E), three plays C–E–G, four plays C–E–G–C.
        var root = 523 * lift(count);
        var steps = [1, 5 / 4, 3 / 2];
        var notes = Math.max(2, Math.min(10, count | 0));
        var gap = 0.09;
        for (var i = 0; i < notes; i++) {
            var freq = root * steps[i % 3] * Math.pow(2, Math.floor(i / 3));
            var peak = Math.min(0.05, 0.034 + i * 0.003);
            if (freq > 2200) peak *= 0.7;
            if (freq > 3000) peak *= 0.6;
            voice(audio, now + 0.26 + i * gap, freq, 0.13, 'sine', peak);
        }
    }

    function best() {
        if (muted()) return;
        var audio = resume();
        if (!audio) return;
        var now = audio.currentTime;
        voice(audio, now + 0.3, 1174, 0.1, 'sine', 0.045);
        voice(audio, now + 0.4, 1568, 0.16, 'triangle', 0.05);
        voice(audio, now + 0.52, 2093, 0.14, 'sine', 0.03);
    }

    function wrong() {
        if (muted()) return;
        var audio = resume();
        if (!audio) return;
        var now = audio.currentTime;
        voice(audio, now, 392, 0.16, 'triangle', 0.05, 277);
        voice(audio, now + 0.12, 311, 0.22, 'triangle', 0.07, 185);
        voice(audio, now + 0.16, 233, 0.28, 'sine', 0.05, 140);
        voice(audio, now, 90, 0.2, 'sine', 0.12, 50);
        knock(audio, now + 0.02, 0.08, 0.08, 240);
    }

    // Percussion only. A pitched crack stacks on the falling wrong chord.
    function snap() {
        if (muted()) return;
        var audio = resume();
        if (!audio) return;
        var now = audio.currentTime + 0.04;
        knock(audio, now, 0.045, 0.18, 140);
        knock(audio, now + 0.05, 0.04, 0.12, 90);
        knock(audio, now + 0.11, 0.07, 0.1, 70);
    }

    // Bonus flair: a bright two-note zing. "fast" is higher and quicker.
    function zing(kind) {
        if (muted()) return;
        var audio = resume();
        if (!audio || audio.state !== 'running') return;
        var now = audio.currentTime + 0.3;
        var base = kind === 'fast' ? 1568 : (kind === 'clutch' ? 1046 : 1318);
        voice(audio, now, base, 0.07, 'square', 0.018);
        voice(audio, now + 0.055, base * 1.5, 0.16, 'triangle', 0.04);
        if (kind === 'fast') voice(audio, now + 0.03, base * 2, 0.22, 'sine', 0.018, base * 3);
    }

    // Streak milestone banner: a whoosh with a rising stab that climbs per tier.
    function milestone(level) {
        if (muted()) return;
        var audio = resume();
        if (!audio || audio.state !== 'running') return;
        var now = audio.currentTime + 0.18;
        var tier = Math.max(1, Math.min(4, level | 0));
        knock(audio, now, 0.32, 0.05 + tier * 0.012, 900 + tier * 500);
        voice(audio, now, 220, 0.34, 'sawtooth', 0.016 + tier * 0.004, 440 * tier);
        var root = [392, 440, 523, 587][tier - 1];
        var notes = [1, 5 / 4, 3 / 2, 2];
        for (var i = 0; i < 2 + tier; i++) {
            var freq = root * notes[i % 4] * Math.pow(2, Math.floor(i / 4));
            voice(audio, now + 0.16 + i * 0.05, freq, 0.2, 'triangle', 0.04);
        }
        chord(audio, now + 0.18 + (2 + tier) * 0.05, [root * 2, root * 2.5, root * 3], 0.38, 'sine', 0.022);
    }

    // Round tally: a coin tick per right answer, climbing the scale.
    function coin(step) {
        if (muted()) return;
        var audio = resume();
        if (!audio || audio.state !== 'running') return;
        var now = audio.currentTime;
        var freq = 988 * Math.pow(2, Math.min(step | 0, 12) / 12);
        voice(audio, now, freq, 0.05, 'square', 0.02);
        voice(audio, now + 0.045, freq * 1.335, 0.16, 'triangle', 0.045);
        knock(audio, now, 0.02, 0.05, 4200);
    }

    function playTier(audio, tier) {
        var now = audio.currentTime + 0.02;
        if (tier === 'liberal') {
            voice(audio, now, 466, 0.32, 'sawtooth', 0.05, 311);
            voice(audio, now + 0.28, 349, 0.3, 'sawtooth', 0.045, 247);
            voice(audio, now + 0.56, 220, 0.55, 'triangle', 0.08, 98);
            voice(audio, now + 0.7, 116, 0.4, 'sine', 0.03);
            return 1300;
        }
        if (tier === 'headline') {
            voice(audio, now, 440, 0.28, 'sine', 0.09, 392);
            voice(audio, now + 0.26, 330, 0.4, 'sine', 0.07, 262);
            return 800;
        }
        if (tier === 'normie') {
            voice(audio, now, 523, 0.22, 'sine', 0.1);
            voice(audio, now + 0.2, 659, 0.28, 'sine', 0.09);
            voice(audio, now + 0.42, 784, 0.18, 'triangle', 0.03);
            return 750;
        }
        if (tier === 'squint') {
            voice(audio, now, 392, 0.18, 'triangle', 0.08);
            voice(audio, now + 0.16, 494, 0.18, 'triangle', 0.08);
            voice(audio, now + 0.32, 587, 0.36, 'sine', 0.09);
            voice(audio, now + 0.5, 784, 0.22, 'sine', 0.04);
            return 950;
        }
        if (tier === 'noticer') {
            voice(audio, now, 523, 0.16, 'triangle', 0.08);
            voice(audio, now + 0.14, 659, 0.16, 'triangle', 0.08);
            voice(audio, now + 0.28, 784, 0.2, 'triangle', 0.09);
            chord(audio, now + 0.46, [523, 659, 784], 0.45, 'sine', 0.05);
            voice(audio, now + 0.5, 1568, 0.22, 'sine', 0.04);
            return 1250;
        }
        if (tier === 'autist') {
            [523, 659, 784, 1046].forEach(function (freq, index) {
                voice(audio, now + index * 0.12, freq, 0.2, 'triangle', 0.08);
            });
            chord(audio, now + 0.5, [262, 330, 392, 523], 0.7, 'sine', 0.045);
            voice(audio, now + 0.62, 1568, 0.18, 'sine', 0.04);
            voice(audio, now + 0.78, 2093, 0.16, 'sine', 0.03);
            return 1600;
        }
        [262, 330, 392, 523].forEach(function (freq) {
            voice(audio, now, freq, 0.42, 'triangle', freq < 300 ? 0.1 : 0.06);
        });
        voice(audio, now, 262, 0.42, 'sawtooth', 0.03);
        [523, 659, 784, 1046, 1319, 1568].forEach(function (freq, index) {
            voice(audio, now + 0.16 + index * 0.09, freq, 0.18, 'triangle', 0.07);
        });
        chord(audio, now + 0.78, [262, 330, 392, 523, 784], 0.7, 'sine', 0.05);
        [1568, 1976, 2349, 2637].forEach(function (freq, index) {
            voice(audio, now + 0.9 + index * 0.07, freq, 0.16, 'sine', 0.035);
        });
        voice(audio, now + 1.25, 1200, 0.55, 'sine', 0.03, 2400);
        chord(audio, now + 1.45, [196, 262, 330, 392, 523], 0.8, 'triangle', 0.06);
        return 2300;
    }

    function finish(tier) {
        if (muted()) return 0;
        var audio = resume();
        if (!audio) return 0;
        return Math.max(700, playTier(audio, tier));
    }

    function mountToggle() {
        var bar = document.querySelector('.topbar');
        if (!bar || document.getElementById('sound-toggle')) return;
        var button = document.createElement('button');
        button.type = 'button';
        button.id = 'sound-toggle';
        button.className = 'sound-toggle';
        function paint() {
            var off = muted();
            button.classList.toggle('is-off', off);
            button.setAttribute('aria-pressed', off ? 'true' : 'false');
            button.setAttribute('aria-label', off ? 'Unmute sound' : 'Mute sound');
            button.textContent = off ? 'Muted' : 'Sound';
        }
        button.addEventListener('click', function () {
            resume();
            setMuted(!muted());
            paint();
            if (!muted()) tick();
        });
        var cluster = document.createElement('div');
        cluster.className = 'top-tools';
        var anchor = bar.querySelector('.count, .dateline');
        if (anchor) {
            anchor.parentNode.insertBefore(cluster, anchor);
            cluster.appendChild(anchor);
        } else {
            bar.appendChild(cluster);
        }
        cluster.appendChild(button);
        paint();
    }

    window.HGSound = {
        resume: resume,
        running: running,
        muted: muted,
        tick: tick,
        slam: slam,
        pulse: pulse,
        next: next,
        last: last,
        miss: miss,
        right: right,
        back: back,
        straight: straight,
        best: best,
        wrong: wrong,
        snap: snap,
        zing: zing,
        milestone: milestone,
        coin: coin,
        finish: finish,
        mountToggle: mountToggle,
    };
})();
