// The Vault: press coins, the daily drop, Press Case openings, the skin collection
// and strike-out hints. Coins are worked out on this browser from the hg-career
// history desk.js keeps (like XP), plus what the Vault itself grants and spends.
// Nothing is sent anywhere. A strike-out only greys out one wrong choice on the
// card in play; it never changes how a round is scored.
(function () {
    var body = document.body;
    if (!body || body.classList.contains('page-admin') || window.HGVault) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var ISO = /^\d{4}-\d{2}-\d{2}$/;
    var KEY = 'hg-vault';

    var CASE_PRICE = 150;
    var HINT_PRICE = 25;
    var HINT_PACK = 60;
    var HINTS_PER_ROUND = 2;
    var WELCOME = 150;
    var PITY = 8;
    var DROP = [10, 15, 20, 25, 30, 40, 'ticket'];

    var RARITY = [
        { id: 'common', name: 'Common', color: '#5b8cff', weight: 60, refund: 40 },
        { id: 'rare', name: 'Rare', color: '#9b5cff', weight: 26, refund: 60 },
        { id: 'epic', name: 'Epic', color: '#e23fd0', weight: 10, refund: 100 },
        { id: 'legend', name: 'Legendary', color: '#f2b632', weight: 4, refund: 200 },
    ];

    // Case-only skins. Colours live in app/vault.css under body[data-skin].
    var ITEMS = [
        { id: 'mint', name: 'Mint press', r: 0 },
        { id: 'sand', name: 'Sunday supplement', r: 0 },
        { id: 'slate', name: 'Slate wire', r: 0 },
        { id: 'rose', name: 'Rose gazette', r: 0 },
        { id: 'ocean', name: 'Deep sea cable', r: 1 },
        { id: 'sunset', name: 'Late edition', r: 1 },
        { id: 'forest', name: 'Field report', r: 1 },
        { id: 'synth', name: 'Synthwave', r: 2 },
        { id: 'inkwell', name: 'Pure ink', r: 2 },
        { id: 'aurora', name: 'Aurora', r: 3 },
        { id: 'holo', name: 'Holo foil', r: 3 },
    ];

    function byId(id) { return ITEMS.filter(function (item) { return item.id === id; })[0] || null; }

    // ---- Storage ----
    function readJson(key) {
        try {
            var value = JSON.parse(localStorage.getItem(key) || 'null');
            return value && typeof value === 'object' ? value : null;
        } catch (err) { return null; }
    }

    var state = readJson(KEY) || {};
    function num(value) { var n = Number(value); return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0; }
    state.banked = num(state.banked);
    state.shown = num(state.shown);
    state.grants = num(state.grants);
    state.spent = num(state.spent);
    state.opens = num(state.opens);
    state.pity = num(state.pity);
    state.hints = num(state.hints);
    state.tickets = num(state.tickets);
    if (!state.owned || typeof state.owned !== 'object') state.owned = {};
    if (!state.used || typeof state.used !== 'object') state.used = {};
    if (!state.drop || typeof state.drop !== 'object') state.drop = { last: '', step: 0 };
    if (!state.started) {
        state.started = 1;
        state.grants += WELCOME;
        state.welcomed = 0;
    }

    function save() {
        var keys = Object.keys(state.used).sort();
        keys.slice(0, Math.max(0, keys.length - 30)).forEach(function (k) { delete state.used[k]; });
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) {}
    }

    function pad(n) { return String(n).padStart(2, '0'); }
    function isoOf(date) { return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()); }
    function today() { return isoOf(new Date()); }
    function shift(iso, delta) {
        var when = new Date(iso + 'T12:00:00');
        when.setDate(when.getDate() + delta);
        return isoOf(when);
    }

    // ---- Coins ----
    // Each played day pays once, from its best score, so replays can't farm it.
    function earned() {
        var career = readJson('hg-career') || {};
        var days = career.days && typeof career.days === 'object' ? career.days : {};
        var quests = readJson('hg-quests') || {};
        var chest = quests.chest && typeof quests.chest === 'object' ? quests.chest : {};
        var sum = 0;
        Object.keys(days).filter(function (k) { return ISO.test(k); }).forEach(function (key) {
            var row = days[key] || {};
            var best = Math.max(num(row.best), num(row.score));
            var total = num(row.total);
            if (!total) return;
            var run = 1;
            var back = shift(key, -1);
            while (days[back] && run < 7) { run += 1; back = shift(back, -1); }
            sum += 5 + best * 3;
            if (best >= total) sum += 15;
            if (run >= 2) sum += run * 2;
            if (chest[key]) sum += 25;
        });
        return sum;
    }

    function bank() {
        var now = earned();
        if (now > state.banked) {
            state.banked = now;
            save();
        }
    }
    bank();
    save();

    // Coins the player hasn't watched land yet (new rounds, and the welcome gift once).
    function pending() { return Math.max(0, state.banked - state.shown) + (state.welcomed ? 0 : WELCOME); }

    function balance() { return Math.max(0, state.banked + state.grants - state.spent); }
    function spend(amount) {
        if (balance() < amount) return false;
        state.spent += amount;
        state.shown = Math.max(0, state.shown);
        save();
        return true;
    }
    function grant(amount) { state.grants += amount; save(); }

    // ---- Helpers ----
    function el(tag, cls, text) {
        var node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text != null) node.textContent = text;
        return node;
    }

    function sound(name, arg) {
        try { if (window.HGSound && HGSound[name]) return HGSound[name](arg); } catch (err) {}
        return 0;
    }

    function ensureSound() {
        if (window.HGSound || document.getElementById('vault-sound')) return;
        var s = document.createElement('script');
        s.id = 'vault-sound';
        s.src = '/sound.js?v=10';
        document.head.appendChild(s);
    }

    function burst(node, colors, count, extra) {
        if (reduce || !window.HGFX || !HGFX.burst || !node) return;
        var o = { count: count || 40, colors: colors, speed: 8, shape: 'spark', gravity: 0.08 };
        if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
        HGFX.burst(node, o);
    }

    function buzz(ms) { if (touch && navigator.vibrate) { try { navigator.vibrate(ms); } catch (err) {} } }

    function restart(node, cls) {
        if (!node) return;
        node.classList.remove(cls);
        void node.offsetWidth;
        node.classList.add(cls);
    }

    function coinIcon(cls) {
        var span = el('span', 'vlt-coin' + (cls ? ' ' + cls : ''));
        span.setAttribute('aria-hidden', 'true');
        return span;
    }

    function rollNumber(node, from, to, ms) {
        if (!node) return;
        if (reduce || from === to) { node.textContent = String(to); return; }
        var start = performance.now();
        var last = from;
        (function frame(now) {
            var t = Math.min(1, (now - start) / ms);
            var v = Math.round(from + (to - from) * (1 - Math.pow(1 - t, 3)));
            node.textContent = String(v);
            if (v !== last && Math.abs(v - last) >= Math.max(1, Math.round(Math.abs(to - from) / 12))) {
                last = v;
                sound('coin', 2);
            }
            if (t < 1) requestAnimationFrame(frame);
        })(performance.now());
    }

    // ---- Daily drop ----
    function dropStatus() {
        var day = today();
        var d = state.drop;
        if (d.last === day) return { claimed: true, step: d.step, next: d.step % 7 + 1 };
        var step = d.last === shift(day, -1) ? d.step % 7 + 1 : 1;
        return { claimed: false, step: step, next: step };
    }

    function claimDrop() {
        var st = dropStatus();
        if (st.claimed) return null;
        var prize = DROP[st.step - 1];
        state.drop = { last: today(), step: st.step };
        if (prize === 'ticket') state.tickets += 1;
        else state.grants += prize;
        save();
        return prize;
    }

    // ---- Wallet chip ----
    var chip = null;
    var chipNum = null;
    var shownBalance = 0;

    function mountChip() {
        if (body.classList.contains('page-game')) return;
        var bar = document.querySelector('.topbar');
        if (!bar || document.getElementById('vault-chip')) return;
        chip = el('button', 'vlt-chip');
        chip.type = 'button';
        chip.id = 'vault-chip';
        chip.setAttribute('aria-haspopup', 'dialog');
        chip.appendChild(coinIcon());
        chipNum = el('span', 'vlt-chip-num', '0');
        chip.appendChild(chipNum);
        chip.appendChild(el('span', 'vlt-chip-dot'));
        chip.addEventListener('click', function () { openVault(); });
        var host = bar.querySelector('.top-links') || bar.querySelector('.top-tools');
        if (host) host.insertBefore(chip, host.firstChild);
        else bar.appendChild(chip);
        paintChip(false);
        shownBalance = Math.max(0, balance() - pending());
        chipNum.textContent = String(shownBalance);
    }

    function hasNews() {
        return !dropStatus().claimed || state.tickets > 0 || balance() >= CASE_PRICE;
    }

    function paintChip(roll) {
        if (!chip) return;
        var b = balance();
        if (roll) rollNumber(chipNum, shownBalance, b, 900);
        else chipNum.textContent = String(b);
        shownBalance = b;
        chip.classList.toggle('has-news', hasNews());
        chip.setAttribute('aria-label', b + ' press coins. Open the Vault.');
    }

    // ---- Payday: new coins fly from the page into the chip ----
    function flyCoins(fromNode, amount, done) {
        if (!chip) { if (done) done(); return; }
        var target = chip.getBoundingClientRect();
        var start = fromNode && fromNode.getBoundingClientRect ? fromNode.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
        if (reduce) { if (done) done(); return; }
        var count = Math.max(4, Math.min(14, Math.round(amount / 8)));
        var landed = 0;
        for (var i = 0; i < count; i += 1) {
            (function (i) {
                var coin = coinIcon('vlt-fly');
                var sx = start.left + start.width / 2 + (Math.random() - 0.5) * 80;
                var sy = start.top + start.height / 2 + (Math.random() - 0.5) * 40;
                coin.style.left = sx + 'px';
                coin.style.top = sy + 'px';
                document.body.appendChild(coin);
                var dx = target.left + target.width / 2 - sx;
                var dy = target.top + target.height / 2 - sy;
                var arc = -60 - Math.random() * 80;
                var anim = coin.animate([
                    { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 0 },
                    { transform: 'translate(calc(-50% + ' + dx * 0.35 + 'px), calc(-50% + ' + (dy * 0.35 + arc) + 'px)) scale(1.25)', opacity: 1, offset: 0.4 },
                    { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(0.6)', opacity: 1 },
                ], { duration: 720 + Math.random() * 200, delay: i * 55, easing: 'cubic-bezier(0.45, 0, 0.6, 1)', fill: 'both' });
                anim.onfinish = function () {
                    coin.remove();
                    landed += 1;
                    sound('coin', landed % 6);
                    restart(chip, 'is-bump');
                    if (landed === count && done) done();
                };
            })(i);
        }
    }

    function payday() {
        var gain = pending();
        var welcome = !state.welcomed;
        if (gain <= 0 || !chip) return false;
        var anchor = document.querySelector('.score-block') || document.querySelector('.hero') || document.querySelector('main');
        var toast = el('div', 'vlt-payday');
        toast.setAttribute('role', 'status');
        toast.appendChild(coinIcon('is-big'));
        var text = el('div', 'vlt-payday-text');
        text.appendChild(el('strong', '', '+' + gain + ' press coins'));
        text.appendChild(el('small', '', welcome ? 'Welcome to the Vault · spend them on cases and hints' : 'Payday · tap the coins to spend them'));
        toast.appendChild(text);
        toast.addEventListener('click', function () { openVault(); });
        document.body.appendChild(toast);
        window.setTimeout(function () { toast.classList.add('is-out'); }, 3600);
        window.setTimeout(function () { toast.remove(); }, 4200);
        sound('zing');
        flyCoins(toast, gain, function () { paintChip(true); });
        if (reduce) paintChip(false);
        state.shown = state.banked;
        state.welcomed = 1;
        save();
        return true;
    }

    // ---- The Vault sheet ----
    var sheet = null;
    var lastFocus = null;

    function closeVault() {
        if (!sheet) return;
        var s = sheet;
        sheet = null;
        s.classList.add('is-closing');
        body.classList.remove('vault-open');
        window.setTimeout(function () { s.remove(); }, reduce ? 0 : 220);
        document.removeEventListener('keydown', onKey);
        paintChip(false);
        if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    function onKey(event) {
        if (event.key === 'Escape' && sheet && !sheet.classList.contains('is-spinning')) closeVault();
    }

    function openVault(focus) {
        ensureSound();
        if (sheet) { render(focus); return; }
        lastFocus = document.activeElement;
        sheet = el('div', 'vlt-sheet');
        sheet.addEventListener('click', function (event) {
            if (event.target === sheet && !sheet.classList.contains('is-spinning')) closeVault();
        });
        var card = el('div', 'vlt-card');
        card.setAttribute('role', 'dialog');
        card.setAttribute('aria-modal', 'true');
        card.setAttribute('aria-labelledby', 'vlt-title');
        sheet.appendChild(card);
        document.body.appendChild(sheet);
        body.classList.add('vault-open');
        document.addEventListener('keydown', onKey);
        render(focus);
        card.setAttribute('tabindex', '-1');
        card.focus({ preventScroll: true });
        var toast = document.querySelector('.vlt-payday');
        if (toast) toast.classList.add('is-out');
    }

    function render(focus) {
        if (!sheet) return;
        var card = sheet.querySelector('.vlt-card');
        card.innerHTML = '';

        var head = el('div', 'vlt-head');
        var title = el('h2', 'vlt-title', 'The Vault');
        title.id = 'vlt-title';
        head.appendChild(title);
        var close = el('button', 'vlt-close', '×');
        close.type = 'button';
        close.setAttribute('aria-label', 'Close the Vault');
        close.addEventListener('click', closeVault);
        head.appendChild(close);
        card.appendChild(head);

        var purse = el('div', 'vlt-purse');
        purse.appendChild(coinIcon('is-big'));
        var purseNum = el('strong', 'vlt-purse-num', String(balance()));
        purse.appendChild(purseNum);
        purse.appendChild(el('span', 'vlt-purse-label', 'press coins'));
        if (state.tickets) purse.appendChild(el('span', 'vlt-ticket-pill', '🎟️ ×' + state.tickets));
        card.appendChild(purse);

        card.appendChild(dropSection());
        card.appendChild(caseSection());
        card.appendChild(hintSection());
        card.appendChild(collectionSection());

        var how = el('details', 'vlt-how');
        how.appendChild(el('summary', '', 'How to earn coins'));
        var list = el('ul');
        ['Every round you file: 5', 'Every headline right: 3', 'Clean sweep: +15', 'Daily streak: +2 a day (up to +14)', 'Quest chest: +25', 'Daily drop: 10 to 40, and a free case on day 7', 'Duplicates scrap for coins'].forEach(function (t) {
            list.appendChild(el('li', '', t));
        });
        how.appendChild(list);
        card.appendChild(how);

        if (focus === 'drop') {
            var drop = card.querySelector('.vlt-drop');
            if (drop) restart(drop, 'is-focus');
        }
    }

    function section(cls, heading, sub) {
        var s = el('section', 'vlt-sec ' + cls);
        var h = el('div', 'vlt-sec-head');
        h.appendChild(el('h3', '', heading));
        if (sub) h.appendChild(el('p', '', sub));
        s.appendChild(h);
        return s;
    }

    function dropSection() {
        var st = dropStatus();
        var s = section('vlt-drop', 'Daily drop', st.claimed ? 'Come back tomorrow for day ' + st.next : 'Day ' + st.step + ' of 7 · miss a day and it resets');
        var row = el('ol', 'vlt-drop-row');
        DROP.forEach(function (prize, i) {
            var day = i + 1;
            var li = el('li', 'vlt-drop-day');
            var done = st.claimed ? day <= st.step : day < st.step;
            var isToday = !st.claimed && day === st.step;
            if (done) li.classList.add('is-done');
            if (isToday) li.classList.add('is-today');
            if (prize === 'ticket') li.classList.add('is-ticket');
            li.appendChild(el('small', '', 'Day ' + day));
            var icon = el('span', 'vlt-drop-icon', prize === 'ticket' ? '🎟️' : null);
            if (prize !== 'ticket') icon.appendChild(coinIcon());
            li.appendChild(icon);
            li.appendChild(el('b', '', prize === 'ticket' ? 'Case' : String(prize)));
            row.appendChild(li);
        });
        s.appendChild(row);
        if (!st.claimed) {
            var claim = el('button', 'vlt-btn is-gold', 'Claim day ' + st.step);
            claim.type = 'button';
            claim.addEventListener('click', function () {
                var from = Number(sheet.querySelector('.vlt-purse-num').textContent) || 0;
                var prize = claimDrop();
                var today = row.querySelector('.is-today');
                burst(today || claim, ['#f2b632', '#ffd66b', '#fff1c2', '#ffffff'], 60);
                sound('best');
                buzz(20);
                if (today) {
                    today.classList.add('is-claimed');
                    today.classList.add('is-done');
                }
                window.setTimeout(function () {
                    render();
                    if (prize !== 'ticket') rollNumber(sheet && sheet.querySelector('.vlt-purse-num'), from, balance(), 700);
                    paintChip(false);
                }, reduce ? 0 : 650);
            });
            s.appendChild(claim);
        }
        return s;
    }

    function caseSection() {
        var s = section('vlt-case', 'Press Case', 'One skin inside. Restyles every page.');
        var box = el('div', 'vlt-case-art');
        box.setAttribute('aria-hidden', 'true');
        box.appendChild(el('span', 'vlt-case-lid'));
        box.appendChild(el('span', 'vlt-case-body', 'PRESS'));
        box.appendChild(el('span', 'vlt-case-shine'));
        s.appendChild(box);
        var odds = el('ul', 'vlt-odds');
        RARITY.forEach(function (r) {
            var li = el('li');
            li.style.setProperty('--r', r.color);
            li.appendChild(el('i'));
            li.appendChild(document.createTextNode(r.name + ' ' + r.weight + '%'));
            odds.appendChild(li);
        });
        s.appendChild(odds);
        var pity = el('div', 'vlt-pity');
        var left = PITY - state.pity;
        pity.appendChild(el('span', '', left <= 1 ? 'Next case: Epic or better, guaranteed' : 'Epic or better guaranteed within ' + left + ' cases'));
        var bar = el('span', 'vlt-pity-bar');
        var fill = el('span');
        fill.style.width = Math.round((state.pity / PITY) * 100) + '%';
        bar.appendChild(fill);
        pity.appendChild(bar);
        s.appendChild(pity);

        var actions = el('div', 'vlt-actions');
        if (state.tickets > 0) {
            var free = el('button', 'vlt-btn is-gold', '🎟️ Open free');
            free.type = 'button';
            free.addEventListener('click', function () { openCase(true); });
            actions.appendChild(free);
        }
        var buy = el('button', 'vlt-btn is-case');
        buy.type = 'button';
        buy.appendChild(document.createTextNode('Open case · '));
        buy.appendChild(coinIcon());
        buy.appendChild(document.createTextNode(String(CASE_PRICE)));
        var can = balance() >= CASE_PRICE;
        if (!can) {
            buy.setAttribute('aria-disabled', 'true');
            buy.classList.add('is-short');
        }
        buy.addEventListener('click', function () {
            if (balance() < CASE_PRICE) {
                restart(buy, 'is-nope');
                sound('miss');
                note(s, 'You need ' + (CASE_PRICE - balance()) + ' more coins. Play today’s round to earn some.');
                return;
            }
            openCase(false);
        });
        actions.appendChild(buy);
        s.appendChild(actions);
        return s;
    }

    function note(section, text) {
        var old = section.querySelector('.vlt-note');
        if (old) old.remove();
        var p = el('p', 'vlt-note', text);
        p.setAttribute('role', 'status');
        section.appendChild(p);
    }

    function hintSection() {
        var s = section('vlt-hints', 'Strike-outs 💡', 'Rules out one wrong answer on the card you’re on. Two per round. Not allowed in challenges.');
        var row = el('div', 'vlt-hint-row');
        var have = el('p', 'vlt-hint-have');
        have.appendChild(el('strong', '', String(state.hints)));
        have.appendChild(document.createTextNode(state.hints === 1 ? ' strike-out ready' : ' strike-outs ready'));
        row.appendChild(have);
        [[1, HINT_PRICE], [3, HINT_PACK]].forEach(function (pack) {
            var b = el('button', 'vlt-btn is-small');
            b.type = 'button';
            b.appendChild(document.createTextNode('+' + pack[0] + ' · '));
            b.appendChild(coinIcon());
            b.appendChild(document.createTextNode(String(pack[1])));
            if (balance() < pack[1]) b.classList.add('is-short');
            b.addEventListener('click', function () {
                if (!spend(pack[1])) {
                    restart(b, 'is-nope');
                    sound('miss');
                    return;
                }
                state.hints += pack[0];
                save();
                burst(b, ['#ffd66b', '#ffffff', '#7cc4ff'], 26);
                sound('coin', 4);
                buzz(12);
                render();
            });
            row.appendChild(b);
        });
        s.appendChild(row);
        return s;
    }

    function swatch(id) {
        var sw = el('span', 'px-swatch vlt-swatch');
        sw.setAttribute('data-skin', id);
        sw.setAttribute('aria-hidden', 'true');
        sw.appendChild(el('span', 'px-sw-head'));
        sw.appendChild(el('span', 'px-sw-line'));
        sw.appendChild(el('span', 'px-sw-line is-short'));
        var tiles = el('span', 'px-sw-tiles');
        tiles.appendChild(el('span', 'is-y'));
        tiles.appendChild(el('span', 'is-y'));
        tiles.appendChild(el('span', 'is-n'));
        sw.appendChild(tiles);
        return sw;
    }

    function currentSkin() {
        try { return localStorage.getItem('hg-skin') || 'classic'; } catch (err) { return 'classic'; }
    }

    function equip(id) {
        try {
            if (id === 'classic') localStorage.removeItem('hg-skin');
            else localStorage.setItem('hg-skin', id);
        } catch (err) {}
        if (id === 'classic') body.removeAttribute('data-skin');
        else body.setAttribute('data-skin', id);
    }

    function collectionSection() {
        var owned = ITEMS.filter(function (item) { return state.owned[item.id]; }).length;
        var s = section('vlt-coll', 'Collection', owned + ' / ' + ITEMS.length + ' case skins');
        var bar = el('span', 'vlt-coll-bar');
        var fill = el('span');
        fill.style.width = Math.round((owned / ITEMS.length) * 100) + '%';
        bar.appendChild(fill);
        s.appendChild(bar);
        var grid = el('div', 'vlt-grid');
        var current = currentSkin();
        ITEMS.forEach(function (item) {
            var r = RARITY[item.r];
            var have = !!state.owned[item.id];
            var b = el('button', 'vlt-item' + (have ? '' : ' is-locked') + (current === item.id ? ' is-on' : ''));
            b.type = 'button';
            b.style.setProperty('--r', r.color);
            b.appendChild(swatch(item.id));
            b.appendChild(el('strong', '', have ? item.name : '???'));
            b.appendChild(el('small', '', current === item.id ? 'In use' : r.name));
            b.setAttribute('aria-label', have ? item.name + ', ' + r.name + (current === item.id ? ', in use' : ', tap to use') : 'Locked ' + r.name + ' skin');
            b.addEventListener('click', function () {
                if (!have) { restart(b, 'is-nope'); return; }
                var next = current === item.id ? 'classic' : item.id;
                equip(next);
                sound('tick', 3);
                render();
            });
            grid.appendChild(b);
        });
        s.appendChild(grid);
        return s;
    }

    // ---- Case opening ----
    function rollRarity(forceHigh) {
        var pool = forceHigh ? RARITY.slice(2) : RARITY;
        var total = pool.reduce(function (sum, r) { return sum + r.weight; }, 0);
        var x = Math.random() * total;
        for (var i = 0; i < pool.length; i += 1) {
            x -= pool[i].weight;
            if (x < 0) return RARITY.indexOf(pool[i]);
        }
        return 0;
    }

    function rollItem(r) {
        var pool = ITEMS.filter(function (item) { return item.r === r; });
        return pool[Math.floor(Math.random() * pool.length)];
    }

    function reelTile(item) {
        var r = RARITY[item.r];
        var tile = el('div', 'vlt-tile');
        tile.style.setProperty('--r', r.color);
        tile.appendChild(swatch(item.id));
        tile.appendChild(el('span', 'vlt-tile-name', item.name));
        return tile;
    }

    function openCase(free) {
        if (free) {
            if (state.tickets < 1) return;
            state.tickets -= 1;
            save();
        } else if (!spend(CASE_PRICE)) return;

        var forceHigh = state.pity >= PITY - 1;
        var r = rollRarity(forceHigh);
        var win = rollItem(r);
        state.opens += 1;
        state.pity = r >= 2 ? 0 : state.pity + 1;
        var dupe = !!state.owned[win.id];
        state.owned[win.id] = 1;
        if (dupe) state.grants += RARITY[r].refund;
        save();
        paintChip(false);

        var card = sheet.querySelector('.vlt-card');
        sheet.classList.add('is-spinning');
        card.innerHTML = '';
        var stage = el('div', 'vlt-open');
        stage.appendChild(el('p', 'vlt-open-kicker', 'Opening Press Case #' + state.opens));
        var art = el('div', 'vlt-case-art is-opening');
        art.setAttribute('aria-hidden', 'true');
        art.appendChild(el('span', 'vlt-case-lid'));
        art.appendChild(el('span', 'vlt-case-body', 'PRESS'));
        stage.appendChild(art);
        var reel = el('div', 'vlt-reel');
        var strip = el('div', 'vlt-strip');
        var WIN_AT = 46;
        var COUNT = 54;
        for (var i = 0; i < COUNT; i += 1) {
            var item;
            if (i === WIN_AT) item = win;
            else if (i === WIN_AT + 1 && r < 3 && Math.random() < 0.5) item = rollItem(3);
            else item = rollItem(rollRarity(false));
            strip.appendChild(reelTile(item));
        }
        reel.appendChild(strip);
        reel.appendChild(el('span', 'vlt-marker'));
        stage.appendChild(reel);
        var skip = el('button', 'vlt-skip', 'Skip');
        skip.type = 'button';
        stage.appendChild(skip);
        card.appendChild(stage);

        var tiles = strip.children;
        var step = 0;
        var settled = false;

        function land() {
            if (settled) return;
            settled = true;
            reveal(win, r, dupe);
        }

        requestAnimationFrame(function () {
            var tileBox = tiles[0].getBoundingClientRect();
            var gap = tiles[1].getBoundingClientRect().left - tileBox.left;
            step = gap;
            var width = reel.clientWidth;
            var jitter = (Math.random() - 0.5) * (tileBox.width * 0.7);
            var end = WIN_AT * gap + tileBox.width / 2 - width / 2 + jitter;
            if (reduce) {
                strip.style.transform = 'translateX(' + (-end) + 'px)';
                window.setTimeout(land, 300);
                return;
            }
            var duration = 5600;
            var anim = strip.animate([
                { transform: 'translateX(0)' },
                { transform: 'translateX(' + (-end) + 'px)' },
            ], { duration: duration, easing: 'cubic-bezier(0.06, 0.62, 0.1, 1)', fill: 'forwards' });
            var lastIdx = -1;
            var reelLeft = reel.getBoundingClientRect().left;
            (function tick() {
                if (settled) return;
                var stripLeft = strip.getBoundingClientRect().left;
                var idx = Math.floor((reelLeft + width / 2 - stripLeft) / step);
                if (idx !== lastIdx) {
                    lastIdx = idx;
                    sound('tick', idx % 5);
                    if (tiles[idx]) {
                        Array.prototype.forEach.call(strip.querySelectorAll('.is-under'), function (t) { t.classList.remove('is-under'); });
                        tiles[idx].classList.add('is-under');
                    }
                }
                requestAnimationFrame(tick);
            })();
            anim.onfinish = function () { window.setTimeout(land, 350); };
            skip.addEventListener('click', function () { anim.finish(); });
        });
    }

    function reveal(win, r, dupe) {
        if (!sheet) return;
        var rarity = RARITY[r];
        var card = sheet.querySelector('.vlt-card');
        card.innerHTML = '';
        var out = el('div', 'vlt-won is-' + rarity.id);
        out.style.setProperty('--r', rarity.color);
        out.appendChild(el('span', 'vlt-rays'));
        out.appendChild(el('p', 'vlt-won-rarity', rarity.name));
        var big = swatch(win.id);
        big.classList.add('vlt-won-swatch');
        out.appendChild(big);
        out.appendChild(el('h3', 'vlt-won-name', win.name));
        out.appendChild(el('p', 'vlt-won-sub', dupe ? 'Duplicate · scrapped for +' + rarity.refund + ' coins' : 'New skin unlocked!'));
        var actions = el('div', 'vlt-actions');
        if (!dupe || currentSkin() !== win.id) {
            var use = el('button', 'vlt-btn is-gold', currentSkin() === win.id ? 'In use' : 'Equip now');
            use.type = 'button';
            use.addEventListener('click', function () {
                equip(win.id);
                restart(out, 'is-equip');
                use.textContent = 'Equipped ✓';
                sound('tick', 4);
            });
            actions.appendChild(use);
        }
        var again = el('button', 'vlt-btn is-case');
        again.type = 'button';
        if (state.tickets > 0) again.textContent = '🎟️ Open another free';
        else {
            again.appendChild(document.createTextNode('Again · '));
            again.appendChild(coinIcon());
            again.appendChild(document.createTextNode(String(CASE_PRICE)));
            if (balance() < CASE_PRICE) again.classList.add('is-short');
        }
        again.addEventListener('click', function () {
            if (state.tickets > 0) return openCase(true);
            if (balance() < CASE_PRICE) {
                restart(again, 'is-nope');
                sound('miss');
                return;
            }
            openCase(false);
        });
        actions.appendChild(again);
        var back = el('button', 'vlt-btn is-quiet', 'Back to the Vault');
        back.type = 'button';
        back.addEventListener('click', function () { sheet.classList.remove('is-spinning'); render(); });
        actions.appendChild(back);
        out.appendChild(actions);
        card.appendChild(out);
        sheet.classList.remove('is-spinning');

        var colors = [rarity.color, '#ffffff', r >= 3 ? '#ffd66b' : rarity.color];
        window.setTimeout(function () {
            burst(big, colors, 30 + r * 30, { speed: 9 + r });
            if (r >= 3 && window.HGFX && HGFX.rain && !reduce) HGFX.rain(160, ['#f2b632', '#ffd66b', '#fff1c2', '#ffffff']);
            if (r >= 2) sound('best'); else sound('coin', 5);
            if (r >= 3) sound('milestone', 3);
            buzz(r >= 2 ? [20, 40, 30] : 16);
        }, reduce ? 0 : 120);
        paintChip(false);
        var focusBtn = actions.querySelector('button');
        if (focusBtn) focusBtn.focus({ preventScroll: true });
    }

    // ---- Strike-out hints on the play page ----
    function mountHints() {
        var form = document.getElementById('game-form');
        if (!form) return;
        var inChallenge = !!form.getAttribute('data-vs');
        var key = (body.getAttribute('data-round-day') || 'day') + (/[?&]day=([\d-]+)/.exec(location.search) || ['', ''])[1];
        var host = document.querySelector('.progress');
        if (!host) return;
        var btn = el('button', 'vlt-hintbtn');
        btn.type = 'button';
        btn.id = 'vault-hint';
        host.appendChild(btn);

        function active() { return form.querySelector('.card.is-active:not(.is-revealed)'); }

        function paint() {
            var used = num(state.used[key]);
            var card = active();
            btn.innerHTML = '';
            btn.appendChild(el('span', 'vlt-hint-bulb', '💡'));
            var off = '';
            if (inChallenge) off = 'No hints in challenges';
            else if (used >= HINTS_PER_ROUND) off = 'Hints used up';
            else if (!card) off = '';
            else if (card.querySelector('.choice.is-struck')) off = 'One per card';
            var label;
            if (off) label = off === 'One per card' ? 'Used' : (off === 'Hints used up' ? 'Done' : 'Off');
            else if (state.hints > 0) label = 'Hint ×' + state.hints;
            else label = 'Hint ' + HINT_PRICE;
            btn.appendChild(el('span', 'vlt-hint-label', label));
            if (!off && state.hints <= 0) btn.appendChild(coinIcon());
            btn.title = off || 'Strike out one wrong answer';
            var dots = el('span', 'vlt-hint-dots');
            for (var i = 0; i < HINTS_PER_ROUND; i += 1) dots.appendChild(el('i', i < used ? 'is-used' : ''));
            btn.appendChild(dots);
            var blocked = !!off || !card || (state.hints <= 0 && balance() < HINT_PRICE);
            btn.classList.toggle('is-off', blocked);
            btn.setAttribute('aria-disabled', blocked ? 'true' : 'false');
            btn.setAttribute('aria-label', off || ('Strike out one wrong answer. ' + (state.hints > 0 ? state.hints + ' strike-outs left.' : 'Costs ' + HINT_PRICE + ' coins, you have ' + balance() + '.')));
            btn.hidden = !card && !off;
        }

        btn.addEventListener('click', function () {
            var card = active();
            var used = num(state.used[key]);
            if (inChallenge || !card || used >= HINTS_PER_ROUND || card.querySelector('.choice.is-struck')) {
                restart(btn, 'is-nope');
                return;
            }
            if (state.hints > 0) state.hints -= 1;
            else if (!spend(HINT_PRICE)) {
                restart(btn, 'is-nope');
                sound('miss');
                var tip = el('span', 'vlt-hint-tip', 'Need ' + (HINT_PRICE - balance()) + ' more coins');
                btn.appendChild(tip);
                window.setTimeout(function () { tip.remove(); }, 1800);
                return;
            }
            var answer = card.getAttribute('data-answer') || '';
            var select = card.querySelector('select');
            var wrong = Array.prototype.filter.call(card.querySelectorAll('.choice'), function (c) {
                var v = c.getAttribute('data-value');
                return v !== answer && !c.disabled && v !== (select && select.value);
            });
            if (!wrong.length) { paint(); return; }
            var pick = wrong[Math.floor(Math.random() * wrong.length)];
            pick.classList.add('is-struck');
            pick.disabled = true;
            pick.setAttribute('aria-label', pick.getAttribute('data-value') + ', ruled out');
            state.used[key] = used + 1;
            save();
            sound('snap');
            buzz(14);
            burst(pick, ['#ffd66b', '#ffffff'], 18, { speed: 5 });
            restart(btn, 'is-fired');
            paint();
        });

        document.addEventListener('hg:deal', paint);
        document.addEventListener('hg:reveal', function () { window.setTimeout(paint, 30); });
        document.addEventListener('hg:pick', paint);
        form.addEventListener('submit', function () { btn.hidden = true; });
        paint();
        // The reveal step has no event in every build, so keep the label honest.
        window.setInterval(paint, 1200);
    }

    // ---- Boot ----
    function boot() {
        mountChip();
        mountHints();
        var isHome = body.classList.contains('page-home');
        var isResults = body.classList.contains('page-results');
        var intro = 0;
        try { intro = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--intro')) * 1000 || 0; } catch (err) {}
        if (isHome || isResults) {
            window.setTimeout(function () {
                bank();
                var paid = payday();
                if (isHome && !dropStatus().claimed && !sheet) {
                    window.setTimeout(function () {
                        var stats = document.getElementById('stats-sheet');
                        if (stats && !stats.hidden) return;
                        if (document.querySelector('.hx-toast, .px-toast-wrap .is-in')) return;
                        openVault('drop');
                    }, paid ? 2200 : 400);
                }
            }, intro + (isResults ? 3200 : 1400));
        }
        // Coins earned elsewhere (a quest chest on the home page) land without a reload.
        window.setInterval(function () {
            var before = state.banked;
            bank();
            if (state.banked > before) payday();
        }, 2000);
    }

    window.HGVault = {
        items: ITEMS.map(function (item) { return { id: item.id, name: item.name, rarity: RARITY[item.r].name, color: RARITY[item.r].color }; }),
        owns: function (id) { return !!state.owned[id]; },
        balance: balance,
        open: openVault,
    };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
})();
