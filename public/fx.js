// Headline Guessr effects layer. Visual juice only: particles, stamps, flashes, tilt.
// game.js and results.js call window.HGFX when it exists and keep working without it.
// Nothing here reads or changes answers or scores.
(function () {
    if (window.HGFX) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var canvas = null;
    var ctx = null;
    var parts = [];
    var frame = 0;
    var dpr = 1;
    var last = 0;

    function cssVar(name, fallback) {
        var value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        return value || fallback;
    }

    function palette(kind) {
        var yes = cssVar('--yes', '#1f6b3a');
        var accent = cssVar('--accent', '#c4321f');
        var paper = cssVar('--paper-2', '#fffdf8');
        var gold = '#f2b632';
        if (kind === 'right') return [yes, '#3fbf6f', gold, paper];
        if (kind === 'wrong') return [cssVar('--no', '#8d2f2a'), accent, '#5a4a3c'];
        if (kind === 'fire') return ['#ff4d2e', '#ff8a1f', gold, '#fff1c2'];
        return [accent, yes, gold, '#3c7bd9', paper, '#a45bd6'];
    }

    function ensureCanvas() {
        if (canvas) return true;
        canvas = document.createElement('canvas');
        canvas.className = 'fx-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        document.body.appendChild(canvas);
        ctx = canvas.getContext('2d');
        size();
        window.addEventListener('resize', size);
        return !!ctx;
    }

    function size() {
        if (!canvas) return;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(window.innerWidth * dpr);
        canvas.height = Math.round(window.innerHeight * dpr);
        canvas.style.width = window.innerWidth + 'px';
        canvas.style.height = window.innerHeight + 'px';
    }

    function spawn(x, y, o) {
        var colors = o.colors || palette();
        var count = o.count || 24;
        for (var i = 0; i < count; i += 1) {
            var angle = (o.angle != null ? o.angle : -Math.PI / 2) + (Math.random() - 0.5) * (o.spread != null ? o.spread : Math.PI * 2);
            var speed = (o.speed || 7) * (0.45 + Math.random() * 0.75);
            parts.push({
                x: x + (o.jitterX ? (Math.random() - 0.5) * o.jitterX : 0),
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                g: o.gravity != null ? o.gravity : 0.22,
                drag: o.drag || 0.985,
                size: (o.size || 7) * (0.6 + Math.random() * 0.8),
                color: colors[Math.floor(Math.random() * colors.length)],
                shape: o.shape || (Math.random() < 0.5 ? 'rect' : 'circle'),
                spin: (Math.random() - 0.5) * 0.4,
                rot: Math.random() * Math.PI,
                life: 0,
                max: (o.life || 70) * (0.75 + Math.random() * 0.5),
            });
        }
        if (!frame) {
            last = performance.now();
            frame = requestAnimationFrame(tick);
        }
    }

    function tick(now) {
        var step = Math.min(3, (now - last) / 16.67);
        last = now;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        var alive = [];
        for (var i = 0; i < parts.length; i += 1) {
            var p = parts[i];
            p.life += step;
            if (p.life >= p.max) continue;
            p.vx *= Math.pow(p.drag, step);
            p.vy = p.vy * Math.pow(p.drag, step) + p.g * step;
            p.x += p.vx * step;
            p.y += p.vy * step;
            p.rot += p.spin * step;
            if (p.y > window.innerHeight + 40) continue;
            var fade = 1 - Math.max(0, (p.life - p.max * 0.6) / (p.max * 0.4));
            ctx.globalAlpha = fade;
            ctx.fillStyle = p.color;
            if (p.shape === 'spark') {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size * 0.35 * fade + 0.6, 0, Math.PI * 2);
                ctx.fill();
            } else if (p.shape === 'circle') {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size * 0.42, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.scale(1, Math.cos(p.rot * 2));
                ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
                ctx.restore();
            }
            alive.push(p);
        }
        ctx.globalAlpha = 1;
        parts = alive;
        if (parts.length) frame = requestAnimationFrame(tick);
        else {
            frame = 0;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    function centerOf(el) {
        if (!el || !el.getBoundingClientRect) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        var box = el.getBoundingClientRect();
        return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    }

    function burst(el, o) {
        if (reduce || !ensureCanvas()) return;
        var at = centerOf(el);
        spawn(at.x, at.y, o || {});
    }

    function rain(count, colors) {
        if (reduce || !ensureCanvas()) return;
        var width = window.innerWidth;
        var waves = Math.max(1, Math.round(count / 40));
        for (var wave = 0; wave < waves; wave += 1) {
            window.setTimeout(function () {
                for (var i = 0; i < 40; i += 1) {
                    spawn(Math.random() * width, -20, {
                        count: 1, colors: colors, angle: Math.PI / 2, spread: 0.9, speed: 3,
                        gravity: 0.09, drag: 0.992, size: 9, life: 220, shape: 'rect',
                    });
                }
            }, wave * 160);
        }
    }

    function cannons(count, colors) {
        if (reduce || !ensureCanvas()) return;
        var h = window.innerHeight;
        var per = Math.round(count / 2);
        spawn(-10, h * 0.75, { count: per, colors: colors, angle: -Math.PI / 3, spread: 0.7, speed: 19, gravity: 0.28, size: 9, life: 150, shape: 'rect' });
        spawn(window.innerWidth + 10, h * 0.75, { count: per, colors: colors, angle: -Math.PI * 2 / 3, spread: 0.7, speed: 19, gravity: 0.28, size: 9, life: 150, shape: 'rect' });
    }

    function restart(node, cls) {
        node.classList.remove(cls);
        void node.offsetWidth;
        node.classList.add(cls);
    }

    function flash(kind) {
        if (reduce) return;
        var node = document.querySelector('.fx-flash');
        if (!node) {
            node = document.createElement('div');
            node.className = 'fx-flash';
            node.setAttribute('aria-hidden', 'true');
            document.body.appendChild(node);
        }
        node.setAttribute('data-kind', kind);
        restart(node, 'is-on');
    }

    function floatText(el, text, kind) {
        if (reduce || !el) return;
        var at = centerOf(el);
        var node = document.createElement('div');
        node.className = 'fx-float is-' + kind;
        node.setAttribute('aria-hidden', 'true');
        node.textContent = text;
        node.style.left = at.x + 'px';
        node.style.top = at.y + 'px';
        document.body.appendChild(node);
        window.setTimeout(function () { node.remove(); }, 1100);
    }

    function stampCard(card, text, kind) {
        var story = card && card.querySelector('.story');
        if (!story) return;
        var old = story.querySelector('.fx-stamp');
        if (old) old.remove();
        var node = document.createElement('div');
        node.className = 'fx-stamp is-' + kind;
        node.setAttribute('aria-hidden', 'true');
        node.textContent = text;
        node.style.setProperty('--tilt', (kind === 'right' ? -9 : 8) + (Math.random() * 6 - 3) + 'deg');
        story.appendChild(node);
    }

    function combo(card, run) {
        var story = card && card.querySelector('.story');
        if (!story) return;
        var old = story.querySelector('.fx-combo');
        if (old) old.remove();
        if (run < 2) return;
        var node = document.createElement('div');
        node.className = 'fx-combo' + (run >= 4 ? ' is-blaze' : '');
        node.setAttribute('aria-hidden', 'true');
        var mult = document.createElement('strong');
        mult.textContent = '×' + run;
        var label = document.createElement('span');
        label.textContent = run >= 5 ? 'On fire' : (run >= 3 ? 'Hot streak' : 'Streak');
        node.appendChild(mult);
        node.appendChild(label);
        story.appendChild(node);
    }

    function heat(run) {
        document.body.setAttribute('data-heat', String(Math.max(0, Math.min(run, 5))));
    }

    function shake(el, strong) {
        if (reduce || !el) return;
        restart(el, strong ? 'fx-quake' : 'fx-nudge');
    }

    // Choice pick: a ring pulse on the button.
    function pick(button) {
        if (!button) return;
        restart(button, 'fx-picked');
    }

    function toast(icon, title, sub, kind) {
        if (reduce) return;
        var box = document.querySelector('.fx-toasts');
        if (!box) {
            box = document.createElement('div');
            box.className = 'fx-toasts';
            box.setAttribute('aria-hidden', 'true');
            document.body.appendChild(box);
        }
        box.textContent = '';
        var node = document.createElement('div');
        node.className = 'fx-toast' + (kind ? ' is-' + kind : '');
        var badge = document.createElement('span');
        badge.className = 'fx-toast-icon';
        badge.textContent = icon;
        var text = document.createElement('span');
        var strong = document.createElement('strong');
        strong.textContent = title;
        var small = document.createElement('small');
        small.textContent = sub;
        text.appendChild(strong);
        text.appendChild(small);
        node.appendChild(badge);
        node.appendChild(text);
        box.appendChild(node);
        window.setTimeout(function () { if (node.parentNode) node.remove(); }, 2400);
    }

    function achievement(info) {
        if (!info.correct || info.sweeping) return;
        if (info.back) return toast('↩', 'Back in', 'Streak restarted', 'good');
        // play-juice.js shows a full-width banner for these milestones instead.
        var bannered = window.HGJuice && window.HGJuice.banners;
        if (bannered && (info.run === 3 || info.run === 5 || info.run === 7 || info.run === 9)) return;
        if (info.run === 3) return toast('🎩', 'Hat trick', '3 straight');
        if (info.run === 5) return toast('🔥', 'On fire', '5 straight');
        if (info.run === 7) return toast('⚡', 'Unstoppable', '7 straight');
        if (info.run === 9) return toast('👑', 'Legendary', '9 straight');
        if (info.count === 1 && info.run === 1) return toast('✓', 'On the board', 'First one right', 'good');
    }

    // Reveal of one card. Called by game.js after it has decided right or wrong.
    function reveal(info) {
        achievement(info);
        var card = info.card;
        var chosen = card && card.querySelector('.choice.is-selected');
        var target = chosen || (card && card.querySelector('.choice.is-right'));
        heat(info.correct ? info.run : 0);
        if (info.correct) {
            stampCard(card, info.sweeping ? 'Clean sweep' : 'Right', 'right');
            combo(card, info.run);
            flash(info.run >= 3 ? 'fire' : 'right');
            floatText(target, info.run >= 2 ? '+1 ×' + info.run : '+1', info.run >= 3 ? 'fire' : 'right');
            burst(target, {
                count: 26 + Math.min(info.run, 6) * 10,
                colors: palette(info.run >= 3 ? 'fire' : 'right'),
                speed: 8 + Math.min(info.run, 5),
                gravity: 0.25,
                life: 60,
            });
            if (info.run >= 3) burst(card.querySelector('.story'), { count: 24, colors: palette('fire'), shape: 'spark', speed: 6, gravity: -0.05, life: 50 });
            if (info.sweeping) {
                cannons(160, palette());
                rain(120);
            }
        } else {
            stampCard(card, info.oneShort ? 'So close' : 'Wrong', 'wrong');
            combo(card, 0);
            flash('wrong');
            shake(card.querySelector('.story'), info.broke >= 2);
            if (info.broke >= 2) {
                floatText(card.querySelector('.story'), 'Streak lost', 'wrong');
                burst(card.querySelector('.story'), { count: 30, colors: palette('wrong'), speed: 5, gravity: 0.35, life: 55, shape: 'rect' });
            }
        }
    }

    // A new card takes the table.
    function deal(card) {
        if (!card || reduce) return;
        restart(card, 'fx-deal');
        window.setTimeout(function () { card.classList.remove('fx-deal'); }, 700);
    }

    // The rank screen after the last card.
    function finale(info) {
        var stamp = info.stamp;
        var ratio = info.total ? info.score / info.total : 0;
        if (stamp) {
            stamp.classList.add('fx-finale');
            if (!stamp.querySelector('.fx-rays')) {
                var rays = document.createElement('div');
                rays.className = 'fx-rays';
                rays.setAttribute('aria-hidden', 'true');
                stamp.insertBefore(rays, stamp.firstChild);
            }
            stamp.style.setProperty('--glow', String(0.25 + ratio * 0.75));
        }
        countUp(stamp && stamp.querySelector('.stamp-score'), info.score, ' / ' + info.total);
        if (ratio >= 1) {
            cannons(220, palette());
            rain(200);
        } else if (ratio >= 0.7) {
            cannons(120, palette());
        } else if (ratio >= 0.4) {
            burst(stamp && stamp.querySelector('.stamp-title'), { count: 60, colors: palette(), speed: 10, life: 80 });
        }
    }

    function countUp(node, target, suffix) {
        if (!node || reduce || !(target > 0)) return;
        var started = performance.now();
        var span = 520 + target * 40;
        function step(now) {
            var t = Math.min(1, (now - started) / span);
            var eased = 1 - Math.pow(1 - t, 3);
            node.textContent = Math.round(eased * target) + (suffix || '');
            if (t < 1) requestAnimationFrame(step);
        }
        node.textContent = '0' + (suffix || '');
        requestAnimationFrame(step);
    }

    // Pointer tilt on the live card, desktop only.
    function mountTilt() {
        if (reduce || !finePointer) return;
        var stage = document.querySelector('.stage');
        if (!stage) return;
        var pending = 0;
        var lastEvent = null;
        stage.addEventListener('pointermove', function (event) {
            lastEvent = event;
            if (pending) return;
            pending = requestAnimationFrame(function () {
                pending = 0;
                var story = document.querySelector('.card.is-active .story');
                if (!story || !lastEvent) return;
                var box = story.getBoundingClientRect();
                var x = (lastEvent.clientX - box.left) / box.width - 0.5;
                var y = (lastEvent.clientY - box.top) / box.height - 0.5;
                if (Math.abs(x) > 0.9 || Math.abs(y) > 1.6) return reset(story);
                story.style.setProperty('--rx', (-y * 5).toFixed(2) + 'deg');
                story.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
                story.style.setProperty('--gx', ((x + 0.5) * 100).toFixed(1) + '%');
                story.style.setProperty('--gy', ((y + 0.5) * 100).toFixed(1) + '%');
                story.classList.add('fx-tilting');
            });
        });
        stage.addEventListener('pointerleave', function () {
            var story = document.querySelector('.card.is-active .story');
            if (story) reset(story);
        });
        function reset(story) {
            story.style.setProperty('--rx', '0deg');
            story.style.setProperty('--ry', '0deg');
            story.classList.remove('fx-tilting');
        }
    }

    // Results page: rays behind the rank, confetti for a strong round.
    function mountResults() {
        var title = document.querySelector('.rank-title');
        var number = document.querySelector('.score-num');
        if (!title || !number) return;
        var block = document.querySelector('.score-block');
        if (block && !block.querySelector('.fx-rays')) {
            var rays = document.createElement('div');
            rays.className = 'fx-rays is-soft';
            rays.setAttribute('aria-hidden', 'true');
            block.insertBefore(rays, block.firstChild);
        }
        // results-fx.js runs the reveal ceremony, confetti and percentile count on this page.
        if (block && block.hasAttribute('data-ceremony')) return;
        var score = Number(number.getAttribute('data-score')) || 0;
        var of = document.querySelector('.score-of');
        var total = Number(((of && of.textContent) || '').replace(/[^0-9]/g, '')) || 0;
        var ratio = total ? score / total : 0;
        var stung = false;
        try { stung = sessionStorage.getItem('hg-stung') === '1'; } catch (err) {}
        mountPercentile();
        window.setTimeout(function () {
            if (ratio >= 1) burst(title, { count: stung ? 50 : 120, colors: palette(), speed: 11, life: 90 });
            else if (ratio >= 0.7 && !stung) burst(title, { count: 60, colors: palette(), speed: 9, life: 80 });
        }, introMs() + 600);
    }

    function introMs() {
        var raw = getComputedStyle(document.documentElement).getPropertyValue('--intro').trim();
        var value = parseFloat(raw) || 0;
        return raw.indexOf('ms') > 0 ? value : value * 1000;
    }

    // Wrap each headline word so it can be set onto the page one at a time.
    function splitWords(headline) {
        if (!headline || headline.getAttribute('data-split')) return;
        var text = headline.textContent || '';
        var words = text.split(/(\s+)/);
        headline.textContent = '';
        var count = 0;
        words.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) {
                headline.appendChild(document.createTextNode(' '));
                return;
            }
            var span = document.createElement('span');
            span.className = 'fx-word';
            span.style.setProperty('--w', String(Math.min(count, 24)));
            span.textContent = part;
            headline.appendChild(span);
            count += 1;
        });
        headline.setAttribute('data-split', '1');
    }

    function mountGame() {
        var cards = document.querySelectorAll('.card');
        if (!cards.length) return;
        if (!reduce) {
            // Only stage the first card if the curtain is still closed; otherwise it is already
            // on screen and re-animating it would make it blink.
            var early = performance.now() < introMs() - 80;
            var first = document.querySelector('.card.is-active');
            cards.forEach(function (card) {
                if (card !== first || early) splitWords(card.querySelector('.headline'));
            });
            if (first && early) {
                first.classList.add('fx-deal-first');
                window.setTimeout(function () { first.classList.remove('fx-deal-first'); }, introMs() + 1000);
            }
        }
        if (finePointer) {
            var stage = document.querySelector('.stage');
            if (stage) {
                stage.addEventListener('pointermove', function (event) {
                    var choice = event.target.closest && event.target.closest('.choice');
                    if (!choice) return;
                    var box = choice.getBoundingClientRect();
                    choice.style.setProperty('--mx', (event.clientX - box.left) + 'px');
                    choice.style.setProperty('--my', (event.clientY - box.top) + 'px');
                });
            }
        }
    }

    // Internal links close the curtain, then navigate. The next page opens it again.
    function mountTransitions() {
        if (reduce || !document.querySelector('.curtain')) return;
        document.addEventListener('click', function (event) {
            if (event.defaultPrevented || event.button !== 0) return;
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            var link = event.target.closest && event.target.closest('a[href]');
            if (!link || link.hasAttribute('download')) return;
            if (link.target && link.target !== '_self') return;
            var url;
            try { url = new URL(link.href, location.href); } catch (err) { return; }
            if (url.origin !== location.origin || url.pathname.indexOf('/admin') === 0) return;
            if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
            event.preventDefault();
            document.documentElement.classList.add('hg-leaving', 'hg-quick');
            window.setTimeout(function () { location.href = url.href; }, 300);
        });
        window.addEventListener('pageshow', function (event) {
            if (event.persisted) document.documentElement.classList.remove('hg-leaving');
        });
    }

    function ordinalOf(n) {
        var tens = n % 100;
        if (tens >= 11 && tens <= 13) return n + 'th';
        var last = n % 10;
        return n + (last === 1 ? 'st' : last === 2 ? 'nd' : last === 3 ? 'rd' : 'th');
    }

    function mountPercentile() {
        var node = document.querySelector('.score-block .rank');
        if (!node || reduce) return;
        var match = /^(\d+)(?:st|nd|rd|th) percentile$/.exec((node.textContent || '').trim());
        if (!match) return;
        var target = Number(match[1]);
        var delay = introMs() + 500;
        node.textContent = ordinalOf(0) + ' percentile';
        window.setTimeout(function () {
            var started = performance.now();
            function step(now) {
                var t = Math.min(1, (now - started) / 900);
                var eased = 1 - Math.pow(1 - t, 3);
                node.textContent = ordinalOf(Math.round(eased * target)) + ' percentile';
                if (t < 1) requestAnimationFrame(step);
            }
            requestAnimationFrame(step);
        }, delay);
    }

    function mountHome() {
        var play = document.querySelector('.hero .play-btn');
        if (play && !reduce) {
            play.addEventListener('pointerdown', function () {
                burst(play, { count: 22, colors: palette(), speed: 6, life: 40, shape: 'spark', gravity: 0 });
            });
        }
    }

    window.HGFX = {
        reveal: reveal,
        deal: deal,
        pick: pick,
        heat: heat,
        finale: finale,
        burst: burst,
        rain: rain,
        toast: toast,
    };

    function boot() {
        mountTransitions();
        mountGame();
        mountTilt();
        mountHome();
        mountResults();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
})();
