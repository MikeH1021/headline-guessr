// Results page payoff: the reveal ceremony, tier-scaled celebration, scroll reveals and the share card.
// Presentation only. Nothing here reads or changes answers, scores or stored data.
(function () {
    var block = document.querySelector('.score-block[data-ceremony]');
    if (!block || window.HGResultsFX) return;
    var root = document.documentElement;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var score = Number(block.getAttribute('data-score')) || 0;
    var total = Number(block.getAttribute('data-total')) || 0;
    var tier = block.getAttribute('data-tier') || '';
    var ratio = total ? score / total : 0;
    var tiles = Array.prototype.slice.call(block.querySelectorAll('.share-tile'));
    var number = block.querySelector('.score-num');
    var title = block.querySelector('.rank-title');
    var rungs = Array.prototype.slice.call(block.querySelectorAll('.ladder li'));
    var you = block.querySelector('.ladder li.is-you');
    var pctNode = block.querySelector('.rank');
    var key = block.getAttribute('data-rx-key') || '';
    var stung = false;
    try { stung = sessionStorage.getItem('hg-stung') === '1'; } catch (err) {}

    function introMs() {
        var raw = getComputedStyle(root).getPropertyValue('--intro').trim();
        var value = parseFloat(raw) || 0;
        return raw.indexOf('ms') > 0 ? value : value * 1000;
    }

    function restart(node, cls) {
        if (!node) return;
        node.classList.remove(cls);
        void node.offsetWidth;
        node.classList.add(cls);
    }

    // ---- Sound: a few small results-only voices. Silent when muted or when the browser blocks audio.
    var audio = null;
    var bus = null;
    function soundOn() {
        if (window.HGSound && HGSound.muted && HGSound.muted()) return null;
        var AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        try {
            if (!audio) {
                audio = new AudioCtx();
                bus = audio.createGain();
                bus.gain.value = 0.55;
                bus.connect(audio.destination);
            }
            if (audio.state === 'suspended') audio.resume();
        } catch (err) { return null; }
        return audio.state === 'running' ? audio : null;
    }

    function voice(ctx, when, freq, dur, type, peak, slide) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, when);
        if (slide) osc.frequency.exponentialRampToValueAtTime(slide, when + dur);
        gain.gain.setValueAtTime(0.0001, when);
        gain.gain.exponentialRampToValueAtTime(peak, when + Math.min(0.02, dur * 0.2));
        gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(when);
        osc.stop(when + dur + 0.02);
    }

    var SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093, 2349];
    var sound = {
        tile: function (right, step) {
            var ctx = soundOn();
            if (!ctx) return;
            var now = ctx.currentTime + 0.005;
            if (right) {
                var freq = SCALE[Math.min(step, SCALE.length - 1)];
                voice(ctx, now, freq, 0.11, 'triangle', 0.12);
                voice(ctx, now, freq * 2, 0.07, 'sine', 0.03);
            } else {
                voice(ctx, now, 190, 0.12, 'sine', 0.1, 120);
            }
        },
        slam: function () {
            var ctx = soundOn();
            if (!ctx) return;
            var now = ctx.currentTime + 0.005;
            voice(ctx, now, 120, 0.28, 'sine', 0.3, 48);
            voice(ctx, now, 260, 0.08, 'square', 0.03, 90);
        },
        rung: function (step) {
            var ctx = soundOn();
            if (!ctx) return;
            voice(ctx, ctx.currentTime + 0.005, 660 + step * 110, 0.06, 'sine', 0.05);
        },
        land: function () {
            var ctx = soundOn();
            if (!ctx) return;
            var now = ctx.currentTime + 0.005;
            voice(ctx, now, 1319, 0.16, 'triangle', 0.07);
            voice(ctx, now + 0.07, 1760, 0.3, 'sine', 0.06);
        },
    };

    function sting() {
        if (!window.HGSound || stung) return false;
        HGSound.resume();
        if (HGSound.running()) {
            HGSound.finish(tier);
            return true;
        }
        return false;
    }

    // ---- Celebration scaled to the round. Generous at the top, a warm sparkle at the bottom.
    var celebrated = false;
    function celebrate(soft) {
        if (celebrated || reduce || !window.HGFX) return;
        celebrated = true;
        var gold = ['#f2b632', '#ffd76a', '#fff1c2', '#c4321f', '#2f8a4e'];
        if (soft) {
            if (ratio >= 1) HGFX.burst(title, { count: 50, colors: gold, speed: 9, life: 80 });
            return;
        }
        if (ratio >= 1) {
            HGFX.rain(220, gold);
            HGFX.burst(title, { count: 140, colors: gold, speed: 12, life: 95 });
            HGFX.burst(tiles[0], { count: 40, speed: 9, life: 70, angle: -Math.PI * 0.75, spread: 1.4 });
            HGFX.burst(tiles[tiles.length - 1], { count: 40, speed: 9, life: 70, angle: -Math.PI * 0.25, spread: 1.4 });
        } else if (ratio >= 0.7) {
            HGFX.burst(title, { count: 100, speed: 11, life: 85 });
            HGFX.rain(60);
        } else if (ratio >= 0.4) {
            HGFX.burst(title, { count: 56, speed: 8.5, life: 70 });
        } else {
            HGFX.burst(you || title, { count: 26, shape: 'spark', speed: 5, gravity: -0.04, life: 55, colors: ['#f2b632', '#fff1c2', '#ffd76a'] });
        }
    }

    function ordinalOf(n) {
        var tens = n % 100;
        if (tens >= 11 && tens <= 13) return n + 'th';
        var last = n % 10;
        return n + (last === 1 ? 'st' : last === 2 ? 'nd' : last === 3 ? 'rd' : 'th');
    }

    var pctMatch = pctNode && /^(\d+)(?:st|nd|rd|th) percentile$/.exec((pctNode.textContent || '').trim());
    var pctTarget = pctMatch ? Number(pctMatch[1]) : 0;
    function countPercentile() {
        if (!pctMatch || reduce) return;
        var started = performance.now();
        function step(now) {
            var t = Math.min(1, (now - started) / 900);
            var eased = 1 - Math.pow(1 - t, 3);
            pctNode.textContent = ordinalOf(Math.round(eased * pctTarget)) + ' percentile';
            if (t < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    // ---- The ceremony. html.rx-run was set by the inline script before first paint.
    var timers = [];
    var running = false;
    function at(ms, fn) { timers.push(window.setTimeout(fn, ms)); }

    function finish(skipped) {
        if (!running) return;
        running = false;
        timers.forEach(window.clearTimeout);
        timers = [];
        document.removeEventListener('pointerdown', onSkip, true);
        document.removeEventListener('keydown', onSkip, true);
        if (skipped) block.classList.add('rx-skip');
        tiles.forEach(function (tile) { tile.classList.add('rx-on'); });
        rungs.forEach(function (rung) { rung.classList.add('rx-lit'); });
        if (you) you.classList.add('rx-land');
        block.classList.add('rx-titled', 'rx-done');
        if (number) number.textContent = String(score);
        if (pctMatch) pctNode.textContent = pctMatch[0];
        celebrate(false);
        watchDist();
    }

    function onSkip(event) {
        if (event.type === 'keydown' && /^(Shift|Control|Alt|Meta|Tab)$/.test(event.key)) return;
        // A tap is a gesture, so a sting the browser blocked can play now.
        if (sting()) stung = true;
        finish(true);
    }

    function ceremony() {
        running = true;
        try { sessionStorage.setItem(key, '1'); } catch (err) {}
        var n = tiles.length;
        var step = Math.max(70, Math.min(125, 1150 / Math.max(1, n)));
        var t = introMs() + 260;
        var count = 0;
        var streak = 0;
        if (number) number.textContent = '0';
        tiles.forEach(function (tile) { tile.style.animationDelay = ''; });
        tiles.forEach(function (tile, index) {
            at(t + index * step, function () {
                var right = tile.classList.contains('is-right');
                tile.classList.add('rx-on');
                if (right) {
                    count += 1;
                    streak += 1;
                    if (number) {
                        number.textContent = String(count);
                        restart(number, 'rx-bump');
                    }
                } else {
                    streak = 0;
                }
                sound.tile(right, count - 1 + (streak >= 3 ? 1 : 0));
            });
        });
        var slamAt = t + n * step + 160;
        at(slamAt, function () {
            block.classList.add('rx-titled');
            if (number) restart(number, 'rx-glow');
            if (!sting()) sound.slam();
            else stung = true;
            if (window.HGFX && !reduce) HGFX.burst(title, { count: 18, shape: 'spark', speed: 7, gravity: 0, life: 32, colors: ['#fff1c2', '#ffd76a', '#f2b632'] });
        });
        // Climb from the bottom rung up to yours.
        var youIndex = you ? rungs.indexOf(you) : rungs.length - 1;
        var climb = [];
        for (var i = rungs.length - 1; i >= youIndex; i -= 1) climb.push(rungs[i]);
        var climbAt = slamAt + 300;
        var rungStep = 80;
        climb.forEach(function (rung, index) {
            at(climbAt + index * rungStep, function () {
                rung.classList.add('rx-lit');
                if (rung === you) {
                    rung.classList.add('rx-land');
                    sound.land();
                } else {
                    sound.rung(index);
                }
            });
        });
        var doneAt = climbAt + climb.length * rungStep + 80;
        at(doneAt, function () {
            block.classList.add('rx-done');
            countPercentile();
            celebrate(false);
        });
        at(doneAt + 950, function () {
            running = false;
            rungs.forEach(function (rung) { rung.classList.add('rx-lit'); });
            document.removeEventListener('pointerdown', onSkip, true);
            document.removeEventListener('keydown', onSkip, true);
            watchDist();
        });
        document.addEventListener('pointerdown', onSkip, true);
        document.addEventListener('keydown', onSkip, true);
    }

    // ---- Scroll reveals for the distribution and the review clippings.
    var distWatched = false;
    function watchDist() {
        if (distWatched) return;
        distWatched = true;
        var dist = document.querySelector('.dist');
        if (!dist || reduce || !('IntersectionObserver' in window)) return;
        dist.classList.add('rx-wait');
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                dist.classList.add('rx-in');
                io.disconnect();
            });
        }, { threshold: 0.35 });
        io.observe(dist);
    }

    function watchReviews() {
        var list = document.querySelector('.reviews');
        if (!list || reduce || !('IntersectionObserver' in window)) return;
        var cards = Array.prototype.slice.call(list.querySelectorAll('.review'));
        list.classList.add('rx-wait');
        cards.forEach(function (card) { card.style.animationDelay = ''; });
        var io = new IntersectionObserver(function (entries) {
            var batch = 0;
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var card = entry.target;
                card.style.animationDelay = (batch * 70) + 'ms';
                card.style.setProperty('--rx-d', (batch * 70) + 'ms');
                card.classList.add('rx-in');
                batch += 1;
                io.unobserve(card);
            });
        }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
        cards.forEach(function (card) { io.observe(card); });
    }

    var full = root.classList.contains('rx-run') && !reduce;
    if (full) ceremony();
    else {
        root.classList.remove('rx-run');
        if (!reduce) window.setTimeout(function () { celebrate(true); }, introMs() + 600);
        watchDist();
    }
    watchReviews();

    // ---- Share card: a PNG drawn on a canvas.
    var INK = '#1c1915';
    var SOFT = '#4e4942';
    var PAPER = '#f3efe6';
    var PAPER2 = '#fffdf8';
    var LINE = '#e3dacb';
    var ACCENT = '#c4321f';
    var YES = '#1f6b3a';
    var NO = '#8d2f2a';
    var TILE = '#e7e0d4';

    function text(selector) {
        var node = document.querySelector(selector);
        return node && !node.hidden ? (node.textContent || '').trim() : '';
    }

    function roundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    }

    function spaced(ctx, value) {
        if ('letterSpacing' in ctx) ctx.letterSpacing = value;
    }

    function wrap(ctx, words, width) {
        var lines = [];
        var line = '';
        words.split(/\s+/).forEach(function (word) {
            var test = line ? line + ' ' + word : word;
            if (line && ctx.measureText(test).width > width) {
                lines.push(line);
                line = word;
            } else {
                line = test;
            }
        });
        if (line) lines.push(line);
        return lines;
    }

    function fonts() {
        var serif = getComputedStyle(title || document.body).fontFamily || 'Georgia, serif';
        var sans = getComputedStyle(document.body).fontFamily || 'sans-serif';
        var loads = [];
        if (document.fonts && document.fonts.load) {
            ['700 80px ', 'italic 400 40px ', '400 200px '].forEach(function (spec) { loads.push(document.fonts.load(spec + serif)); });
            ['700 24px ', '800 24px '].forEach(function (spec) { loads.push(document.fonts.load(spec + sans)); });
        }
        return Promise.all(loads).catch(function () {}).then(function () { return { serif: serif, sans: sans }; });
    }

    function drawCard(face) {
        var W = 1080;
        var H = 1350;
        var canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        var ctx = canvas.getContext('2d');
        var serif = face.serif;
        var sans = face.sans;
        var cx = W / 2;

        // Page
        ctx.fillStyle = PAPER;
        ctx.fillRect(0, 0, W, H);
        var glow = ctx.createRadialGradient(cx, -120, 40, cx, -120, 900);
        glow.addColorStop(0, 'rgba(196, 50, 31, 0.22)');
        glow.addColorStop(1, 'rgba(196, 50, 31, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);

        // Card
        var cardX = 56;
        var cardY = 64;
        var cardW = W - 112;
        var cardH = H - 128;
        ctx.save();
        ctx.shadowColor = 'rgba(70, 48, 20, 0.18)';
        ctx.shadowBlur = 60;
        ctx.shadowOffsetY = 24;
        roundRect(ctx, cardX, cardY, cardW, cardH, 40);
        ctx.fillStyle = PAPER2;
        ctx.fill();
        ctx.restore();
        ctx.save();
        roundRect(ctx, cardX, cardY, cardW, cardH, 40);
        ctx.clip();

        // Rays behind the score
        var rayY = 470;
        var rays = ctx.createRadialGradient(cx, rayY, 0, cx, rayY, 560);
        rays.addColorStop(0, 'rgba(196, 50, 31, 0.16)');
        rays.addColorStop(1, 'rgba(196, 50, 31, 0)');
        ctx.fillStyle = rays;
        for (var r = 0; r < 24; r += 1) {
            var a0 = (r / 24) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(cx, rayY);
            ctx.arc(cx, rayY, 640, a0, a0 + Math.PI / 30);
            ctx.closePath();
            ctx.fill();
        }

        // Accent bar
        ctx.fillStyle = ACCENT;
        ctx.fillRect(cardX, cardY, cardW, 12);

        // Footer band
        var footH = 124;
        var footY = cardY + cardH - footH;
        ctx.fillStyle = INK;
        ctx.fillRect(cardX, footY, cardW, footH);
        ctx.restore();

        ctx.strokeStyle = LINE;
        ctx.lineWidth = 2;
        roundRect(ctx, cardX + 1, cardY + 1, cardW - 2, cardH - 2, 39);
        ctx.stroke();

        var x0 = cardX + 64;
        var x1 = cardX + cardW - 64;

        // Masthead: logo bug + wordmark, date on the right.
        var bugY = cardY + 62;
        roundRect(ctx, x0, bugY, 60, 60, 14);
        ctx.fillStyle = INK;
        ctx.fill();
        [[ACCENT, 9, 10], ['#f4efe6', 33, 10], ['#f4efe6', 9, 34], ['#2f6d45', 33, 34]].forEach(function (sq) {
            roundRect(ctx, x0 + sq[1], bugY + sq[2], 18, 18, 4);
            ctx.fillStyle = sq[0];
            ctx.fill();
        });
        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = 'left';
        ctx.fillStyle = INK;
        ctx.font = '700 48px ' + serif;
        spaced(ctx, '-1px');
        ctx.fillText('Headline', x0 + 80, bugY + 46);
        var headW = ctx.measureText('Headline ').width;
        ctx.fillStyle = ACCENT;
        ctx.font = 'italic 400 48px ' + serif;
        ctx.fillText('Guessr', x0 + 80 + headW, bugY + 46);

        var date = (text('.dateline') || '').toUpperCase();
        ctx.textAlign = 'right';
        ctx.fillStyle = SOFT;
        ctx.font = '700 22px ' + sans;
        spaced(ctx, '3px');
        ctx.font = 'italic 400 48px ' + serif;
        var markEnd = x0 + 80 + headW + ctx.measureText('Guessr').width;
        ctx.font = '700 22px ' + sans;
        var dateLines = wrap(ctx, date, Math.max(220, x1 - markEnd - 36));
        dateLines.slice(0, 2).forEach(function (line, index) {
            ctx.fillText(line, x1, bugY + (dateLines.length > 1 ? 24 : 38) + index * 30);
        });

        // Newspaper double rule
        var ruleY = bugY + 92;
        ctx.fillStyle = INK;
        ctx.fillRect(x0, ruleY, x1 - x0, 4);
        ctx.fillRect(x0, ruleY + 9, x1 - x0, 1.5);

        // The body is drawn on its own layer, then centred between the rule and the footer.
        var main = ctx;
        var layer = document.createElement('canvas');
        layer.width = W;
        layer.height = H;
        ctx = layer.getContext('2d');
        var bodyTop = ruleY + 10;

        // Score
        ctx.textAlign = 'center';
        ctx.fillStyle = SOFT;
        ctx.font = '800 24px ' + sans;
        spaced(ctx, '5px');
        var kicker = (text('.score-block > .kicker') || 'Today’s round').toUpperCase();
        ctx.fillText(kicker, cx, ruleY + 74);

        var big = String(score);
        var of = '/' + total;
        spaced(ctx, '-12px');
        ctx.font = '400 290px ' + serif;
        var bigW = ctx.measureText(big).width;
        spaced(ctx, '-2px');
        ctx.font = '400 96px ' + serif;
        var ofW = ctx.measureText(of).width;
        var scoreBase = ruleY + 340;
        var startX = cx - (bigW + 14 + ofW) / 2;
        ctx.textAlign = 'left';
        ctx.fillStyle = ratio >= 1 ? ACCENT : INK;
        spaced(ctx, '-12px');
        ctx.font = '400 290px ' + serif;
        ctx.fillText(big, startX, scoreBase);
        ctx.fillStyle = SOFT;
        spaced(ctx, '-2px');
        ctx.font = '400 96px ' + serif;
        ctx.fillText(of, startX + bigW + 14, scoreBase - 18);

        // Badge and pace
        var y = scoreBase + 46;
        var badge = text('.score-block .perfect') || text('.score-block .one-short');
        var extras = [text('.score-block .pace'), text('.streak')].filter(Boolean).join('  ·  ').toUpperCase();
        if (badge) {
            ctx.font = '800 24px ' + sans;
            spaced(ctx, '4px');
            var label = badge.toUpperCase();
            var bw = ctx.measureText(label).width + 48;
            roundRect(ctx, cx - bw / 2, y - 6, bw, 48, 24);
            ctx.fillStyle = ratio >= 1 ? YES : ACCENT;
            ctx.fill();
            ctx.fillStyle = PAPER2;
            ctx.textAlign = 'center';
            ctx.fillText(label, cx, y + 27);
            y += 66;
        } else if (extras) {
            y += 4;
        }
        if (extras) {
            ctx.textAlign = 'center';
            ctx.fillStyle = SOFT;
            ctx.font = '700 22px ' + sans;
            spaced(ctx, '3px');
            ctx.fillText(extras, cx, y + 20);
            y += 46;
        }

        // Tiles
        var perRow = Math.min(10, Math.max(1, tiles.length));
        var gap = 12;
        var size = Math.min(74, Math.floor((x1 - x0 - gap * (perRow - 1)) / perRow));
        var rows = Math.ceil(tiles.length / perRow);
        y += 16;
        tiles.forEach(function (tile, index) {
            var row = Math.floor(index / perRow);
            var inRow = Math.min(perRow, tiles.length - row * perRow);
            var rowW = inRow * size + (inRow - 1) * gap;
            var tx = cx - rowW / 2 + (index % perRow) * (size + gap);
            var ty = y + row * (size + gap);
            var right = tile.classList.contains('is-right');
            roundRect(ctx, tx, ty, size, size, 12);
            ctx.fillStyle = right ? YES : NO;
            ctx.fill();
            ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
            ctx.fillRect(tx + 6, ty + size - 6, size - 12, 4);
            ctx.fillStyle = PAPER2;
            ctx.textAlign = 'center';
            ctx.font = '800 ' + Math.round(size * 0.46) + 'px ' + sans;
            spaced(ctx, '0px');
            ctx.fillText(right ? '✓' : '×', tx + size / 2, ty + size * 0.65);
        });
        y += rows * size + (rows - 1) * gap;

        // Rank
        y += 70;
        ctx.textAlign = 'center';
        ctx.fillStyle = SOFT;
        ctx.font = '800 22px ' + sans;
        spaced(ctx, '5px');
        ctx.fillText('YOU ARE', cx, y);
        var titleText = title ? title.textContent.trim() : '';
        var titleSize = 80;
        ctx.font = '700 ' + titleSize + 'px ' + serif;
        spaced(ctx, '-3px');
        var titleLines = wrap(ctx, titleText, x1 - x0);
        if (titleLines.length > 2) {
            titleSize = 64;
            ctx.font = '700 ' + titleSize + 'px ' + serif;
            titleLines = wrap(ctx, titleText, x1 - x0);
        }
        ctx.fillStyle = tier === 'machine' ? ACCENT : INK;
        titleLines.forEach(function (line, index) {
            ctx.fillText(line, cx, y + 20 + titleSize * 0.95 * (index + 1));
        });
        y += 20 + titleSize * 0.95 * titleLines.length;
        var rankLine = text('.rank-line');
        if (rankLine) {
            ctx.fillStyle = SOFT;
            ctx.font = 'italic 400 36px ' + serif;
            spaced(ctx, '0px');
            ctx.fillText(rankLine, cx, y + 54);
            y += 54;
        }

        // Ladder pips, bottom rung on the left.
        var pips = rungs.slice().reverse();
        var youAt = pips.indexOf(you);
        var pipGap = 10;
        var pipW = Math.min(96, (x1 - x0 - pipGap * (pips.length - 1)) / Math.max(1, pips.length));
        var pipsW = pips.length * pipW + (pips.length - 1) * pipGap;
        var pipY = y + 44;
        pips.forEach(function (pip, index) {
            var px = cx - pipsW / 2 + index * (pipW + pipGap);
            var mine = index === youAt;
            roundRect(ctx, px, mine ? pipY - 4 : pipY, pipW, mine ? 22 : 14, mine ? 8 : 7);
            ctx.fillStyle = mine ? ACCENT : (index < youAt ? INK : TILE);
            ctx.fill();
        });

        var used = pipY + 18 - bodyTop;
        var room = footY - bodyTop;
        var fit = room - 56;
        if (used > fit) {
            // A tall round (long title plus badges) is shrunk a touch to keep clear of the footer.
            var k = fit / used;
            main.drawImage(layer, 0, bodyTop, W, used, (W - W * k) / 2, bodyTop + 10, W * k, used * k);
        } else {
            main.drawImage(layer, 0, Math.max(0, Math.round((room - used) / 2 - 22)));
        }
        ctx = main;

        // Footer
        ctx.textAlign = 'left';
        ctx.fillStyle = PAPER2;
        ctx.font = 'italic 400 40px ' + serif;
        spaced(ctx, '0px');
        ctx.fillText('Can you beat it?', x0, footY + 76);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ff6b57';
        ctx.font = '800 30px ' + sans;
        spaced(ctx, '1px');
        ctx.fillText('headlineguessr.com', x1, footY + 74);
        spaced(ctx, '0px');
        return canvas;
    }

    var cardPromise = null;
    var cardBlob = null;
    function cardBlobPromise() {
        if (!cardPromise) {
            cardPromise = fonts().then(drawCard).then(function (canvas) {
                return new Promise(function (resolve, reject) {
                    canvas.toBlob(function (blob) {
                        if (blob) {
                            cardBlob = blob;
                            resolve(blob);
                        } else reject(new Error('blob'));
                    }, 'image/png');
                });
            });
            cardPromise.catch(function () { cardPromise = null; });
        }
        return cardPromise;
    }

    function fileName() {
        var day = document.body.getAttribute('data-round-day') || 'today';
        return 'headline-guessr-' + day + '.png';
    }

    function fileOf(blob) {
        try { return new File([blob], fileName(), { type: 'image/png' }); } catch (err) { return null; }
    }

    function canShareFile(file) {
        try { return !!(file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })); } catch (err) { return false; }
    }

    function shareText() {
        return window.HGResultText ? window.HGResultText() : 'Headline Guessr\nheadlineguessr.com';
    }

    function nativeShare(file) {
        return navigator.share({ files: [file], text: shareText() });
    }

    var sheet = null;
    var lastFocus = null;
    var objectUrl = '';
    function closeSheet() {
        if (!sheet) return;
        sheet.classList.remove('is-open');
        var node = sheet;
        window.setTimeout(function () { node.hidden = true; }, reduce ? 0 : 200);
        document.removeEventListener('keydown', onSheetKey, true);
        if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    function onSheetKey(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            closeSheet();
        } else if (event.key === 'Tab' && sheet) {
            var focusables = sheet.querySelectorAll('button:not([hidden])');
            if (!focusables.length) return;
            var first = focusables[0];
            var last = focusables[focusables.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }
    }

    function button(label, cls) {
        var node = document.createElement('button');
        node.type = 'button';
        node.className = cls;
        node.textContent = label;
        return node;
    }

    function flashLabel(node, label) {
        var original = node.getAttribute('data-label') || node.textContent;
        node.setAttribute('data-label', original);
        node.textContent = label;
        restart(node, 'is-done');
        if (window.HGSound) HGSound.tick();
        window.setTimeout(function () {
            node.textContent = original;
            node.classList.remove('is-done');
        }, 1600);
    }

    function openSheet(blob) {
        lastFocus = document.activeElement;
        if (!sheet) {
            sheet = document.createElement('div');
            sheet.className = 'rx-sheet';
            sheet.hidden = true;
            var card = document.createElement('div');
            card.className = 'rx-sheet-card';
            card.setAttribute('role', 'dialog');
            card.setAttribute('aria-modal', 'true');
            card.setAttribute('aria-labelledby', 'rx-sheet-title');
            var head = document.createElement('div');
            head.className = 'rx-sheet-head';
            var heading = document.createElement('h2');
            heading.id = 'rx-sheet-title';
            heading.textContent = 'Your result card';
            var close = button('Close', 'quiet rx-close');
            head.appendChild(heading);
            head.appendChild(close);
            var frame = document.createElement('div');
            frame.className = 'rx-sheet-frame';
            var img = document.createElement('img');
            img.alt = 'Result card: ' + score + ' out of ' + total + (title ? ', ' + title.textContent.trim() : '');
            img.width = 1080;
            img.height = 1350;
            frame.appendChild(img);
            var actions = document.createElement('div');
            actions.className = 'rx-sheet-actions';
            var save = button('Download', 'play-btn rx-save');
            var copyImg = button('Copy image', 'btn btn-ghost rx-copy');
            var send = button('Share…', 'btn btn-ghost rx-send');
            actions.appendChild(save);
            actions.appendChild(copyImg);
            actions.appendChild(send);
            card.appendChild(head);
            card.appendChild(frame);
            card.appendChild(actions);
            sheet.appendChild(card);
            document.body.appendChild(sheet);
            sheet.addEventListener('click', function (event) { if (event.target === sheet) closeSheet(); });
            close.addEventListener('click', closeSheet);
            save.addEventListener('click', function () {
                var link = document.createElement('a');
                link.href = objectUrl;
                link.download = fileName();
                document.body.appendChild(link);
                link.click();
                link.remove();
                flashLabel(save, 'Saved');
            });
            copyImg.addEventListener('click', function () {
                if (!cardBlob || !window.ClipboardItem || !navigator.clipboard || !navigator.clipboard.write) return;
                navigator.clipboard.write([new ClipboardItem({ 'image/png': cardBlob })]).then(function () {
                    flashLabel(copyImg, 'Copied');
                }, function () {
                    flashLabel(copyImg, 'Copy blocked');
                });
            });
            send.addEventListener('click', function () {
                var file = fileOf(cardBlob);
                if (canShareFile(file)) nativeShare(file).catch(function () {});
            });
        }
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        objectUrl = URL.createObjectURL(blob);
        sheet.querySelector('img').src = objectUrl;
        sheet.querySelector('.rx-copy').hidden = !(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write);
        sheet.querySelector('.rx-send').hidden = !canShareFile(fileOf(blob));
        sheet.hidden = false;
        void sheet.offsetWidth;
        sheet.classList.add('is-open');
        document.addEventListener('keydown', onSheetKey, true);
        sheet.querySelector('.rx-save').focus();
    }

    var shareButton = document.getElementById('share-card');
    var coarse = window.matchMedia('(pointer: coarse)').matches;
    if (shareButton) {
        shareButton.addEventListener('click', function () {
            if (shareButton.classList.contains('is-busy')) return;
            // With the card already drawn, share inside the tap so mobile browsers allow it.
            var ready = cardBlob ? fileOf(cardBlob) : null;
            if (ready && coarse && canShareFile(ready)) {
                nativeShare(ready).catch(function (err) {
                    if (!err || err.name !== 'AbortError') openSheet(cardBlob);
                });
                return;
            }
            shareButton.classList.add('is-busy');
            cardBlobPromise().then(function (blob) {
                shareButton.classList.remove('is-busy');
                var file = fileOf(blob);
                if (coarse && canShareFile(file)) {
                    nativeShare(file).catch(function (err) {
                        if (!err || err.name !== 'AbortError') openSheet(blob);
                    });
                } else {
                    openSheet(blob);
                }
            }, function () {
                shareButton.classList.remove('is-busy');
            });
        });
        // Draw the card ahead of time, after the ceremony, so the tap can share straight away.
        window.setTimeout(function () {
            var idle = window.requestIdleCallback || function (fn) { return window.setTimeout(fn, 1); };
            idle(function () { cardBlobPromise().catch(function () {}); });
        }, full ? 4200 : 1500);
    }

    window.HGResultsFX = {
        skip: function () { finish(true); },
        cardDataUrl: function () {
            return fonts().then(drawCard).then(function (canvas) { return canvas.toDataURL('image/png'); });
        },
    };
})();
