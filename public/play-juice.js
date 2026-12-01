// Play-page juice, pass two: speed ring and flair chips (Quick, Lightning, Comeback,
// Clutch), streak milestone banners, an ambient backdrop that warms with the run,
// an idle nudge on the answers, desktop magnetic answers, and the round tally that
// counts the pips up before the rank stamp. Listens to hg:* events from game.js.
// Everything here is decoration: nothing reads or changes answers or the score.
(function () {
    var stage = document.getElementById('stage');
    var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
    if (!stage || !cards.length || window.HGJuice) return;

    var total = cards.length;
    var body = document.body;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var pips = Array.prototype.slice.call(document.querySelectorAll('.progress .pip'));
    var RING_MS = 8000;
    var LIGHTNING_MS = 5000;
    var QUICK_MS = 8000;
    var IDLE_MS = 10000;

    var shownAt = [];
    var results = [];
    var idleTimer = 0;
    var tallyState = 'idle';
    var tallyWaiters = [];
    var tallyNode = null;

    function make(tag, cls, parent) {
        var node = document.createElement(tag);
        node.className = cls;
        node.setAttribute('aria-hidden', 'true');
        if (parent) parent.appendChild(node);
        return node;
    }

    function restart(node, cls) {
        if (!node) return;
        node.classList.remove(cls);
        void node.offsetWidth;
        node.classList.add(cls);
    }

    function sound(name, arg) {
        try { if (window.HGSound && HGSound[name]) HGSound[name](arg); } catch (err) {}
    }

    function introMs() {
        var raw = getComputedStyle(document.documentElement).getPropertyValue('--intro').trim();
        var value = parseFloat(raw) || 0;
        return raw.indexOf('ms') > 0 ? value : value * 1000;
    }

    /* ---------------------------------------------------------------- ambient backdrop */

    function mountAmbient() {
        var box = make('div', 'pj-ambient', null);
        make('i', 'pj-blob pj-blob-a', box);
        make('i', 'pj-blob pj-blob-b', box);
        make('i', 'pj-blob pj-blob-hot', box);
        body.insertBefore(box, body.firstChild);
    }

    /* ---------------------------------------------------------------- speed ring */

    function ring(card) {
        var folio = card.querySelector('.folio');
        if (!folio || folio.querySelector('.pj-ring')) return;
        var ns = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('class', 'pj-ring');
        svg.setAttribute('viewBox', '0 0 36 36');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        var track = document.createElementNS(ns, 'circle');
        track.setAttribute('class', 'pj-ring-track');
        var arc = document.createElementNS(ns, 'circle');
        arc.setAttribute('class', 'pj-ring-arc');
        [track, arc].forEach(function (circle) {
            circle.setAttribute('cx', '18');
            circle.setAttribute('cy', '18');
            circle.setAttribute('r', '15');
            circle.setAttribute('pathLength', '100');
            svg.appendChild(circle);
        });
        folio.appendChild(svg);
    }

    function startRing(card, index, delay) {
        shownAt[index] = performance.now() + (delay || 0);
        if (reduce) return;
        ring(card);
        var svg = card.querySelector('.pj-ring');
        if (!svg) return;
        svg.style.setProperty('--pj-delay', Math.round(delay || 0) + 'ms');
        svg.style.setProperty('--pj-span', RING_MS + 'ms');
        restart(svg, 'is-running');
    }

    /* ---------------------------------------------------------------- flair chips */

    function flair(card, icon, text, kind, delay) {
        var story = card && card.querySelector('.story');
        if (!story) return;
        var box = story.querySelector('.pj-flairs');
        if (!box) box = make('div', 'pj-flairs', story);
        var chip = make('span', 'pj-flair is-' + kind, box);
        chip.style.setProperty('--pj-d', (delay || 0) + 'ms');
        var badge = make('b', 'pj-flair-icon', chip);
        badge.textContent = icon;
        chip.appendChild(document.createTextNode(text));
        if (!reduce && window.HGFX && HGFX.burst) {
            window.setTimeout(function () {
                if (!chip.isConnected) return;
                HGFX.burst(chip, {
                    count: kind === 'fast' ? 16 : 12,
                    colors: kind === 'fast' ? ['#fff3b0', '#f2b632', '#ffd84a'] : (kind === 'clutch' ? ['#f2b632', '#ffffff', '#ff8a1f'] : ['#3fbf6f', '#b6f0c8', '#f2b632']),
                    speed: 5, gravity: 0.05, life: 34, shape: 'spark', size: 6,
                });
            }, 340 + (delay || 0));
        }
    }

    /* ---------------------------------------------------------------- milestone banner */

    var MILESTONES = {
        3: { title: 'Hat trick', level: 1 },
        5: { title: 'On fire', level: 2 },
        7: { title: 'Unstoppable', level: 3 },
        9: { title: 'Legendary', level: 4 },
    };

    function banner(run, sweeping) {
        var spec = sweeping ? { title: 'Clean sweep', level: 4 } : MILESTONES[run];
        if (!spec || reduce) return false;
        var old = document.querySelector('.pj-banner');
        if (old) old.remove();
        var node = make('div', 'pj-banner is-l' + spec.level + (sweeping ? ' is-sweep' : ''), body);
        var band = make('div', 'pj-banner-band', node);
        make('i', 'pj-banner-shine', band);
        var text = make('div', 'pj-banner-text', band);
        var big = make('strong', 'pj-banner-num', text);
        big.textContent = sweeping ? total + '/' + total : run + ' in a row';
        var small = make('span', 'pj-banner-title', text);
        small.textContent = spec.title;
        sound('milestone', spec.level);
        window.setTimeout(function () { if (node.parentNode) node.remove(); }, 1500);
        return true;
    }

    /* ---------------------------------------------------------------- idle nudge */

    function clearIdle() {
        if (idleTimer) window.clearTimeout(idleTimer);
        idleTimer = 0;
        var on = stage.querySelectorAll('.choices.pj-idle');
        for (var i = 0; i < on.length; i += 1) on[i].classList.remove('pj-idle');
    }

    function armIdle(card, delay) {
        clearIdle();
        if (reduce) return;
        idleTimer = window.setTimeout(function () {
            idleTimer = 0;
            if (!card.classList.contains('is-active') || card.classList.contains('is-revealed')) return;
            if (card.querySelector('.choice.is-selected')) return;
            var choices = card.querySelector('.choices');
            if (choices) choices.classList.add('pj-idle');
        }, IDLE_MS + (delay || 0));
    }

    /* ---------------------------------------------------------------- magnetic answers */

    function mountMagnet() {
        if (reduce || !finePointer) return;
        cards.forEach(function (card) {
            card.querySelectorAll('.choice').forEach(function (button) {
                make('i', 'pj-sheen', button);
            });
        });
        var pending = 0;
        var lastEvent = null;
        var current = null;
        function settle(button) {
            if (!button) return;
            button.style.removeProperty('--pj-tx');
            button.style.removeProperty('--pj-ty');
        }
        stage.addEventListener('pointermove', function (event) {
            lastEvent = event;
            if (pending) return;
            pending = requestAnimationFrame(function () {
                pending = 0;
                var target = lastEvent && lastEvent.target;
                var button = target && target.closest ? target.closest('.card.is-active:not(.is-revealed) .choice') : null;
                if (button !== current) {
                    settle(current);
                    current = button;
                }
                if (!button) return;
                var box = button.getBoundingClientRect();
                var x = (lastEvent.clientX - box.left) / box.width - 0.5;
                var y = (lastEvent.clientY - box.top) / box.height - 0.5;
                button.style.setProperty('--pj-tx', (x * 6).toFixed(2) + 'px');
                button.style.setProperty('--pj-ty', (y * 3).toFixed(2) + 'px');
            });
        });
        stage.addEventListener('pointerleave', function () {
            settle(current);
            current = null;
        });
    }

    /* ---------------------------------------------------------------- round tally */

    function finishTally() {
        if (tallyState === 'done') return;
        tallyState = 'done';
        document.removeEventListener('pointerdown', skipTally, true);
        document.removeEventListener('keydown', skipTally, true);
        var waiting = tallyWaiters;
        tallyWaiters = [];
        waiting.forEach(function (fn) { try { fn(); } catch (err) {} });
    }

    function skipTally() {
        if (tallyState !== 'running') return;
        if (tallyNode) tallyNode.classList.add('is-skipped');
        finishTally();
    }

    function runTally(info) {
        if (tallyState !== 'idle') return;
        if (reduce || !pips.length) {
            tallyState = 'done';
            return;
        }
        tallyState = 'running';
        var count = info.count || 0;
        var card = info.card;
        if (card) card.classList.add('pj-tallying');
        tallyNode = make('div', 'pj-tally', body);
        var num = make('strong', 'pj-tally-num', tallyNode);
        num.textContent = '0';
        var of = make('span', 'pj-tally-of', tallyNode);
        of.textContent = 'of ' + total;
        var step = Math.max(45, Math.min(75, Math.round(720 / total)));
        var lead = 140;
        var got = 0;
        pips.forEach(function (pip, i) {
            window.setTimeout(function () {
                if (tallyState !== 'running') return;
                var right = pip.classList.contains('is-right');
                restart(pip, right ? 'pj-count' : 'pj-count-no');
                if (right) {
                    got += 1;
                    num.textContent = String(got);
                    restart(num, 'is-tick');
                    sound('coin', got - 1);
                }
            }, lead + i * step);
        });
        window.setTimeout(function () {
            if (tallyState !== 'running') return;
            num.textContent = String(count);
            tallyNode.classList.add('is-landed');
            finishTally();
        }, lead + total * step + 160);
        document.addEventListener('pointerdown', skipTally, true);
        document.addEventListener('keydown', skipTally, true);
    }

    function whiteout() {
        if (tallyNode) {
            var gone = tallyNode;
            tallyNode = null;
            gone.classList.add('is-out');
            window.setTimeout(function () { if (gone.parentNode) gone.remove(); }, 400);
        }
        if (reduce) return;
        var flash = make('div', 'pj-whiteout', body);
        window.setTimeout(function () { if (flash.parentNode) flash.remove(); }, 700);
    }

    /* ---------------------------------------------------------------- game events */

    document.addEventListener('hg:pick', function () {
        clearIdle();
    });

    document.addEventListener('hg:reveal', function (event) {
        var info = event.detail || {};
        var card = info.card;
        if (!card) return;
        clearIdle();
        var svg = card.querySelector('.pj-ring');
        if (svg) svg.classList.add('is-stopped');
        var took = shownAt[info.index] != null ? performance.now() - shownAt[info.index] : Infinity;
        var prevWrong = info.index > 0 && results[info.index - 1] === false;
        results[info.index] = !!info.correct;
        if (!info.correct) return;
        var last = info.index === total - 1;
        var bannered = banner(info.run, info.sweeping);
        var chips = 0;
        if (took > 400 && took <= LIGHTNING_MS) {
            flair(card, '⚡', 'Lightning ' + (took / 1000).toFixed(1) + 's', 'fast', 0);
            chips += 1;
        } else if (took > 400 && took <= QUICK_MS) {
            flair(card, '⏱', 'Quick', 'quick', 0);
            chips += 1;
        }
        // "Back in" already celebrates a broken streak restarting; Comeback covers a lone miss.
        var backIn = !!card.querySelector('.miss.is-back');
        if (prevWrong && !backIn) {
            flair(card, '↗', 'Comeback', 'comeback', chips * 90);
            chips += 1;
        }
        if (last && total > 1 && !info.sweeping) {
            flair(card, '★', 'Clutch', 'clutch', chips * 90);
            chips += 1;
        }
        if (chips && !bannered) sound('zing', took <= LIGHTNING_MS ? 'fast' : (last ? 'clutch' : 'quick'));
    });

    document.addEventListener('hg:deal', function (event) {
        var info = event.detail || {};
        if (!info.card) return;
        startRing(info.card, info.index, 120);
        armIdle(info.card, 120);
    });

    document.addEventListener('hg:score', function (event) {
        clearIdle();
        var band = document.querySelector('.pj-banner');
        if (band) band.remove();
        runTally(event.detail || {});
    });

    document.addEventListener('hg:finale', whiteout);

    window.HGJuice = {
        banners: !reduce,
        afterTally: function (fn) {
            if (tallyState === 'running') tallyWaiters.push(fn);
            else fn();
        },
    };

    mountAmbient();
    mountMagnet();
    var first = document.querySelector('.card.is-active') || cards[0];
    var wait = Math.max(0, introMs() - performance.now()) + 500;
    startRing(first, cards.indexOf(first), wait);
    armIdle(first, wait);
})();
