// Play-page feel layer: combo meter, haptics, press ripples, card exits, final-card
// drama and the perfect-so-far foil. Listens to hg:* events from game.js and only
// adds classes and decoration. Nothing here reads or changes answers or the score.
(function () {
    var stage = document.getElementById('stage');
    var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
    if (!stage || !cards.length || window.HGPlayFX) return;
    window.HGPlayFX = true;

    var total = cards.length;
    var body = document.body;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var pips = Array.prototype.slice.call(document.querySelectorAll('.progress .pip'));
    var lastPointer = 0;
    var beatTimer = 0;
    var beats = 0;
    var vignette = null;

    function muted() {
        try { return !!(window.HGSound && HGSound.muted && HGSound.muted()); } catch (err) { return false; }
    }

    // Short haptic taps. The Sound toggle mutes these too.
    function buzz(pattern) {
        if (muted()) return;
        try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (err) {}
    }

    function restart(node, cls) {
        if (!node) return;
        node.classList.remove(cls);
        void node.offsetWidth;
        node.classList.add(cls);
    }

    function make(tag, cls, parent) {
        var node = document.createElement(tag);
        node.className = cls;
        node.setAttribute('aria-hidden', 'true');
        if (parent) parent.appendChild(node);
        return node;
    }

    /* ---------------------------------------------------------------- combo meter */

    var SEGMENTS = 5;
    var meter = null;
    var segs = [];
    var mult = null;
    var shownRun = 0;

    function buildMeter() {
        var progress = document.querySelector('.progress');
        if (!progress || meter) return;
        meter = make('div', 'pfx-meter', progress);
        var track = make('div', 'pfx-meter-track', meter);
        for (var i = 0; i < SEGMENTS; i += 1) {
            var seg = make('span', 'pfx-seg', track);
            seg.style.setProperty('--i', String(i));
            segs.push(seg);
        }
        mult = make('span', 'pfx-mult', meter);
        paintMeter(0, 'set');
    }

    function paintMeter(run, mode) {
        if (!meter) return;
        var lit = Math.min(run, SEGMENTS);
        segs.forEach(function (seg, i) {
            seg.classList.toggle('is-on', i < lit);
            seg.classList.remove('is-new');
        });
        meter.setAttribute('data-run', String(Math.min(run, 9)));
        meter.classList.toggle('is-max', run >= SEGMENTS);
        meter.classList.toggle('is-live', run >= 1);
        mult.textContent = run >= 1 ? '×' + run : '';
        if (mode === 'up' && run >= 2 && !reduce) reel(run);
        if (mode === 'up' && lit >= 1) {
            restart(segs[lit - 1], 'is-new');
            restart(mult, 'is-bump');
            if (run > SEGMENTS) restart(meter, 'is-surge');
        }
        shownRun = run;
    }

    // Slot-machine roll on the multiplier: the digit spins through a few numbers
    // and lands on the new run. The plain text stays in the label for readers.
    function reel(run) {
        var from = Math.max(1, run - 1);
        var stops = [from];
        for (var i = 0; i < 3; i += 1) stops.push((from + 3 + i * 4 + Math.floor(Math.random() * 3)) % 10);
        stops.push(run);
        mult.textContent = '';
        mult.appendChild(document.createTextNode('×'));
        var win = document.createElement('span');
        win.className = 'pfx-reel';
        var strip = document.createElement('span');
        strip.className = 'pfx-reel-strip';
        stops.forEach(function (value) {
            var cell = document.createElement('span');
            cell.textContent = String(value);
            strip.appendChild(cell);
        });
        strip.style.setProperty('--n', String(stops.length - 1));
        win.appendChild(strip);
        mult.appendChild(win);
    }

    function shatterMeter(from) {
        if (!meter) return;
        var lit = Math.min(from, SEGMENTS);
        if (lit < 1) return paintMeter(0, 'set');
        if (reduce) return paintMeter(0, 'set');
        mult.textContent = '×' + from;
        restart(mult, 'is-broke');
        restart(meter, 'is-crack');
        segs.forEach(function (seg, i) {
            if (i >= lit) return;
            seg.style.setProperty('--dx', ((i - (lit - 1) / 2) * 9 + (Math.random() * 10 - 5)).toFixed(1) + 'px');
            seg.style.setProperty('--dy', (8 + Math.random() * 16).toFixed(1) + 'px');
            seg.style.setProperty('--rot', (Math.random() * 120 - 60).toFixed(0) + 'deg');
            restart(seg, 'is-shard');
        });
        window.setTimeout(function () {
            segs.forEach(function (seg) { seg.classList.remove('is-shard'); });
            meter.classList.remove('is-crack');
            mult.classList.remove('is-broke');
            if (shownRun === from) paintMeter(0, 'set');
        }, 620);
        shownRun = from;
    }

    /* ---------------------------------------------------------------- heat & embers */

    function setHeat(run) {
        body.setAttribute('data-pfx-heat', String(Math.max(0, Math.min(run, 5))));
    }

    function embers(card) {
        var story = card && card.querySelector('.story');
        if (!story || reduce || story.querySelector('.pfx-embers')) return;
        var box = make('div', 'pfx-embers', story);
        for (var i = 0; i < 12; i += 1) {
            var ember = make('span', '', box);
            ember.style.setProperty('--x', (4 + Math.random() * 92).toFixed(1) + '%');
            ember.style.setProperty('--d', (Math.random() * 2.4).toFixed(2) + 's');
            ember.style.setProperty('--t', (1.8 + Math.random() * 1.4).toFixed(2) + 's');
            ember.style.setProperty('--s', (3 + Math.random() * 4).toFixed(1) + 'px');
            ember.style.setProperty('--sway', (Math.random() * 24 - 12).toFixed(0) + 'px');
        }
    }

    /* ---------------------------------------------------------------- foil */

    function foil(card, on) {
        var story = card && card.querySelector('.story');
        if (!story) return;
        card.classList.toggle('pfx-perfect', on);
        if (on && !story.querySelector('.pfx-foil')) make('div', 'pfx-foil', story);
    }

    /* ---------------------------------------------------------------- final card */

    function finalTag(card) {
        var mast = card.querySelector('.story-mast');
        if (!mast || mast.querySelector('.pfx-final-tag')) return;
        var tag = make('span', 'pfx-final-tag', mast);
        tag.textContent = 'Final card';
    }

    function ensureVignette() {
        if (!vignette) vignette = make('div', 'pfx-vignette', body);
        return vignette;
    }

    function heartbeat() {
        stopBeat();
        beats = 0;
        function beat() {
            if (!body.classList.contains('pfx-final') || beats > 60) return stopBeat();
            beats += 1;
            if (!document.hidden) {
                var urgent = !!document.querySelector('.card.is-active:not(.is-revealed) .choice.is-selected');
                if (window.HGSound && HGSound.pulse) HGSound.pulse(urgent);
                if (vignette && !reduce) restart(vignette, 'is-beat');
                beatTimer = window.setTimeout(beat, urgent ? 640 : 920);
            } else {
                beatTimer = window.setTimeout(beat, 920);
            }
        }
        beatTimer = window.setTimeout(beat, 700);
    }

    function stopBeat() {
        if (beatTimer) window.clearTimeout(beatTimer);
        beatTimer = 0;
    }

    function enterFinal(card, loud) {
        card.classList.add('pfx-final');
        finalTag(card);
        ensureVignette();
        void vignette.offsetWidth;
        body.classList.add('pfx-final');
        if (loud) buzz([8, 90, 8]);
        heartbeat();
    }

    function leaveFinal() {
        body.classList.remove('pfx-final');
        stopBeat();
    }

    /* ---------------------------------------------------------------- press feel */

    function inkFor(button) {
        var ink = null;
        for (var i = 0; i < button.children.length; i += 1) {
            if (button.children[i].classList.contains('pfx-ink')) ink = button.children[i];
        }
        if (!ink) ink = make('i', 'pfx-ink', button);
        return ink;
    }

    function ripple(button, x, y) {
        if (reduce || !button) return;
        var box = button.getBoundingClientRect();
        if (x == null) { x = box.width / 2; y = box.height / 2; }
        var radius = Math.sqrt(Math.pow(Math.max(x, box.width - x), 2) + Math.pow(Math.max(y, box.height - y), 2));
        var ink = inkFor(button);
        var old = ink.querySelectorAll('.pfx-ripple');
        if (old.length > 2) old[0].remove();
        var dot = make('i', 'pfx-ripple', ink);
        dot.style.left = x + 'px';
        dot.style.top = y + 'px';
        dot.style.width = dot.style.height = Math.ceil(radius * 2) + 'px';
        window.setTimeout(function () { if (dot.parentNode) dot.remove(); }, 650);
    }

    var pressed = null;

    function release() {
        if (!pressed) return;
        pressed.classList.remove('pfx-down');
        pressed = null;
    }

    stage.addEventListener('pointerdown', function (event) {
        if (event.button && event.button !== 0) return;
        var button = event.target.closest && event.target.closest('.choice, .lock');
        if (!button || button.disabled) return;
        var card = button.closest('.card');
        if (!card || !card.classList.contains('is-active')) return;
        if (button.classList.contains('choice') && card.classList.contains('is-revealed')) return;
        lastPointer = Date.now();
        release();
        pressed = button;
        button.classList.add('pfx-down');
        var box = button.getBoundingClientRect();
        ripple(button, event.clientX - box.left, event.clientY - box.top);
    });
    document.addEventListener('pointerup', release);
    document.addEventListener('pointercancel', release);
    stage.addEventListener('pointerleave', release);

    /* ---------------------------------------------------------------- game events */

    document.addEventListener('hg:pick', function (event) {
        var info = event.detail || {};
        buzz(6);
        if (Date.now() - lastPointer > 300) ripple(info.button);
    });

    document.addEventListener('hg:reveal', function (event) {
        var info = event.detail || {};
        var card = info.card;
        if (!card) return;
        var last = info.index === total - 1;
        card.classList.add(info.correct ? 'pfx-won' : 'pfx-lost');
        restart(card, 'pfx-thud');
        window.setTimeout(function () { card.classList.remove('pfx-thud'); }, 110);
        if (window.HGSound && HGSound.slam) HGSound.slam();
        var pip = pips[info.index];
        if (pip) restart(pip, info.correct ? 'pfx-pop' : 'pfx-pop-no');
        if (last) leaveFinal();
        card.classList.remove('pfx-perfect');

        if (info.correct) {
            paintMeter(info.run, 'up');
            setHeat(info.run);
            if (info.run >= 3) embers(card);
            if (info.sweeping) buzz([20, 40, 20, 40, 90]);
            else if (info.run === 3 || info.run === 5 || info.run === 7 || info.run === 9) buzz([12, 40, 12, 40, 40]);
            else if (info.run >= 3) buzz([10, 30, 18]);
            else buzz(16);
        } else {
            if (info.broke >= 2) {
                shatterMeter(info.broke);
                buzz([60, 50, 30]);
                if (meter && window.HGFX && HGFX.burst) {
                    HGFX.burst(meter.querySelector('.pfx-meter-track'), {
                        count: 10 + Math.min(info.broke, 5) * 4, colors: ['#ff4d2e', '#ff8a1f', '#f2b632', '#5a4a3c'],
                        speed: 5, gravity: 0.32, life: 45, shape: 'rect', size: 5,
                    });
                }
            } else {
                paintMeter(0, 'set');
                buzz(40);
            }
            setHeat(0);
        }
    });

    document.addEventListener('hg:deal', function (event) {
        var info = event.detail || {};
        var from = info.from;
        if (from) {
            from.classList.add(from.classList.contains('pfx-lost') ? 'pfx-out-lost' : 'pfx-out-won');
            window.setTimeout(function () {
                from.classList.remove('pfx-out-lost');
                from.classList.remove('pfx-out-won');
            }, 600);
        }
        var card = info.card;
        if (!card) return;
        if (info.run >= 3) embers(card);
        foil(card, info.index >= 2 && info.count === info.index);
        if (info.index === total - 1) enterFinal(card, true);
    });

    document.addEventListener('hg:score', function () {
        leaveFinal();
        buzz([10, 60, 10, 60, 10]);
    });

    document.addEventListener('visibilitychange', function () {
        if (!document.hidden && body.classList.contains('pfx-final') && !beatTimer) heartbeat();
    });

    buildMeter();
    make('div', 'pfx-glow', body);
    setHeat(0);
    if (total === 1) enterFinal(cards[0], false);
})();
