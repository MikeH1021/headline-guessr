// The Vault: press coins, the daily drop, Press Case openings, the skin collection
// strike-out hints, selling skins back at a daily market price, and the daily spin. Coins are worked out on this browser from the hg-career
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
    var HINT_PRICE = 60;
    var HINT_PACK = 145;
    var HINTS_PER_ROUND = 2;
    var WELCOME = 150;
    var PITY = 8;
    var RATE_DAY = '2026-12-01';
    var OLD_PAY = { round: 5, right: 3, sweep: 15, streak: 2, chest: 25 };
    var PAY = { round: 12, right: 7, sweep: 40, streak: 5, chest: 60 };
    var DROP = [10, 15, 20, 25, 30, 40, 'ticket'];

    var RARITY = [
        // value: the base sell price. The market moves it up to 20% either way each day.
        { id: 'common', name: 'Common', color: '#5b8cff', weight: 60, value: 6 },
        { id: 'rare', name: 'Rare', color: '#9b5cff', weight: 26, value: 40 },
        { id: 'epic', name: 'Epic', color: '#e23fd0', weight: 10, value: 140 },
        { id: 'legend', name: 'Legendary', color: '#f2b632', weight: 4, value: 420 },
    ];

    // Case-only skins. Colours live in app/vault.css and app/skin-fx.css under body[data-skin];
    // every one has a moving backdrop in skin-fx.css.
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
        { id: 'ticker', name: 'Ticker tape', r: 0 },
        { id: 'lilac', name: 'Lavender proof', r: 0 },
        { id: 'citrus', name: 'Morning citrus', r: 0 },
        { id: 'fog', name: 'Fog bulletin', r: 0 },
        { id: 'terminal', name: 'Terminal', r: 1 },
        { id: 'blueprint', name: 'Blueprint', r: 1 },
        { id: 'ember', name: 'Night shift', r: 1 },
        { id: 'cosmos', name: 'Deep space', r: 2 },
        { id: 'lava', name: 'Lava lamp', r: 2 },
        { id: 'prism', name: 'Prism', r: 3 },
        { id: 'goldleaf', name: 'Gold leaf', r: 3 },
    ];

    function byId(id) { return ITEMS.filter(function (item) { return item.id === id; })[0] || null; }

    // ---- Daily spin ----
    // 24 equal slices, so what you see is the real odds: each slice is 1 in 24.
    var PRIZES = {
        c10: { kind: 'coins', n: 10, label: '10', fill: '#d99a1e', ink: '#2a1a00', say: '+10 coins' },
        c25: { kind: 'coins', n: 25, label: '25', fill: '#f2b632', ink: '#2a1a00', say: '+25 coins' },
        c50: { kind: 'coins', n: 50, label: '50', fill: '#ffd66b', ink: '#2a1a00', say: '+50 coins' },
        c150: { kind: 'coins', n: 150, label: '150', fill: '#e23fd0', ink: '#ffffff', say: 'Jackpot! +150 coins', big: true },
        h1: { kind: 'hints', n: 1, label: 'HINT', fill: '#2a1d05', ink: '#ffd66b', say: '+1 strike-out' },
        h2: { kind: 'hints', n: 2, label: '2 HINTS', fill: '#3b2a08', ink: '#ffd66b', say: '+2 strike-outs' },
        x25: { kind: 'xp', n: 25, label: '25 XP', fill: '#3f6fe0', ink: '#ffffff', say: '+25 XP' },
        x60: { kind: 'xp', n: 60, label: '60 XP', fill: '#2346a8', ink: '#ffffff', say: '+60 XP' },
        tk: { kind: 'ticket', n: 1, label: 'CASE', fill: '#9b5cff', ink: '#ffffff', say: 'Free Press Case!', big: true },
    };
    var WHEEL = ['c10', 'x25', 'c25', 'h1', 'c10', 'x60', 'c50', 'x25', 'c10', 'tk', 'c25', 'h1',
        'c10', 'x25', 'c25', 'h2', 'c10', 'x25', 'c50', 'h1', 'c10', 'x60', 'c25', 'c150'];
    var SLICE = 360 / WHEEL.length;

    // ---- Market ----
    function hash(text) {
        var h = 2166136261;
        for (var i = 0; i < text.length; i += 1) {
            h ^= text.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return h >>> 0;
    }
    function priceOn(item, day) {
        var wobble = (hash(item.id + ':' + day) % 41 - 20) / 100;
        return Math.max(1, Math.round(RARITY[item.r].value * (1 + wobble)));
    }
    function price(item) { return priceOn(item, today()); }
    function trend(item) {
        var was = priceOn(item, shift(today(), -1));
        var now = price(item);
        return now > was ? 1 : (now < was ? -1 : 0);
    }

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
    if (!state.spin || typeof state.spin !== 'object') state.spin = { last: '', slot: -1 };
    if (!state.spinXp || typeof state.spinXp !== 'object') state.spinXp = {};
    if (typeof state.played !== 'string') state.played = '';
    state.sold = num(state.sold);
    if (!state.started) {
        state.started = 1;
        state.grants += WELCOME;
        state.welcomed = 0;
    }

    function save() {
        var keys = Object.keys(state.used).sort();
        keys.slice(0, Math.max(0, keys.length - 30)).forEach(function (k) { delete state.used[k]; });
        var xpKeys = Object.keys(state.spinXp).sort();
        xpKeys.slice(0, Math.max(0, xpKeys.length - 400)).forEach(function (k) { delete state.spinXp[k]; });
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
            // Pay went up about 2.5x on RATE_DAY (a case about every other day). Earlier days
            // keep the old rates so long histories don't turn into a lump sum.
            var pay = key >= RATE_DAY ? PAY : OLD_PAY;
            sum += pay.round + best * pay.right;
            if (best >= total) sum += pay.sweep;
            if (run >= 2) sum += run * pay.streak;
            if (chest[key]) sum += pay.chest;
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

    // ---- Daily spin: unlocks once you file any round today ----
    function playedToday() {
        if (state.played === today()) return true;
        var career = readJson('hg-career') || {};
        var days = career.days && typeof career.days === 'object' ? career.days : {};
        return !!(days[today()] && num(days[today()].total));
    }
    function spinStatus() {
        if (state.spin.last === today()) return 'done';
        return playedToday() ? 'ready' : 'locked';
    }
    function claimSpin() {
        if (spinStatus() !== 'ready') return -1;
        var slot = Math.floor(Math.random() * WHEEL.length);
        var prize = PRIZES[WHEEL[slot]];
        state.spin = { last: today(), slot: slot };
        if (prize.kind === 'coins') state.grants += prize.n;
        else if (prize.kind === 'hints') state.hints += prize.n;
        else if (prize.kind === 'ticket') state.tickets += prize.n;
        else if (prize.kind === 'xp') state.spinXp[today()] = (num(state.spinXp[today()]) || 0) + prize.n;
        save();
        return slot;
    }

    // ---- Selling ----
    function sell(id) {
        var item = byId(id);
        if (!item || !state.owned[id]) return 0;
        var paid = price(item);
        delete state.owned[id];
        state.grants += paid;
        state.sold += 1;
        save();
        if (currentSkin() === id) equip('classic');
        return paid;
    }

    // Two taps to sell: the first arms the button, the second within 3s confirms.
    function sellButton(item, onSold) {
        var b = el('button', 'vlt-sell');
        b.type = 'button';
        var t = trend(item);
        function idle() {
            b.classList.remove('is-armed');
            b.innerHTML = '';
            b.appendChild(document.createTextNode('Sell for '));
            b.appendChild(coinIcon());
            b.appendChild(document.createTextNode(String(price(item))));
            if (t) b.appendChild(el('i', 'vlt-trend ' + (t > 0 ? 'is-up' : 'is-down'), t > 0 ? '▲' : '▼'));
            b.setAttribute('aria-label', 'Sell ' + item.name + ' for about ' + price(item) + ' coins' + (t > 0 ? ', price up today' : (t < 0 ? ', price down today' : '')));
        }
        idle();
        var timer = 0;
        b.addEventListener('click', function (event) {
            event.stopPropagation();
            if (!b.classList.contains('is-armed')) {
                b.classList.add('is-armed');
                b.textContent = 'Tap to confirm';
                b.setAttribute('aria-label', 'Confirm: sell ' + item.name + ' for ' + price(item) + ' coins');
                sound('tick', 2);
                timer = window.setTimeout(idle, 3000);
                return;
            }
            window.clearTimeout(timer);
            var paid = sell(item.id);
            if (!paid) return;
            sound('coin', 5);
            buzz([12, 30, 12]);
            onSold(paid, b);
        });
        return b;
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
        return !dropStatus().claimed || spinStatus() === 'ready' || state.tickets > 0 || balance() >= CASE_PRICE;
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
    function flyCoins(fromNode, amount, done, toNode) {
        var dest = toNode || chip;
        if (!dest) { if (done) done(); return; }
        var target = dest.getBoundingClientRect();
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
                    restart(dest, 'is-bump');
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
        card.appendChild(spinSection());
        card.appendChild(caseSection());
        card.appendChild(hintSection());
        card.appendChild(collectionSection());

        var how = el('details', 'vlt-how');
        how.appendChild(el('summary', '', 'How to earn coins'));
        var list = el('ul');
        ['Every round you file: ' + PAY.round, 'Every headline right: ' + PAY.right, 'Clean sweep: +' + PAY.sweep, 'Daily streak: +' + PAY.streak + ' a day (up to +' + PAY.streak * 7 + ')', 'Quest chest: +' + PAY.chest, 'Daily drop: 10 to 40, and a free case on day 7', 'Daily spin: coins, XP, strike-outs or a free case', 'Sell skins you don’t want; prices move a little every day', 'Duplicates sell themselves at the day’s price'].forEach(function (t) {
            list.appendChild(el('li', '', t));
        });
        how.appendChild(list);
        card.appendChild(how);

        if (focus === 'drop' || focus === 'spin') {
            var target = card.querySelector(focus === 'spin' ? '.vlt-spin' : '.vlt-drop');
            if (target) {
                restart(target, 'is-focus');
                if (focus === 'spin') target.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
            }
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
        var s = section('vlt-coll', 'Collection', owned + ' / ' + ITEMS.length + ' case skins · sell prices move daily');
        var bar = el('span', 'vlt-coll-bar');
        var fill = el('span');
        fill.style.width = Math.round((owned / ITEMS.length) * 100) + '%';
        bar.appendChild(fill);
        s.appendChild(bar);
        var grid = el('div', 'vlt-grid');
        var current = currentSkin();
        ITEMS.slice().sort(function (a, b) { return a.r - b.r; }).forEach(function (item) {
            var r = RARITY[item.r];
            var have = !!state.owned[item.id];
            var tile = el('div', 'vlt-item' + (have ? '' : ' is-locked') + (current === item.id ? ' is-on' : ''));
            tile.style.setProperty('--r', r.color);
            var b = el('button', 'vlt-item-main');
            b.type = 'button';
            b.appendChild(swatch(item.id));
            b.appendChild(el('strong', '', have ? item.name : '???'));
            b.appendChild(el('small', '', current === item.id ? 'In use' : r.name));
            b.setAttribute('aria-label', have ? item.name + ', ' + r.name + (current === item.id ? ', in use' : ', tap to use') : 'Locked ' + r.name + ' skin');
            b.addEventListener('click', function () {
                if (!have) { restart(tile, 'is-nope'); return; }
                var next = current === item.id ? 'classic' : item.id;
                equip(next);
                sound('tick', 3);
                render();
            });
            tile.appendChild(b);
            if (have) {
                tile.appendChild(sellButton(item, function (paid, btn) {
                    var purseNum = sheet && sheet.querySelector('.vlt-purse-num');
                    var from = purseNum ? Number(purseNum.textContent) || 0 : 0;
                    tile.classList.add('is-sold');
                    burst(tile, [r.color, '#ffd66b', '#ffffff'], 24 + item.r * 14, { speed: 6 + item.r });
                    var done = function () {
                        render();
                        var fresh = sheet && sheet.querySelector('.vlt-purse-num');
                        rollNumber(fresh, from, balance(), 600);
                        paintChip(false);
                    };
                    if (reduce || !purseNum) { done(); return; }
                    flyCoins(btn, Math.max(paid, 24), function () {}, purseNum);
                    window.setTimeout(done, 700);
                }));
            }
            grid.appendChild(tile);
        });
        s.appendChild(grid);
        return s;
    }

    // ---- Daily spin section ----
    function wheelSvg() {
        var ns = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '-130 -130 260 260');
        svg.setAttribute('class', 'vlt-wheel-svg');
        svg.setAttribute('aria-hidden', 'true');
        var R = 124;
        WHEEL.forEach(function (key, i) {
            var prize = PRIZES[key];
            var a0 = (i * SLICE - 90) * Math.PI / 180;
            var a1 = ((i + 1) * SLICE - 90) * Math.PI / 180;
            var path = document.createElementNS(ns, 'path');
            path.setAttribute('d', 'M0 0 L' + (R * Math.cos(a0)).toFixed(2) + ' ' + (R * Math.sin(a0)).toFixed(2) +
                ' A' + R + ' ' + R + ' 0 0 1 ' + (R * Math.cos(a1)).toFixed(2) + ' ' + (R * Math.sin(a1)).toFixed(2) + ' Z');
            path.setAttribute('fill', prize.fill);
            path.setAttribute('class', 'vlt-slice');
            path.setAttribute('data-slot', String(i));
            svg.appendChild(path);
            var mid = (i + 0.5) * SLICE;
            var text = document.createElementNS(ns, 'text');
            text.setAttribute('transform', 'rotate(' + mid + ') translate(0 -84) rotate(-90)');
            text.setAttribute('fill', prize.ink);
            text.setAttribute('class', 'vlt-slice-label' + (prize.big ? ' is-big' : ''));
            text.setAttribute('text-anchor', 'middle');
            text.setAttribute('dominant-baseline', 'central');
            text.textContent = prize.label;
            svg.appendChild(text);
        });
        var rim = document.createElementNS(ns, 'circle');
        rim.setAttribute('r', String(R));
        rim.setAttribute('class', 'vlt-wheel-rim');
        svg.appendChild(rim);
        for (var i = 0; i < WHEEL.length; i += 1) {
            var a = (i * SLICE - 90) * Math.PI / 180;
            var dot = document.createElementNS(ns, 'circle');
            dot.setAttribute('cx', (R * Math.cos(a)).toFixed(2));
            dot.setAttribute('cy', (R * Math.sin(a)).toFixed(2));
            dot.setAttribute('r', '3');
            dot.setAttribute('class', 'vlt-wheel-peg');
            svg.appendChild(dot);
        }
        return svg;
    }

    function spinSection() {
        var status = spinStatus();
        var sub = status === 'done' ? 'Spun today · back tomorrow'
            : (status === 'ready' ? 'One free spin a day · every slice is 1 in 24' : 'Unlocks once you finish a round today');
        var s = section('vlt-spin', 'Daily spin 🎡', sub);
        var wrap = el('div', 'vlt-wheel' + (status === 'locked' ? ' is-locked' : ''));
        var spinner = el('div', 'vlt-wheel-turn');
        spinner.appendChild(wheelSvg());
        wrap.appendChild(spinner);
        wrap.appendChild(el('span', 'vlt-wheel-pointer'));
        var hub = el('button', 'vlt-wheel-hub', status === 'done' ? '✓' : (status === 'ready' ? 'SPIN' : '🔒'));
        hub.type = 'button';
        hub.setAttribute('aria-label', status === 'ready' ? 'Spin the daily wheel' : (status === 'done' ? 'Already spun today' : 'Finish a round today to unlock the spin'));
        wrap.appendChild(hub);
        s.appendChild(wrap);
        var result = el('p', 'vlt-spin-result');
        result.setAttribute('role', 'status');
        s.appendChild(result);
        if (status === 'done' && state.spin.slot >= 0) {
            var last = PRIZES[WHEEL[state.spin.slot]];
            spinner.style.transform = 'rotate(' + (-(state.spin.slot + 0.5) * SLICE) + 'deg)';
            markWin(spinner, state.spin.slot);
            result.textContent = 'Today: ' + last.say;
        }
        if (status === 'ready') {
            wrap.classList.add('is-ready');
            var go = el('button', 'vlt-btn is-gold', 'Spin the wheel');
            go.type = 'button';
            var fire = function () {
                if (wrap.classList.contains('is-spinning') || spinStatus() !== 'ready') return;
                spinWheel(s, wrap, spinner, result, go, hub);
            };
            go.addEventListener('click', fire);
            hub.addEventListener('click', fire);
            s.appendChild(go);
        } else {
            hub.addEventListener('click', function () { restart(wrap, 'is-nope'); });
        }
        return s;
    }

    function markWin(spinner, slot) {
        var on = spinner.querySelector('.vlt-slice[data-slot="' + slot + '"]');
        if (on) on.classList.add('is-win');
    }

    function spinWheel(section, wrap, spinner, result, go, hub) {
        var from = Number(sheet.querySelector('.vlt-purse-num').textContent) || 0;
        var slot = claimSpin();
        if (slot < 0) return;
        var prize = PRIZES[WHEEL[slot]];
        wrap.classList.remove('is-ready');
        wrap.classList.add('is-spinning');
        sheet.classList.add('is-spinning');
        go.disabled = true;
        go.textContent = 'Spinning…';
        hub.textContent = '…';
        var jitter = (Math.random() - 0.5) * SLICE * 0.7;
        var end = 360 * 6 - (slot + 0.5) * SLICE + jitter;
        var landed = false;

        function land() {
            if (landed) return;
            landed = true;
            spinner.style.transform = 'rotate(' + end + 'deg)';
            wrap.classList.remove('is-spinning');
            sheet.classList.remove('is-spinning');
            markWin(spinner, slot);
            hub.textContent = '✓';
            go.remove();
            result.textContent = prize.say;
            result.classList.add('is-in');
            if (prize.big) result.classList.add('is-big');
            var colors = prize.kind === 'xp' ? ['#7cc4ff', '#3f6fe0', '#ffffff'] : (prize.kind === 'ticket' ? ['#9b5cff', '#e23fd0', '#ffffff'] : ['#f2b632', '#ffd66b', '#fff1c2', '#ffffff']);
            burst(result, colors, prize.big ? 90 : 46, { speed: prize.big ? 11 : 8 });
            if (prize.big && window.HGFX && HGFX.rain && !reduce) HGFX.rain(120, colors);
            sound(prize.big ? 'milestone' : 'best', prize.big ? 3 : undefined);
            buzz(prize.big ? [20, 40, 30] : 18);
            var sub = section.querySelector('.vlt-sec-head p');
            if (sub) sub.textContent = 'Spun today · back tomorrow';
            var purseNum = sheet && sheet.querySelector('.vlt-purse-num');
            if (prize.kind === 'coins' && purseNum) rollNumber(purseNum, from, balance(), 800);
            if (prize.kind === 'xp') {
                try { document.dispatchEvent(new CustomEvent('hg:xp', { detail: { xp: prize.n, from: 'spin' } })); } catch (err) {}
            }
            if (prize.kind === 'hints' || prize.kind === 'ticket') {
                window.setTimeout(function () { if (sheet && section.isConnected && !sheet.classList.contains('is-spinning')) render(); }, 1600);
            }
            paintChip(false);
        }

        if (reduce) {
            spinner.style.transform = 'rotate(' + end + 'deg)';
            window.setTimeout(land, 250);
            return;
        }
        var anim = spinner.animate([
            { transform: 'rotate(0deg)' },
            { transform: 'rotate(' + end + 'deg)' },
        ], { duration: 5200, easing: 'cubic-bezier(0.12, 0.6, 0.08, 1)', fill: 'forwards' });
        var pointer = wrap.querySelector('.vlt-wheel-pointer');
        var lastSlot = -1;
        (function tick() {
            if (landed) return;
            var m = getComputedStyle(spinner).transform;
            var match = /matrix\(([^,]+),\s*([^,]+)/.exec(m);
            if (match) {
                var deg = Math.atan2(Number(match[2]), Number(match[1])) * 180 / Math.PI;
                var at = Math.floor((((-deg) % 360) + 360) % 360 / SLICE);
                if (at !== lastSlot) {
                    lastSlot = at;
                    sound('tick', at % 5);
                    restart(pointer, 'is-flick');
                }
            }
            requestAnimationFrame(tick);
        })();
        anim.onfinish = function () { window.setTimeout(land, 250); };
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
        var dupeValue = dupe ? price(win) : 0;
        if (dupe) state.grants += dupeValue;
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
            reveal(win, r, dupe, dupeValue);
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

    function reveal(win, r, dupe, dupeValue) {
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
        var subLine = el('p', 'vlt-won-sub', dupe ? 'Duplicate · sold at market for +' + dupeValue + ' coins' : 'New skin unlocked!');
        out.appendChild(subLine);
        var actions = el('div', 'vlt-actions');
        var use = null;
        if (!dupe || currentSkin() !== win.id) {
            use = el('button', 'vlt-btn is-gold', currentSkin() === win.id ? 'In use' : 'Equip now');
            use.type = 'button';
            use.addEventListener('click', function () {
                equip(win.id);
                restart(out, 'is-equip');
                use.textContent = 'Equipped ✓';
                sound('tick', 4);
            });
            actions.appendChild(use);
        }
        if (!dupe) {
            var quick = sellButton(win, function (paid, btn) {
                subLine.textContent = 'Sold for +' + paid + ' coins';
                restart(subLine, 'is-bump');
                burst(btn, ['#f2b632', '#ffd66b', '#ffffff'], 30);
                if (use && use.parentNode) use.remove();
                btn.remove();
                big.classList.add('is-sold');
                paintChip(false);
                var again2 = out.querySelector('.vlt-btn.is-case');
                if (again2 && balance() >= CASE_PRICE) again2.classList.remove('is-short');
            });
            quick.classList.add('is-wide');
            actions.appendChild(quick);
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
        document.addEventListener('hg:finale', function () { state.played = today(); save(); });
        form.addEventListener('submit', function () { state.played = today(); save(); });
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
                if (isResults && spinStatus() === 'ready') window.setTimeout(spinNudge, paid ? 4300 : 600);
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

    // After a round, a small card points at the spin it just unlocked.
    function spinNudge() {
        if (sheet || document.querySelector('.vlt-nudge') || spinStatus() !== 'ready') return;
        var nudge = el('button', 'vlt-payday vlt-nudge');
        nudge.type = 'button';
        nudge.appendChild(el('span', 'vlt-nudge-icon', '🎡'));
        var text = el('span', 'vlt-payday-text');
        text.appendChild(el('strong', '', 'Daily spin unlocked'));
        text.appendChild(el('small', '', 'Tap to spin for coins, XP or a free case'));
        nudge.appendChild(text);
        nudge.addEventListener('click', function () { nudge.remove(); openVault('spin'); });
        document.body.appendChild(nudge);
        sound('zing');
        window.setTimeout(function () { nudge.classList.add('is-out'); }, 9000);
        window.setTimeout(function () { nudge.remove(); }, 9600);
    }

    window.HGVault = {
        items: ITEMS.slice().sort(function (a, b) { return a.r - b.r; }).map(function (item) { return { id: item.id, name: item.name, rarity: RARITY[item.r].name, color: RARITY[item.r].color }; }),
        owns: function (id) { return !!state.owned[id]; },
        balance: balance,
        open: openVault,
        spinXp: function () { return state.spinXp; },
    };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
})();
