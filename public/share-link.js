(function () {
    // Share links: "Challenge friends" on results, the head-to-head banner after a challenge,
    // and the entrance on the /s/<id> challenge page.
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var touch = window.matchMedia('(pointer: coarse)').matches;

    function sound(name) {
        try { if (window.HGSound && HGSound[name]) HGSound[name](); } catch (err) {}
    }

    function burst(el, colors, count) {
        if (reduce || !window.HGFX || !HGFX.burst || !el) return;
        HGFX.burst(el, { count: count || 40, colors: colors, speed: 7, life: 60, shape: 'spark', gravity: 0.05 });
    }

    var GOLD = ['#f2b632', '#ffd66b', '#fff1c2', '#e0901f', '#ffffff'];
    var RED = ['#c4321f', '#ff6b57', '#ffd0c4', '#ffffff'];

    // ---- Results page ----
    var button = document.getElementById('share-link');
    if (button) mountResults(button);

    function paceMs() {
        var node = document.querySelector('.score-block .pace');
        var text = node && !node.hidden ? node.textContent : '';
        var minutes = /(\d+)\s*m/i.exec(text);
        var seconds = /(\d+)\s*s/i.exec(text);
        var total = (minutes ? Number(minutes[1]) * 60 : 0) + (seconds ? Number(seconds[1]) : 0);
        return total * 1000;
    }

    function streakNow() {
        try { if (window.HGDesk && HGDesk.streak) return Number(HGDesk.streak()) || 0; } catch (err) {}
        return 0;
    }

    function mountResults(button) {
        var url = '';
        var label = button.querySelector('.share-link-text');
        var sub = button.querySelector('.share-link-sub');
        var day = button.getAttribute('data-day') || '';
        var vs = readVs();
        if (vs && label) label.textContent = vs.you > vs.them ? 'Send it back to them' : 'Challenge friends';

        function create() {
            return fetch('/share', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({ day: day, paceMs: paceMs(), streak: streakNow() }),
            }).then(function (res) { return res.ok ? res.json() : null; }).then(function (data) {
                if (data && data.url) {
                    url = data.url;
                    window.HGShareUrl = url;
                }
                return url;
            }).catch(function () { return ''; });
        }

        // Make the link up front so the tap can call the share sheet straight away (iOS needs that).
        create().then(function (made) { if (made) button.hidden = false; });

        function note(text) {
            var old = button.parentNode.querySelector('.sl-note');
            if (old) old.remove();
            var p = document.createElement('p');
            p.className = 'sl-note';
            p.setAttribute('role', 'status');
            p.textContent = text;
            button.insertAdjacentElement('afterend', p);
            window.setTimeout(function () { if (p.parentNode) p.remove(); }, 3200);
        }

        function copied() {
            button.classList.remove('is-copied');
            void button.offsetWidth;
            button.classList.add('is-copied');
            if (sub) sub.textContent = 'Link copied · paste it anywhere';
            note('Copied. Paste it in Discord, a group chat, anywhere — your score shows in the preview.');
            burst(button.querySelector('.share-link-icon') || button, GOLD, 46);
            sound('tick');
            if (navigator.vibrate && touch) { try { navigator.vibrate(18); } catch (err) {} }
            window.setTimeout(function () { if (sub) sub.textContent = 'Share a link · no spoilers'; }, 2600);
        }

        function copyText(text) {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                return navigator.clipboard.writeText(text).then(copied, function () { fallback(text); });
            }
            fallback(text);
        }

        function fallback(text) {
            var area = document.createElement('textarea');
            area.value = text;
            area.setAttribute('readonly', '');
            area.style.position = 'fixed';
            area.style.opacity = '0';
            document.body.appendChild(area);
            area.select();
            try { document.execCommand('copy'); } catch (err) {}
            area.remove();
            copied();
        }

        function shareText() {
            var num = document.querySelector('.score-num');
            var of = document.querySelector('.score-of');
            var score = (num ? (num.getAttribute('data-score') || num.textContent) : '') + (of ? of.textContent.trim() : '');
            if (vs && vs.you > vs.them) return 'I beat your ' + vs.them + ' with ' + score + ' on Headline Guessr. Your move.';
            return 'I got ' + score + ' on Headline Guessr. Think you can beat it?';
        }

        button.addEventListener('click', function () {
            if (!url) {
                button.classList.add('is-busy');
                create().then(function (made) {
                    button.classList.remove('is-busy');
                    if (made) copyText(made);
                    else note('Could not make a link right now. Try again in a moment.');
                });
                return;
            }
            if (touch && navigator.share) {
                navigator.share({ title: 'Headline Guessr', text: shareText(), url: url }).then(function () {
                    burst(button.querySelector('.share-link-icon') || button, GOLD, 46);
                }).catch(function (err) {
                    if (err && err.name === 'AbortError') return;
                    copyText(url);
                });
                return;
            }
            copyText(url);
        });

        if (vs) showVs(vs);
    }

    function readVs() {
        try {
            var saved = JSON.parse(sessionStorage.getItem('hg-vs') || 'null');
            var day = document.body.getAttribute('data-round-day') || '';
            if (!saved || (day && saved.day !== day)) return null;
            var num = document.querySelector('.score-num');
            var mine = num ? Number(num.getAttribute('data-score')) : NaN;
            if (Number.isFinite(mine)) saved.you = mine;
            return saved;
        } catch (err) { return null; }
    }

    function showVs(vs) {
        var block = document.querySelector('.score-block');
        if (!block || block.querySelector('.vs-banner')) return;
        var outcome = vs.you > vs.them ? 'win' : (vs.you < vs.them ? 'loss' : 'tie');
        var banner = document.createElement('div');
        banner.className = 'vs-banner is-' + outcome;
        banner.setAttribute('role', 'status');
        var headline = outcome === 'win' ? 'You win!' : (outcome === 'loss' ? 'They win by ' + (vs.them - vs.you) : 'Dead heat');
        banner.innerHTML = '<div class="vs-side is-you"><small>You</small><strong></strong></div>'
            + '<div class="vs-mid"><b>VS</b><span></span></div>'
            + '<div class="vs-side"><small>Them</small><strong></strong></div>';
        banner.querySelector('.is-you strong').textContent = String(vs.you);
        banner.querySelectorAll('.vs-side strong')[1].textContent = String(vs.them);
        banner.querySelector('.vs-mid span').textContent = headline;
        block.insertBefore(banner, block.firstChild);
        if (outcome === 'win') {
            window.setTimeout(function () {
                burst(banner.querySelector('.is-you strong'), GOLD, 70);
                sound('best');
            }, (reduce ? 0 : 900));
        }
    }

    // ---- /s/<id> challenge page ----
    var card = document.querySelector('.vs-card[data-score]');
    if (card) mountChallenge(card);

    function mountChallenge(card) {
        var num = card.querySelector('.vs-num');
        var target = Number(card.getAttribute('data-score')) || 0;
        var sweep = card.classList.contains('is-sweep');
        var intro = 0;
        try { intro = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--intro')) * 1000 || 0; } catch (err) {}
        if (!reduce && num && target > 0) {
            num.textContent = '0';
            window.setTimeout(function () {
                var started = performance.now();
                var last = 0;
                function frame(now) {
                    var t = Math.min(1, (now - started) / 750);
                    var value = Math.round((1 - Math.pow(1 - t, 3)) * target);
                    if (value !== last) { last = value; sound('tick'); }
                    num.textContent = String(value);
                    if (t < 1) requestAnimationFrame(frame);
                    else burst(num, sweep ? GOLD : RED, sweep ? 80 : 36);
                }
                requestAnimationFrame(frame);
            }, intro + 250);
        }
        var go = card.querySelector('.vs-go');
        if (go) {
            go.addEventListener('click', function () {
                burst(go, RED, 30);
                if (navigator.vibrate && touch) { try { navigator.vibrate(14); } catch (err) {} }
            });
        }
    }

})();
