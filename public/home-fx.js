// Home, daily-return loop and progression layer (polish-3).
// Badges, levels and XP are cosmetic: they are worked out on this browser from
// the hg-career / hg-streak history desk.js already keeps. Nothing here reads
// or changes answers or scores, and nothing is sent anywhere.
(function () {
    var body = document.body;
    if (!body || body.classList.contains('page-admin') || window.HGProgress) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var isHome = body.classList.contains('page-home');
    var isResults = body.classList.contains('page-results');
    var desk = window.HGDesk || null;
    var ISO = /^\d{4}-\d{2}-\d{2}$/;

    // id, icon, name, what it takes, stat it counts, goal, tier (1 bronze, 2 silver, 3 gold)
    var BADGES = [
        ['first', '🗞️', 'First edition', 'Finish a round', 'rounds', 1, 1],
        ['sweep1', '🧹', 'Sweeper', 'Get every card right', 'sweeps', 1, 1],
        ['streak3', '📅', 'Three-peat', '3-day streak', 'streak', 3, 1],
        ['close', '🤏', 'So close', 'Finish one short of a sweep', 'close', 1, 1],
        ['weekend', '☕', 'Weekend edition', 'Play a Saturday and Sunday', 'weekend', 1, 1],
        ['rebound', '📈', 'Rebound', 'Beat your last score by 3+', 'rebound', 1, 1],
        ['return', '↩️', 'Back on the beat', 'Come back after 3+ days off', 'returned', 1, 1],
        ['quick', '⏱️', 'Quick draw', 'Finish a round in under 80 seconds', 'quick', 1, 2],
        ['rounds10', '📰', 'Regular', 'Play 10 rounds', 'rounds', 10, 1],
        ['streak7', '🔥', 'Week warrior', '7-day streak', 'streak', 7, 2],
        ['right50', '🎯', 'Sharp eye', '50 headlines right', 'right', 50, 1],
        ['hot5', '🌶️', 'Purple patch', '5 rounds running at 70%+', 'hotRun', 5, 2],
        ['sweep5', '✨', 'Clean desk', '5 clean sweeps', 'sweeps', 5, 2],
        ['b2b', '🎆', 'Back-to-back', 'Sweep two days running', 'b2b', 1, 2],
        ['rounds25', '🗂️', 'Fixture', 'Play 25 rounds', 'rounds', 25, 2],
        ['streak14', '⚡', 'Fortnighter', '14-day streak', 'streak', 14, 2],
        ['right250', '🦅', 'Eagle eye', '250 headlines right', 'right', 250, 2],
        ['sweep10', '💎', 'Spotless', '10 clean sweeps', 'sweeps', 10, 3],
        ['rounds50', '🏛️', 'Institution', 'Play 50 rounds', 'rounds', 50, 3],
        ['streak30', '🌕', 'Iron desk', '30-day streak', 'streak', 30, 3],
        ['right500', '🔭', 'Oracle', '500 headlines right', 'right', 500, 3],
        ['sweep25', '👑', 'Immaculate', '25 clean sweeps', 'sweeps', 25, 3],
        ['streak60', '🏆', 'Unbreakable', '60-day streak', 'streak', 60, 3],
        ['rounds100', '💯', 'Centurion', 'Play 100 rounds', 'rounds', 100, 3],
    ].map(function (row) {
        return { id: row[0], icon: row[1], name: row[2], desc: row[3], stat: row[4], goal: row[5], tier: row[6] };
    });

    var TITLES = [
        'Intern', 'Stringer', 'Cub reporter', 'Reporter', 'Beat reporter', 'Correspondent', 'Columnist',
        'Desk editor', 'Night editor', 'Managing editor', 'Editor-in-chief', 'Press baron', 'Legend of the press',
    ];

    function read(key) {
        try {
            var value = JSON.parse(localStorage.getItem(key) || 'null');
            return value && typeof value === 'object' ? value : null;
        } catch (err) {
            return null;
        }
    }

    function write(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (err) {}
    }

    function career() {
        var data = desk ? desk.career() : read('hg-career');
        if (!data || typeof data !== 'object') data = {};
        if (!data.days || typeof data.days !== 'object') data.days = {};
        return data;
    }

    function shift(iso, delta) {
        var when = new Date(iso + 'T12:00:00');
        when.setDate(when.getDate() + delta);
        return when.getFullYear() + '-'
            + String(when.getMonth() + 1).padStart(2, '0') + '-'
            + String(when.getDate()).padStart(2, '0');
    }

    function streakNow() {
        return desk && desk.streak ? Number(desk.streak()) || 0 : 0;
    }

    function statsOf(data) {
        var days = data.days;
        var keys = Object.keys(days).filter(function (key) { return ISO.test(key); }).sort();
        var s = {
            rounds: keys.length, right: 0, sweeps: 0, close: 0, quick: 0, b2b: 0,
            weekend: 0, rebound: 0, returned: 0, hotRun: 0,
            streak: Math.max(Number(data.max) || 0, streakNow()),
        };
        var prev = null;
        var hot = 0;
        keys.forEach(function (key) {
            var row = days[key] || {};
            var score = Number(row.score) || 0;
            var total = Number(row.total) || 0;
            var swept = total > 0 && score === total;
            s.right += score;
            if (swept) s.sweeps += 1;
            if (total > 1 && score === total - 1) s.close += 1;
            if (Number(row.ms) > 0 && Number(row.ms) < 80000 && total >= 5) s.quick += 1;
            if (swept && prev && prev.swept && prev.key === shift(key, -1)) s.b2b += 1;
            if (new Date(key + 'T12:00:00').getDay() === 0 && days[shift(key, -1)]) s.weekend += 1;
            if (prev && score >= prev.score + 3) s.rebound += 1;
            if (prev && prev.key < shift(key, -3)) s.returned += 1;
            hot = total > 0 && score / total >= 0.7 ? hot + 1 : 0;
            s.hotRun = Math.max(s.hotRun, hot);
            prev = { key: key, score: score, swept: swept };
        });
        s.meta = 0;
        keys.forEach(function (key) { s.meta += dayInfo(key, days).extra; });
        s.bonus = 0;
        Object.keys(meta.bonus).forEach(function (key) { s.bonus += Number(meta.bonus[key]) || 0; });
        s.spin = 0;
        var spun = spinXp();
        Object.keys(spun).forEach(function (key) { s.spin += Number(spun[key]) || 0; });
        s.xp = s.rounds * 10 + s.right * 3 + s.sweeps * 20 + s.streak * 5 + s.meta + s.bonus + s.spin;
        return s;
    }

    // ---- Meta layer: daily quests, quest chest, edition bonus, streak-day XP. ----
    // All of it is worked out from this browser's own history. Quests are picked
    // from the round day, so everyone sees the same three on the same day.
    var QUEST_XP = [10, 20, 30];
    var CHEST_XP = 40;

    function hash(text) {
        var h = 2166136261;
        for (var i = 0; i < text.length; i += 1) {
            h ^= text.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return h >>> 0;
    }

    function longestRun(marks) {
        var best = 0;
        var run = 0;
        String(marks || '').split('').forEach(function (mark) {
            run = mark === 'r' ? run + 1 : 0;
            best = Math.max(best, run);
        });
        return best;
    }

    function round5(n) { return Math.max(15, Math.round(n / 5) * 5); }

    function bestOf(row) { return Math.max(Number(row.score) || 0, Number(row.best) || 0); }

    function questsFor(key, total, prev) {
        total = Number(total) || 10;
        var h = hash('quests:' + key);
        var half = Math.max(1, Math.ceil(total / 2));
        var high = Math.max(2, Math.min(total, Math.ceil(total * 0.8)));
        var long = Math.max(2, Math.min(5, total - 1));
        var three = Math.min(3, total);
        var pace = round5(total * 10);
        var fast = round5(total * 7);
        var prevScore = prev && Number(prev.total) > 0 ? Number(prev.score) || 0 : -1;
        var easy = [
            ['play', '🗞️', 'Finish today’s round', function () { return true; }],
            ['open', '🎬', 'Get the first card right', function (row) { return String(row.marks || '').charAt(0) === 'r'; }],
            ['half', '✌️', 'Get ' + half + '+ right', function (row) { return bestOf(row) >= half; }],
        ];
        var mid = [
            ['run3', '🔗', 'Get ' + three + ' in a row', function (row) { return longestRun(row.marks) >= three; }],
            ['pace', '⏱️', 'Finish in under ' + pace + 's', function (row) { return Number(row.ms) > 0 && Number(row.ms) < pace * 1000; }],
            ['end', '🏁', 'Get the last 2 right', function (row) { return /rr$/.test(String(row.marks || '')); }],
            prevScore >= 0 && prevScore < total
                ? ['beat', '📈', 'Beat yesterday’s ' + prevScore, function (row) { return bestOf(row) > prevScore; }]
                : ['end', '🏁', 'Get the last 2 right', function (row) { return /rr$/.test(String(row.marks || '')); }],
        ];
        var hard = [
            ['high', '🎯', 'Get ' + high + '+ right', function (row) { return bestOf(row) >= high; }],
            ['run5', '⛓️', 'Get ' + long + ' in a row', function (row) { return longestRun(row.marks) >= long; }],
            ['fast', '⚡', 'Finish in under ' + fast + 's', function (row) { return Number(row.ms) > 0 && Number(row.ms) < fast * 1000; }],
        ];
        return [easy[h % 3], mid[(h >>> 5) % 4], hard[(h >>> 11) % 3]].map(function (q, tier) {
            return { id: q[0], icon: q[1], text: q[2], test: q[3], xp: QUEST_XP[tier], tier: tier };
        });
    }

    function todayIso() {
        var now = new Date();
        return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    }

    var meta = (function () {
        var q = read('hg-quests') || {};
        ['done', 'seen', 'chest'].forEach(function (k) { if (!q[k] || typeof q[k] !== 'object') q[k] = {}; });
        if (!ISO.test(q.since || '')) {
            q.since = desk && ISO.test(desk.day || '') ? desk.day : todayIso();
            write('hg-quests', q);
        }
        var bonus = read('hg-bonus') || {};
        var player = '';
        try {
            player = localStorage.getItem('hg-player') || '';
            if (!/^[a-z0-9]{8,32}$/.test(player)) {
                player = (Math.random().toString(36).slice(2) + Date.now().toString(36)).slice(0, 16);
                localStorage.setItem('hg-player', player);
            }
        } catch (err) { player = 'guest'; }
        return { quests: q, bonus: bonus, player: player };
    })();

    function saveQuests() {
        var q = meta.quests;
        ['done', 'seen', 'chest'].forEach(function (k) {
            var keys = Object.keys(q[k]).sort();
            keys.slice(0, Math.max(0, keys.length - 120)).forEach(function (key) { delete q[k][key]; });
        });
        write('hg-quests', q);
    }

    // XP won on the Vault's daily spin (public/vault.js), keyed by day.
    function spinXp() {
        try {
            var v = window.HGVault && HGVault.spinXp ? HGVault.spinXp() : (read('hg-vault') || {}).spinXp;
            return v && typeof v === 'object' ? v : {};
        } catch (err) { return {}; }
    }

    // What one played day is worth, line by line.
    function dayInfo(key, days) {
        var row = days[key] || {};
        var score = Number(row.score) || 0;
        var total = Number(row.total) || 0;
        var swept = total > 0 && score === total;
        var prev = days[shift(key, -1)] || null;
        var run = 1;
        var back = shift(key, -1);
        while (days[back] && run < 60) {
            run += 1;
            back = shift(back, -1);
        }
        var fresh = key >= meta.quests.since;
        var quests = fresh ? questsFor(key, total || null, prev) : [];
        var stored = meta.quests.done[key] || {};
        var questXp = 0;
        var done = 0;
        quests.forEach(function (q) {
            q.done = !!stored[q.id] || (total > 0 && !!q.test(row));
            if (q.done) {
                done += 1;
                questXp += q.xp;
            }
        });
        var streakXp = fresh && run >= 2 ? Math.min(run, 10) * 2 : 0;
        var chestXp = fresh && meta.quests.chest[key] ? CHEST_XP : 0;
        var bonusXp = Number(meta.bonus[key]) || 0;
        var spinBonus = Number(spinXp()[key]) || 0;
        var lines = [['Round filed', 10]];
        if (score) lines.push([score + ' right × 3', score * 3]);
        if (swept) lines.push(['Clean sweep', 20]);
        if (streakXp) lines.push(['Streak day ' + run, streakXp]);
        if (questXp) lines.push(['Quests ' + done + '/' + quests.length, questXp]);
        if (chestXp) lines.push(['Quest chest', chestXp]);
        if (bonusXp) lines.push(['Edition bonus', bonusXp]);
        if (spinBonus) lines.push(['Daily spin', spinBonus]);
        var xp = 0;
        lines.forEach(function (line) { xp += line[1]; });
        return {
            key: key, row: row, score: score, total: total, swept: swept, run: run,
            quests: quests, done: done, allDone: quests.length > 0 && done === quests.length,
            lines: lines, xp: xp, extra: streakXp + questXp + chestXp,
        };
    }

    // Edition bonus: one envelope a day, the amount fixed by day and player so a reload never rerolls it.
    function bonusAmount(key) {
        var roll = hash(meta.player + ':' + key) % 100;
        if (roll < 30) return 15;
        if (roll < 55) return 20;
        if (roll < 72) return 25;
        if (roll < 84) return 35;
        if (roll < 92) return 50;
        if (roll < 98) return 75;
        return 120;
    }

    // Cosmetic skins: CSS variables on body[data-skin], see app/skins.css.
    var SKINS = [
        { id: 'classic', name: 'Classic', rule: 'Always yours', ok: function () { return true; } },
        { id: 'night', name: 'Night desk', rule: 'Reach level 3', ok: function (v) { return v.level.level >= 3; } },
        { id: 'broadsheet', name: 'Broadsheet', rule: 'Earn 6 badges', ok: function (v) { return v.got >= 6; } },
        { id: 'neon', name: 'Neon tabloid', rule: 'Hit a 7-day streak', ok: function (v) { return v.stats.streak >= 7; } },
        { id: 'gold', name: 'Gold edition', rule: 'Reach level 8', ok: function (v) { return v.level.level >= 8; } },
    ].concat((window.HGVault ? HGVault.items : []).map(function (item) {
        // Case skins (public/vault.js): owned once a Press Case drops them.
        return { id: item.id, name: item.name, rule: 'Press Case · ' + item.rarity, color: item.color, ok: function () { return HGVault.owns(item.id); } };
    }));

    function need(level) { return 25 * level * (level - 1); }

    function titleOf(level) { return TITLES[Math.min(level, TITLES.length) - 1]; }

    function levelOf(xp) {
        var level = 1;
        while (xp >= need(level + 1)) level += 1;
        var floor = need(level);
        var next = need(level + 1);
        return {
            level: level,
            title: titleOf(level),
            nextTitle: titleOf(level + 1),
            floor: floor,
            next: next,
            togo: next - xp,
            pct: Math.max(0, Math.min(1, (xp - floor) / (next - floor))),
        };
    }

    function evaluate() {
        var stats = statsOf(career());
        var list = BADGES.map(function (badge) {
            var value = Number(stats[badge.stat]) || 0;
            return {
                badge: badge,
                value: value,
                got: value >= badge.goal,
                pct: Math.max(0, Math.min(1, value / badge.goal)),
            };
        });
        var view = { stats: stats, level: levelOf(stats.xp), list: list };
        view.got = list.filter(function (item) { return item.got; }).length;
        view.skins = SKINS.map(function (skin) { return { skin: skin, open: !!skin.ok(view) }; });
        return view;
    }

    function heatOf(streak) {
        if (streak >= 30) return 5;
        if (streak >= 14) return 4;
        if (streak >= 7) return 3;
        if (streak >= 3) return 2;
        return streak > 0 ? 1 : 0;
    }

    function introMs() {
        var raw = getComputedStyle(document.documentElement).getPropertyValue('--intro').trim();
        var value = parseFloat(raw) || 0;
        return raw.indexOf('ms') > 0 ? value : value * 1000;
    }

    function el(tag, cls, text) {
        var node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text != null) node.textContent = text;
        return node;
    }

    function ease(t) { return 1 - Math.pow(1 - t, 3); }

    function tween(ms, step, done) {
        if (reduce) {
            step(1);
            if (done) done();
            return;
        }
        var start = 0;
        function frame(now) {
            if (!start) start = now;
            var t = Math.min(1, (now - start) / ms);
            step(ease(t));
            if (t < 1) requestAnimationFrame(frame);
            else if (done) done();
        }
        requestAnimationFrame(frame);
    }

    function restart(node, cls) {
        if (!node) return;
        node.classList.remove(cls);
        void node.offsetWidth;
        node.classList.add(cls);
    }

    // A polite live region so unlocks are announced even when toasts are hidden.
    var live = null;
    function say(text) {
        if (!live) {
            live = el('p', 'hx-sr');
            live.setAttribute('aria-live', 'polite');
            body.appendChild(live);
        }
        live.textContent = '';
        window.setTimeout(function () { live.textContent = text; }, 60);
    }

    var GOLD = ['#f2b632', '#ffd66b', '#fff1c2', '#e0901f', '#ffffff'];

    function showToast(icon, title, sub, kind) {
        if (!window.HGFX || !HGFX.toast) return;
        HGFX.toast(icon, title, sub, kind);
        var node = document.querySelector('.fx-toasts .fx-toast');
        if (node && HGFX.burst) {
            window.setTimeout(function () {
                HGFX.burst(node.querySelector('.fx-toast-icon') || node, {
                    count: kind === 'level' ? 60 : 36, colors: GOLD, speed: 7, life: 60, shape: 'spark', gravity: 0.05,
                });
            }, 180);
        }
        try { if (window.HGSound && HGSound.best) HGSound.best(); } catch (err) {}
    }

    // ---- Unlock announcements: once per badge, remembered in hg-badges. ----
    var state = read('hg-badges');
    if (!state) state = {};
    if (!state.got || typeof state.got !== 'object') state.got = {};
    if (!state.fresh || typeof state.fresh !== 'object') state.fresh = {};
    state.level = Number(state.level) || 0;
    if (!state.skins || typeof state.skins !== 'object') state.skins = { classic: 1 };

    // On results the desk report shows badges and level-ups itself, so toasts stay quiet there.
    function announce(view, quiet) {
        if (!(isHome || isResults)) return [];
        var skinsNew = view.skins.filter(function (item) { return item.open && !state.skins[item.skin.id]; });
        // Case skins get their own reveal in the Vault; just mark them seen.
        skinsNew = skinsNew.filter(function (item) {
            if (!item.skin.color) return true;
            state.skins[item.skin.id] = 1;
            return false;
        });
        skinsNew.forEach(function (item) { state.skins[item.skin.id] = 1; });
        var fresh = view.list.filter(function (item) { return item.got && !state.got[item.badge.id]; });
        var levelUp = state.level > 0 && view.level.level > state.level;
        fresh.forEach(function (item) {
            state.got[item.badge.id] = Date.now();
            state.fresh[item.badge.id] = 1;
        });
        // A badge that no longer holds (history trimmed) simply stays earned.
        state.level = Math.max(state.level, view.level.level);
        write('hg-badges', state);
        var queue = [];
        fresh.slice(0, 3).forEach(function (item) {
            queue.push([item.badge.icon, item.badge.name, 'Badge unlocked', 'badge']);
        });
        if (fresh.length > 3) {
            queue.push(['🏅', '+' + (fresh.length - 3) + ' more badges', 'Open Stats to see them', 'badge']);
        }
        if (levelUp) {
            queue.push(['⭐', 'Level ' + view.level.level + ' · ' + view.level.title, 'Level up', 'level']);
        }
        skinsNew.forEach(function (item) {
            queue.push(['🎨', item.skin.name, 'Skin unlocked · pick it in Stats', 'badge']);
        });
        if (!queue.length) return fresh;
        var names = fresh.map(function (item) { return item.badge.name; });
        var spoken = [];
        if (names.length) spoken.push((names.length === 1 ? 'Badge unlocked: ' : 'Badges unlocked: ') + names.join(', ') + '.');
        if (levelUp) spoken.push('Level up: level ' + view.level.level + ', ' + view.level.title + '.');
        skinsNew.forEach(function (item) { spoken.push('Skin unlocked: ' + item.skin.name + '.'); });
        var start = introMs() + (isResults ? 2600 : 1500);
        if (quiet) {
            // Skins have no spot in the report, so they still get a toast, after it lands.
            queue = queue.filter(function (args) { return args[2].indexOf('Skin') === 0; });
            start += 4200;
        }
        window.setTimeout(function () { say(spoken.join(' ')); }, start);
        queue.forEach(function (args, index) {
            window.setTimeout(function () { showToast(args[0], args[1], args[2], args[3]); }, start + index * 2600);
        });
        return fresh;
    }

    // ---- Home: progress strip (streak flame, level bar, badge count). ----
    function freshCount() {
        return Object.keys(state.fresh).length;
    }

    function paintStrip(view) {
        var hero = document.querySelector('.home-main .hero');
        if (!hero || !view.stats.rounds) return null;
        var streak = streakNow();
        var cold = !!(desk && desk.atRisk && desk.atRisk());
        var got = view.list.filter(function (item) { return item.got; }).length;
        var button = el('button', 'hx-desk');
        button.type = 'button';
        button.setAttribute('aria-haspopup', 'dialog');
        button.setAttribute('aria-label', 'Your desk: level ' + view.level.level + ', ' + view.level.title
            + (streak ? ', ' + streak + '-day streak' : '') + ', ' + got + ' of ' + BADGES.length + ' badges');

        var flame = el('span', 'hx-flame is-heat-' + heatOf(streak) + (cold ? ' is-cold' : '') + (streak ? '' : ' is-out'));
        flame.setAttribute('aria-hidden', 'true');
        flame.appendChild(el('span', 'hx-flame-icon', '🔥'));
        flame.appendChild(el('strong', '', String(streak)));
        flame.appendChild(el('small', '', cold ? 'at risk' : 'day streak'));

        var lvl = el('span', 'hx-lvl');
        lvl.setAttribute('aria-hidden', 'true');
        var top = el('span', 'hx-lvl-top');
        var num = el('span', 'hx-lvl-num', 'Lv ' + view.level.level);
        var title = el('span', 'hx-lvl-title', view.level.title);
        var gain = el('span', 'hx-xp-gain');
        top.appendChild(num);
        top.appendChild(title);
        top.appendChild(gain);
        var bar = el('span', 'hx-bar');
        var fill = el('span', 'hx-bar-fill');
        bar.appendChild(fill);
        var next = el('span', 'hx-lvl-next', view.level.togo + ' XP to ' + view.level.nextTitle);
        lvl.appendChild(top);
        lvl.appendChild(bar);
        lvl.appendChild(next);

        var medals = el('span', 'hx-medals');
        medals.setAttribute('aria-hidden', 'true');
        medals.appendChild(el('span', 'hx-medals-icon', '🏅'));
        var count = el('span', 'hx-medals-count');
        count.appendChild(el('strong', '', String(got)));
        count.appendChild(el('small', '', '/' + BADGES.length));
        medals.appendChild(count);
        var pill = el('em', 'hx-new');
        medals.appendChild(pill);

        button.appendChild(flame);
        button.appendChild(lvl);
        button.appendChild(medals);
        hero.insertAdjacentElement('afterend', button);
        button.addEventListener('click', function () {
            if (desk && desk.open) desk.open(button);
        });

        function paintFresh() {
            var n = freshCount();
            pill.hidden = !n;
            pill.textContent = n ? n + ' new' : '';
        }
        paintFresh();

        // Fill the bar: from where it was last time on this browser, or from empty.
        var seen = read('hg-xp-home');
        var from = seen && Number(seen.xp) >= 0 && Number(seen.xp) <= view.stats.xp ? Number(seen.xp) : null;
        var to = view.stats.xp;
        var gained = from == null ? 0 : to - from;
        if (from == null || gained <= 0) from = levelOf(to).floor;
        write('hg-xp-home', { xp: to });
        var shown = levelOf(from);
        fill.style.transform = 'scaleX(' + shown.pct + ')';
        function setLevel(info) {
            num.textContent = 'Lv ' + info.level;
            title.textContent = info.title;
            next.textContent = info.togo + ' XP to ' + info.nextTitle;
        }
        setLevel(shown);
        if (gained > 0) gain.textContent = '+' + gained + ' XP';
        function run(from, to, gained) {
            if (gained > 0) {
                gain.textContent = '+' + gained + ' XP';
                restart(gain, 'is-on');
            }
            tween(gained > 0 ? Math.min(2200, 900 + gained * 6) : 900, function (t) {
                var xp = from + (to - from) * t;
                var info = levelOf(Math.floor(xp));
                if (info.level !== shown.level) {
                    shown = info;
                    setLevel(info);
                    restart(button, 'is-levelup');
                    if (window.HGFX && HGFX.burst && !reduce) {
                        HGFX.burst(num, { count: 40, colors: GOLD, speed: 7, life: 55, shape: 'spark', gravity: 0.04 });
                    }
                }
                fill.style.transform = 'scaleX(' + info.pct + ')';
            }, function () { setLevel(levelOf(to)); });
        }
        window.setTimeout(function () { run(from, to, gained); }, introMs() + 450);

        function bump() {
            var now = evaluate();
            var was = to;
            to = now.stats.xp;
            write('hg-xp-home', { xp: to });
            if (to > was) run(was, to, to - was);
            announce(now);
        }

        return { paintFresh: paintFresh, bump: bump, node: button };
    }

    // ---- Footer streak line: a flame that grows with the run. ----
    function paintFlames() {
        var heat = heatOf(streakNow());
        document.querySelectorAll('.streak').forEach(function (node) {
            node.setAttribute('data-heat', String(heat));
        });
    }

    // ---- Countdown: flip-clock to the next round, and the at-risk nudge. ----
    var nextAt = 0;
    var nextNode = document.querySelector('.next-round[data-at]');
    if (nextNode) nextAt = Date.parse(nextNode.getAttribute('data-at')) || 0;

    function parts(diff) {
        var total = Math.max(0, Math.floor(diff / 1000));
        return [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60];
    }

    function pad(n) { return String(Math.min(99, n)).padStart(2, '0'); }

    function buildClock() {
        if (!isHome || !nextAt || !document.getElementById('today-play')) return null;
        var actions = document.querySelector('.hero .hero-actions');
        if (!actions) return null;
        var wrap = el('div', 'hx-next');
        wrap.setAttribute('aria-hidden', 'true');
        var label = el('p', 'hx-next-label', 'Next edition in');
        var clock = el('div', 'hx-clock');
        var digits = [];
        ['hrs', 'min', 'sec'].forEach(function (unit, index) {
            if (index) clock.appendChild(el('span', 'hx-sep', ':'));
            var group = el('span', 'hx-unit');
            var pair = el('span', 'hx-pair');
            for (var i = 0; i < 2; i += 1) {
                var cell = el('span', 'hx-d');
                var face = el('b', '', '0');
                cell.appendChild(face);
                pair.appendChild(cell);
                digits.push({ cell: cell, face: face, value: '' });
            }
            group.appendChild(pair);
            group.appendChild(el('small', '', unit));
            clock.appendChild(group);
        });
        var day = el('div', 'hx-day');
        var dayFill = el('span');
        day.appendChild(dayFill);
        wrap.appendChild(label);
        wrap.appendChild(clock);
        wrap.appendChild(day);
        actions.insertAdjacentElement('afterend', wrap);
        var done = false;
        return function () {
            var diff = nextAt - Date.now();
            if (diff <= 0) {
                if (done) return;
                done = true;
                label.textContent = 'A new edition is out';
                wrap.classList.add('is-ready');
                wrap.removeAttribute('aria-hidden');
                var go = el('a', 'hx-next-go', 'Open it');
                go.href = '/';
                wrap.appendChild(go);
                diff = 0;
            }
            var text = parts(diff).map(pad).join('');
            digits.forEach(function (digit, index) {
                var value = text.charAt(index);
                if (value === digit.value) return;
                var first = digit.value === '';
                digit.value = value;
                digit.face.textContent = value;
                if (!first && !reduce) restart(digit.cell, 'is-flip');
            });
            dayFill.style.transform = 'scaleX(' + Math.max(0, Math.min(1, 1 - diff / 86400000)).toFixed(4) + ')';
        };
    }

    function buildRisk() {
        if (!isHome || !nextAt || !desk || !desk.atRisk || !desk.atRisk()) return null;
        var play = document.querySelector('.hero .play-btn');
        if (!play) return null;
        var streak = streakNow();
        var note = el('p', 'hx-risk is-heat-' + heatOf(streak));
        var icon = el('span', 'hx-risk-flame', '🔥');
        icon.setAttribute('aria-hidden', 'true');
        var text = el('span', 'hx-risk-text');
        text.appendChild(el('strong', '', streak + '-day streak'));
        text.appendChild(document.createTextNode(' on the line · ends in '));
        var time = el('time', '');
        text.appendChild(time);
        note.appendChild(icon);
        note.appendChild(text);
        play.insertAdjacentElement('beforebegin', note);
        return function () {
            var p = parts(nextAt - Date.now());
            time.textContent = p[0] > 0 ? p[0] + 'h ' + pad(p[1]) + 'm' : p[1] + 'm ' + pad(p[2]) + 's';
        };
    }

    // ---- Archive: stagger the cards and their tiles in. ----
    function paintArchive() {
        document.querySelectorAll('.archive-list li').forEach(function (item, index) {
            item.style.setProperty('--i', String(Math.min(index, 12)));
            var cells = item.querySelectorAll('.mini span');
            cells.forEach(function (cell, at) { cell.style.setProperty('--t', String(at)); });
            if (cells.length && !item.querySelector('.mini .is-wrong')) item.classList.add('is-sweep');
        });
    }

    // ---- Stats sheet: level, badge grid, count-ups. ----
    function paintSheet(strip) {
        var view = evaluate();
        var played = view.stats.rounds;
        var levelBox = document.getElementById('desk-level');
        if (levelBox) {
            levelBox.hidden = !played;
            var lv = view.level;
            var set = function (id, text) {
                var node = document.getElementById(id);
                if (node) node.textContent = text;
            };
            set('desk-level-num', String(lv.level));
            set('desk-level-label', String(lv.level));
            set('desk-xp', String(view.stats.xp));
            set('desk-level-title', lv.title);
            set('desk-level-next', lv.togo + ' XP to Level ' + (lv.level + 1) + ' · ' + lv.nextTitle);
            var bar = document.getElementById('desk-level-bar');
            if (bar) {
                bar.style.transform = 'scaleX(0)';
                window.setTimeout(function () {
                    tween(900, function (t) { bar.style.transform = 'scaleX(' + (lv.pct * t) + ')'; });
                }, 220);
            }
            levelBox.style.setProperty('--tier', String(Math.min(3, Math.ceil(lv.level / 4))));
        }
        var section = document.getElementById('desk-badges');
        var grid = document.getElementById('desk-badge-grid');
        if (section && grid) {
            section.hidden = false;
            grid.textContent = '';
            var got = 0;
            view.list.forEach(function (item, index) {
                var badge = item.badge;
                if (item.got) got += 1;
                var li = el('li', 'hx-badge is-tier-' + badge.tier + (item.got ? ' is-got' : ' is-locked'));
                if (item.got && state.fresh[badge.id]) li.classList.add('is-new');
                li.style.setProperty('--i', String(index));
                var disc = el('span', 'hx-badge-disc');
                disc.setAttribute('aria-hidden', 'true');
                disc.appendChild(el('span', 'hx-badge-icon', badge.icon));
                li.appendChild(disc);
                li.appendChild(el('strong', 'hx-badge-name', badge.name));
                li.appendChild(el('span', 'hx-badge-desc', badge.desc));
                if (!item.got && badge.goal > 1 && item.value > 0) {
                    var track = el('span', 'hx-badge-track');
                    track.setAttribute('aria-hidden', 'true');
                    var bar = el('span');
                    bar.style.transform = 'scaleX(' + item.pct + ')';
                    track.appendChild(bar);
                    li.appendChild(track);
                    li.appendChild(el('span', 'hx-sr', ', ' + Math.min(item.value, badge.goal) + ' of ' + badge.goal));
                }
                li.appendChild(el('span', 'hx-sr', item.got ? ', earned' : ', locked'));
                grid.appendChild(li);
            });
            var countNode = document.getElementById('desk-badges-count');
            if (countNode) countNode.textContent = got + ' / ' + BADGES.length;
            var nextNode = document.getElementById('desk-badges-next');
            if (nextNode) {
                var best = null;
                view.list.forEach(function (item) {
                    if (item.got || item.badge.goal <= 1 || item.value <= 0) return;
                    if (!best || item.pct > best.pct) best = item;
                });
                if (!best) {
                    view.list.forEach(function (item) { if (!best && !item.got) best = item; });
                }
                nextNode.hidden = !best;
                if (best) {
                    nextNode.textContent = '';
                    nextNode.appendChild(el('span', 'hx-next-kicker', 'Next up'));
                    nextNode.appendChild(document.createTextNode(' ' + best.badge.icon + ' ' + best.badge.name + ' — '
                        + (best.badge.goal > 1 && best.value > 0 ? Math.min(best.value, best.badge.goal) + ' of ' + best.badge.goal
                            : best.badge.desc.charAt(0).toLowerCase() + best.badge.desc.slice(1))));
                }
            }
        }
        paintWeek();
        paintSkins(view);
        // Seen in the sheet: they stop being "new".
        if (freshCount()) {
            window.setTimeout(function () {
                state.fresh = {};
                write('hg-badges', state);
                if (strip) strip.paintFresh();
            }, 1600);
        }
        if (!reduce) {
            document.querySelectorAll('#stats-sheet .stat-row strong').forEach(function (node) {
                var target = parseInt(node.textContent, 10) || 0;
                if (!target) return;
                node.textContent = '0';
                window.setTimeout(function () {
                    tween(Math.min(1100, 500 + target * 20), function (t) {
                        node.textContent = String(Math.round(target * t));
                    }, function () { restart(node, 'is-landed'); });
                }, 140);
            });
        }
    }

    // ---- Quests: keep finished ones ticked even if a replay scores lower. ----
    function syncQuests(key) {
        if (!ISO.test(key || '')) return null;
        var days = career().days;
        if (!days[key]) return null;
        var info = dayInfo(key, days);
        var store = meta.quests.done[key] || {};
        var changed = false;
        info.quests.forEach(function (q) {
            if (q.done && !store[q.id]) {
                store[q.id] = 1;
                changed = true;
            }
        });
        if (changed) {
            meta.quests.done[key] = store;
            saveQuests();
        }
        return info;
    }

    function spark(node, count) {
        if (reduce || !node || !window.HGFX || !HGFX.burst) return;
        HGFX.burst(node, { count: count || 18, colors: GOLD, speed: 5, life: 40, shape: 'spark', gravity: 0.03 });
    }

    // A list of quests. Ticks that are new since last seen get a staggered check-off.
    function questList(key, quests, animate) {
        var seen = meta.quests.seen[key] || {};
        var list = el('ol', 'px-qlist');
        var fresh = [];
        quests.forEach(function (q, index) {
            var li = el('li', 'px-q is-tier-' + q.tier + (q.done ? ' is-done' : ''));
            var box = el('span', 'px-q-box');
            box.setAttribute('aria-hidden', 'true');
            box.appendChild(el('span', 'px-q-icon', q.icon));
            var tick = el('span', 'px-q-tick');
            tick.innerHTML = '<svg viewBox="0 0 24 24" focusable="false"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
            box.appendChild(tick);
            li.appendChild(box);
            li.appendChild(el('span', 'px-q-text', q.text));
            li.appendChild(el('span', 'px-q-xp', '+' + q.xp + ' XP'));
            li.appendChild(el('span', 'hx-sr', q.done ? ', done' : ', to do'));
            if (q.done && !seen[q.id] && animate && !reduce) {
                li.classList.add('is-pending');
                fresh.push(li);
            }
            if (q.done) seen[q.id] = 1;
            li.style.setProperty('--i', String(index));
            list.appendChild(li);
        });
        meta.quests.seen[key] = seen;
        saveQuests();
        return {
            node: list,
            play: function (delay, step, after) {
                fresh.forEach(function (li, index) {
                    window.setTimeout(function () {
                        li.classList.remove('is-pending');
                        restart(li, 'is-checking');
                        spark(li.querySelector('.px-q-box'), 16);
                        try { if (window.HGSound && HGSound.tick) HGSound.tick(); } catch (err) {}
                    }, delay + index * (step || 420));
                });
                if (after) window.setTimeout(after, delay + fresh.length * (step || 420) + 200);
                return fresh.length;
            },
        };
    }

    // Tap-to-open rewards: the quest chest and the daily edition envelope.
    function gift(kind, key, onOpen) {
        var chest = kind === 'chest';
        var opened = chest ? !!meta.quests.chest[key] : Number(meta.bonus[key]) > 0;
        var amount = chest ? CHEST_XP : bonusAmount(key);
        var wrap = el(opened ? 'div' : 'button', 'px-gift is-' + kind + (opened ? ' is-opened' : ''));
        var icon = el('span', 'px-gift-icon', chest ? '🎁' : '✉️');
        icon.setAttribute('aria-hidden', 'true');
        var copy = el('span', 'px-gift-copy');
        var name = el('strong', '', chest ? 'Quest chest' : 'Edition bonus');
        var sub = el('small', '', opened ? 'Opened today' : chest ? 'All three done · tap to open' : 'One a day · tap to open');
        copy.appendChild(name);
        copy.appendChild(sub);
        var prize = el('span', 'px-gift-prize', opened ? '+' + amount + ' XP' : '?');
        if (!opened) prize.setAttribute('aria-hidden', 'true');
        wrap.appendChild(icon);
        wrap.appendChild(copy);
        wrap.appendChild(prize);
        if (opened) return wrap;
        wrap.type = 'button';
        wrap.setAttribute('aria-label', (chest ? 'Open the quest chest' : 'Open today’s edition bonus') + ' for bonus XP');
        wrap.addEventListener('click', function () {
            if (wrap.classList.contains('is-opening') || wrap.classList.contains('is-opened')) return;
            // Bank it first, so leaving mid-animation never loses it.
            if (chest) {
                meta.quests.chest[key] = 1;
                saveQuests();
            } else {
                meta.bonus[key] = amount;
                var keys = Object.keys(meta.bonus).sort();
                keys.slice(0, Math.max(0, keys.length - 400)).forEach(function (k) { delete meta.bonus[k]; });
                write('hg-bonus', meta.bonus);
            }
            wrap.classList.add('is-opening');
            wrap.setAttribute('aria-disabled', 'true');
            var big = amount >= 50;
            window.setTimeout(function () {
                wrap.classList.remove('is-opening');
                wrap.classList.add('is-opened', 'is-reveal');
                if (big) wrap.classList.add('is-big');
                sub.textContent = big && !chest ? 'Big one' : 'Opened today';
                prize.textContent = '';
                prize.removeAttribute('aria-hidden');
                tween(600, function (t) { prize.textContent = '+' + Math.round(amount * t) + ' XP'; });
                if (!reduce && window.HGFX && HGFX.burst) {
                    HGFX.burst(icon, { count: big ? 90 : 54, colors: GOLD, speed: big ? 10 : 8, life: 70 });
                    if (big && HGFX.rain) HGFX.rain(80, GOLD);
                }
                try { if (window.HGSound && HGSound.best) HGSound.best(); } catch (err) {}
                say((chest ? 'Quest chest' : 'Edition bonus') + ': plus ' + amount + ' XP.');
                if (onOpen) onOpen(amount, chest);
            }, reduce ? 0 : 620);
        });
        return wrap;
    }

    function gridTotal() {
        var play = document.getElementById('today-play');
        if (play) return Number(play.getAttribute('data-total')) || 0;
        var grid = document.querySelectorAll('.hero .mark-grid span').length;
        return grid || 0;
    }

    // ---- Home: today's quest board. ----
    function paintQuests(strip) {
        var key = desk && desk.day;
        var hero = document.querySelector('.home-main .hero');
        var total = gridTotal();
        if (!hero || !ISO.test(key || '') || !total) return;
        var days = career().days;
        var played = !!document.getElementById('today-play') && !!days[key];
        var quests;
        var info = null;
        if (played) {
            info = dayInfo(key, days);
            quests = info.quests;
        } else {
            quests = questsFor(key, total, days[shift(key, -1)] || null);
            var stored = meta.quests.done[key] || {};
            quests.forEach(function (q) { q.done = !!stored[q.id]; });
        }
        if (!quests.length) return;
        var done = quests.filter(function (q) { return q.done; }).length;
        var board = el('section', 'px-board' + (played ? ' is-played' : ''));
        board.setAttribute('aria-labelledby', 'px-board-title');
        var head = el('div', 'px-board-head');
        var h = el('h2', 'px-board-title', 'Today’s quests');
        h.id = 'px-board-title';
        var count = el('p', 'px-board-count', done + '/' + quests.length);
        count.setAttribute('aria-label', done + ' of ' + quests.length + ' done');
        head.appendChild(h);
        head.appendChild(count);
        board.appendChild(head);
        var meter = el('div', 'px-board-meter');
        meter.setAttribute('aria-hidden', 'true');
        quests.forEach(function (q) { meter.appendChild(el('span', q.done ? 'is-on' : '')); });
        var list = questList(key, quests, true);
        board.appendChild(list.node);
        var foot = el('div', 'px-board-foot');
        board.appendChild(foot);
        function paintFoot() {
            foot.textContent = '';
            if (played) {
                var all = quests.every(function (q) { return q.done; });
                if (all) foot.appendChild(gift('chest', key, function () { if (strip) strip.bump(); }));
                else foot.appendChild(el('p', 'px-board-hint', '🎁 Finish all three for a +' + CHEST_XP + ' XP chest · replays count'));
                foot.appendChild(gift('envelope', key, function () { if (strip) strip.bump(); }));
            } else {
                foot.appendChild(el('p', 'px-board-hint', '🎁 All three open a +' + CHEST_XP + ' XP chest · ✉️ a bonus envelope waits after you play'));
            }
        }
        paintFoot();
        var anchor = (strip && strip.node) || hero;
        anchor.insertAdjacentElement('afterend', board);
        list.play(introMs() + 1100, 380);
    }

    // ---- Results: the desk report, after the reveal ceremony. ----
    function recordsFor(key, days) {
        var row = days[key];
        if (!row) return [];
        var others = Object.keys(days).filter(function (k) { return ISO.test(k) && k !== key; });
        if (!others.length) return [];
        var best = 0;
        var fast = 0;
        var run = 0;
        others.forEach(function (k) {
            var r = days[k] || {};
            best = Math.max(best, Number(r.score) || 0);
            if (Number(r.ms) > 0 && Number(r.total) >= 3) fast = fast ? Math.min(fast, Number(r.ms)) : Number(r.ms);
            run = Math.max(run, longestRun(r.marks));
        });
        var out = [];
        var score = Number(row.score) || 0;
        if (score > best) out.push(['🏆', 'Best score', score + '/' + (Number(row.total) || 0)]);
        var mine = Number(row.ms) || 0;
        if (mine > 0 && fast > 0 && mine < fast && Number(row.total) >= 3) out.push(['⚡', 'Fastest round', Math.max(1, Math.round(mine / 1000)) + 's']);
        var myRun = longestRun(row.marks);
        if (myRun >= 3 && myRun > run) out.push(['🔗', 'Longest run', myRun + ' in a row']);
        return out;
    }

    function paintRecap(fresh) {
        var block = document.querySelector('.score-block[data-ceremony]');
        var key = desk && desk.day;
        if (!block || !ISO.test(key || '')) return;
        var days = career().days;
        if (!days[key]) return;
        var info = dayInfo(key, days);
        var today = !/[?&]day=/.test(location.search);
        var view = evaluate();
        var store = read('hg-recap') || {};
        if (!store.days || typeof store.days !== 'object') store.days = {};
        var stamp = String(info.score) + ':' + String(info.row.marks || '');
        var prior = store.days[key];
        var first = !prior || prior.stamp !== stamp;
        var badgeIds = fresh.map(function (item) { return item.badge.id; });
        if (prior && !first && prior.badges) badgeIds = prior.badges.concat(badgeIds.filter(function (id) { return prior.badges.indexOf(id) < 0; }));
        store.days[key] = { stamp: stamp, badges: badgeIds };
        var keys = Object.keys(store.days).sort();
        keys.slice(0, Math.max(0, keys.length - 60)).forEach(function (k) { delete store.days[k]; });
        write('hg-recap', store);
        var animate = first && !reduce;

        var card = el('section', 'px-recap' + (animate ? ' is-live' : ''));
        card.setAttribute('aria-labelledby', 'px-recap-title');
        var head = el('div', 'px-recap-head');
        var kick = el('h2', 'px-recap-title', 'Desk report');
        kick.id = 'px-recap-title';
        var totalNode = el('p', 'px-recap-total');
        var totalNum = el('b', '', '+' + info.xp);
        totalNode.appendChild(totalNum);
        totalNode.appendChild(el('span', '', ' XP'));
        head.appendChild(kick);
        head.appendChild(totalNode);
        card.appendChild(head);

        var lines = el('ul', 'px-lines');
        function addLine(label, xp, index) {
            var li = el('li', 'px-line');
            li.style.setProperty('--i', String(index));
            li.appendChild(el('span', '', label));
            li.appendChild(el('b', '', '+' + xp));
            lines.appendChild(li);
            return li;
        }
        info.lines.forEach(function (line, index) { addLine(line[0], line[1], index); });
        card.appendChild(lines);

        // Level bar: fills from before this round to now.
        var xpNow = view.stats.xp;
        var xpFrom = Math.max(0, xpNow - info.xp);
        var lvl = el('div', 'px-lvl');
        var lvTop = el('p', 'px-lvl-top');
        var lvNum = el('strong', '', '');
        var lvTitle = el('span', '', '');
        var lvUp = el('em', 'px-lvl-up', 'Level up!');
        lvUp.hidden = true;
        lvTop.appendChild(lvNum);
        lvTop.appendChild(lvTitle);
        lvTop.appendChild(lvUp);
        var bar = el('span', 'hx-bar');
        bar.setAttribute('aria-hidden', 'true');
        var fill = el('span', 'hx-bar-fill');
        bar.appendChild(fill);
        var lvNext = el('p', 'px-lvl-next', '');
        lvl.appendChild(lvTop);
        lvl.appendChild(bar);
        lvl.appendChild(lvNext);
        card.appendChild(lvl);
        var shown = null;
        function setLv(xp) {
            var info2 = levelOf(Math.floor(xp));
            if (!shown || shown.level !== info2.level) {
                lvNum.textContent = 'Lv ' + info2.level;
                lvTitle.textContent = info2.title;
                lvNext.textContent = info2.togo + ' XP to ' + info2.nextTitle;
            }
            if (shown && info2.level > shown.level) {
                lvUp.hidden = false;
                restart(lvl, 'is-levelup');
                spark(lvNum, 60);
                say('Level up: level ' + info2.level + ', ' + info2.title + '.');
            }
            shown = info2;
            fill.style.transform = 'scaleX(' + info2.pct + ')';
            if (info2.level === levelOf(xpNow).level) lvNext.textContent = levelOf(xpNow).togo + ' XP to ' + info2.nextTitle;
        }
        var shownXp = xpNow;
        function fillTo(from, to, ms) {
            tween(ms, function (t) {
                shownXp = from + (to - from) * t;
                setLv(shownXp);
            });
        }

        // Quests for today's round.
        var qlist = null;
        if (info.quests.length) {
            var qwrap = el('div', 'px-recap-quests');
            var qhead = el('p', 'px-sub');
            qhead.appendChild(el('span', '', today ? 'Today’s quests' : 'Quests for this round'));
            qhead.appendChild(el('b', '', info.done + '/' + info.quests.length));
            qwrap.appendChild(qhead);
            qlist = questList(key, info.quests, true);
            qwrap.appendChild(qlist.node);
            card.appendChild(qwrap);
        }

        // Personal records.
        var records = recordsFor(key, days);
        if (records.length) {
            var rec = el('div', 'px-records');
            records.forEach(function (r, index) {
                var chip = el('p', 'px-record');
                chip.style.setProperty('--i', String(index));
                var trophy = el('span', 'px-record-icon', r[0]);
                trophy.setAttribute('aria-hidden', 'true');
                chip.appendChild(trophy);
                var t = el('span', 'px-record-text');
                t.appendChild(el('small', '', first ? 'New personal best' : 'Personal best'));
                t.appendChild(el('strong', '', r[1] + ' · ' + r[2]));
                chip.appendChild(t);
                rec.appendChild(chip);
            });
            card.appendChild(rec);
        }

        // Badges earned with this round.
        var earned = badgeIds.map(function (id) {
            return BADGES.filter(function (b) { return b.id === id; })[0];
        }).filter(Boolean);
        if (earned.length) {
            var brow = el('div', 'px-recap-badges');
            brow.appendChild(el('p', 'px-sub', 'Badges earned'));
            var ul = el('ul', 'px-brow');
            earned.forEach(function (b, index) {
                var li = el('li', 'px-bchip is-tier-' + b.tier);
                li.style.setProperty('--i', String(index));
                var disc = el('span', 'px-bchip-disc', b.icon);
                disc.setAttribute('aria-hidden', 'true');
                li.appendChild(disc);
                li.appendChild(el('span', '', b.name));
                ul.appendChild(li);
            });
            brow.appendChild(ul);
            card.appendChild(brow);
        }

        // Rewards for today's round.
        if (today) {
            var gifts = el('div', 'px-gifts');
            var onOpen = function (amount, chest) {
                addLine(chest ? 'Quest chest' : 'Edition bonus', amount, 0).classList.add('is-added');
                var before = shownXp;
                var end = evaluate().stats.xp;
                xpNow = end;
                var sum = Number(totalNum.textContent.replace(/\D/g, '')) || 0;
                tween(600, function (t) { totalNum.textContent = '+' + Math.round(sum + amount * t); });
                restart(totalNode, 'is-bump');
                fillTo(before, end, 900);
                announce(evaluate(), true);
            };
            if (info.allDone) gifts.appendChild(gift('chest', key, onOpen));
            gifts.appendChild(gift('envelope', key, onOpen));
            card.appendChild(gifts);
        }

        var anchor = block;
        anchor.insertAdjacentElement('afterend', card);

        if (!animate) {
            setLv(xpNow);
            if (qlist) qlist.play(0, 0);
            return;
        }
        // Full sequence: lines tick in, total counts up, bar fills, quests check off.
        setLv(xpFrom);
        totalNum.textContent = '+0';
        var n = info.lines.length;
        tween(Math.min(1400, 500 + n * 160), function (t) { totalNum.textContent = '+' + Math.round(info.xp * t); });
        window.setTimeout(function () { fillTo(xpFrom, xpNow, Math.min(1800, 800 + info.xp * 4)); }, 260 + n * 90);
        if (qlist) qlist.play(700 + n * 120, 380);
        if (records.length) {
            window.setTimeout(function () {
                card.classList.add('is-records');
                var icons = card.querySelectorAll('.px-record-icon');
                Array.prototype.forEach.call(icons, function (node, index) {
                    window.setTimeout(function () { spark(node, 40); }, index * 220);
                });
                say(records.map(function (r) { return 'New personal best: ' + r[1] + ', ' + r[2] + '.'; }).join(' '));
            }, 1500 + n * 120);
        }
        if (earned.length) {
            window.setTimeout(function () {
                card.classList.add('is-badges');
                Array.prototype.forEach.call(card.querySelectorAll('.px-bchip-disc'), function (node, index) {
                    window.setTimeout(function () { spark(node, 24); }, index * 160);
                });
                say('Badges earned: ' + earned.map(function (b) { return b.name; }).join(', ') + '.');
            }, 2000 + n * 120);
        }
    }

    function whenCeremonyDone(fn) {
        var block = document.querySelector('.score-block[data-ceremony]');
        var root = document.documentElement;
        if (!block || reduce || !root.classList.contains('rx-run') || block.classList.contains('rx-done')) {
            window.setTimeout(fn, reduce ? 0 : introMs() + 500);
            return;
        }
        var fired = false;
        function go() {
            if (fired) return;
            fired = true;
            observer.disconnect();
            window.setTimeout(fn, 450);
        }
        var observer = new MutationObserver(function () { if (block.classList.contains('rx-done')) go(); });
        observer.observe(block, { attributes: true, attributeFilter: ['class'] });
        window.setTimeout(go, 9000);
    }

    // ---- Skins ----
    function applySkin(id) {
        if (!id || id === 'classic') body.removeAttribute('data-skin');
        else body.setAttribute('data-skin', id);
    }

    function currentSkin() {
        try { return localStorage.getItem('hg-skin') || 'classic'; } catch (err) { return 'classic'; }
    }

    function checkSkin(view) {
        var id = currentSkin();
        var item = view.skins.filter(function (s) { return s.skin.id === id; })[0];
        if (!item || !item.open) {
            applySkin('classic');
            if (id !== 'classic') { try { localStorage.removeItem('hg-skin'); } catch (err) {} }
        } else applySkin(id);
    }

    function paintSkins(view) {
        var box = document.getElementById('desk-skins');
        if (!box) return;
        box.hidden = false;
        box.textContent = '';
        var head = el('div', 'hx-badges-head');
        var h = el('h3', '', 'Skins');
        h.id = 'desk-skins-title';
        var open = view.skins.filter(function (s) { return s.open; }).length;
        head.appendChild(h);
        head.appendChild(el('p', 'hx-badges-count', open + ' / ' + SKINS.length));
        box.appendChild(head);
        var note = el('p', 'px-skin-note', 'Restyle every page. Earn more as you play.');
        box.appendChild(note);
        var grid = el('div', 'px-skin-grid');
        grid.setAttribute('role', 'group');
        grid.setAttribute('aria-labelledby', 'desk-skins-title');
        var current = currentSkin();
        view.skins.forEach(function (item) {
            var skin = item.skin;
            var b = el('button', 'px-skin' + (item.open ? '' : ' is-locked'));
            b.type = 'button';
            b.setAttribute('data-skin-id', skin.id);
            b.setAttribute('aria-pressed', String(item.open && current === skin.id));
            if (!item.open) b.setAttribute('aria-disabled', 'true');
            if (skin.color) b.style.setProperty('--r', skin.color);
            if (skin.color) b.classList.add('is-case');
            var swatch = el('span', 'px-swatch');
            swatch.setAttribute('data-skin', skin.id);
            swatch.setAttribute('aria-hidden', 'true');
            swatch.appendChild(el('span', 'px-sw-head'));
            swatch.appendChild(el('span', 'px-sw-line'));
            swatch.appendChild(el('span', 'px-sw-line is-short'));
            var tiles = el('span', 'px-sw-tiles');
            tiles.appendChild(el('span', 'is-y'));
            tiles.appendChild(el('span', 'is-y'));
            tiles.appendChild(el('span', 'is-n'));
            swatch.appendChild(tiles);
            if (!item.open) swatch.appendChild(el('span', 'px-sw-lock', '🔒'));
            b.appendChild(swatch);
            b.appendChild(el('strong', '', skin.name));
            b.appendChild(el('small', '', item.open ? (current === skin.id ? 'In use' : 'Tap to use') : skin.rule));
            b.addEventListener('click', function () {
                if (!item.open) {
                    restart(b, 'is-nope');
                    if (skin.color && window.HGVault) {
                        say(skin.name + ' is locked. Find it in a Press Case.');
                        HGVault.open();
                        return;
                    }
                    say(skin.name + ' is locked. ' + skin.rule + ' to unlock it.');
                    return;
                }
                try {
                    if (skin.id === 'classic') localStorage.removeItem('hg-skin');
                    else localStorage.setItem('hg-skin', skin.id);
                } catch (err) {}
                applySkin(skin.id);
                Array.prototype.forEach.call(grid.querySelectorAll('.px-skin'), function (node) {
                    var mine = node === b;
                    var unlocked = !node.classList.contains('is-locked');
                    node.setAttribute('aria-pressed', String(mine));
                    if (unlocked) node.querySelector('small').textContent = mine ? 'In use' : 'Tap to use';
                });
                restart(b, 'is-picked');
                restart(document.querySelector('#stats-sheet .sheet-card'), 'px-reskin');
                spark(swatch, 22);
                say(skin.name + ' skin on.');
            });
            grid.appendChild(b);
        });
        box.appendChild(grid);
    }

    // ---- Stats sheet: this week, and every day played. ----
    var DOW = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    var DOW_LONG = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    function weekday(iso) { return (new Date(iso + 'T12:00:00').getDay() + 6) % 7; }

    function paintWeek() {
        var box = document.getElementById('desk-week');
        var key = desk && ISO.test(desk.day || '') ? desk.day : todayIso();
        if (!box) return;
        var days = career().days;
        box.textContent = '';
        box.hidden = false;
        var monday = shift(key, -weekday(key));
        var head = el('div', 'hx-badges-head');
        head.appendChild(el('h3', '', 'This week'));
        var weekRows = [];
        for (var i = 0; i < 7; i += 1) {
            var iso = shift(monday, i);
            weekRows.push({ iso: iso, row: days[iso] || null, future: iso > key, today: iso === key });
        }
        var playedRows = weekRows.filter(function (d) { return d.row && Number(d.row.total) > 0; });
        head.appendChild(el('p', 'hx-badges-count', playedRows.length + ' / 7 days'));
        box.appendChild(head);
        var dots = el('ol', 'px-week');
        weekRows.forEach(function (d, index) {
            var li = el('li', 'px-day');
            li.style.setProperty('--i', String(index));
            var ratio = d.row && Number(d.row.total) ? (Number(d.row.score) || 0) / Number(d.row.total) : 0;
            if (d.row) li.classList.add('is-played');
            if (d.row && ratio === 1) li.classList.add('is-sweep');
            if (d.future) li.classList.add('is-future');
            if (d.today) li.classList.add('is-today');
            var dot = el('span', 'px-day-dot');
            dot.setAttribute('aria-hidden', 'true');
            dot.textContent = d.row ? (ratio === 1 ? '★' : String(Number(d.row.score) || 0)) : '';
            li.appendChild(dot);
            var lab = el('span', 'px-day-label', DOW[index]);
            lab.setAttribute('aria-hidden', 'true');
            li.appendChild(lab);
            li.appendChild(el('span', 'hx-sr', DOW_LONG[index] + ': ' + (d.row ? (Number(d.row.score) || 0) + ' of ' + (Number(d.row.total) || 0) : d.future ? 'still to come' : 'not played')));
            dots.appendChild(li);
        });
        box.appendChild(dots);
        if (playedRows.length) {
            var sum = 0;
            var bestDay = null;
            playedRows.forEach(function (d) {
                var r = (Number(d.row.score) || 0) / Number(d.row.total);
                sum += r;
                if (!bestDay || r > bestDay.r) bestDay = { r: r, d: d };
            });
            var line = el('p', 'px-week-line');
            line.appendChild(el('span', '', 'Average '));
            line.appendChild(el('strong', '', Math.round(100 * sum / playedRows.length) + '%'));
            line.appendChild(el('span', '', ' · Best day '));
            line.appendChild(el('strong', '', DOW_LONG[weekday(bestDay.d.iso)] + ' ' + (Number(bestDay.d.row.score) || 0) + '/' + Number(bestDay.d.row.total)));
            box.appendChild(line);
        }

        // Heatmap of the last 20 weeks, Monday rows on top.
        var WEEKS = 20;
        var start = shift(monday, -7 * (WEEKS - 1));
        var heat = el('div', 'px-heat');
        var count = 0;
        var cells = el('div', 'px-heat-grid');
        cells.setAttribute('aria-hidden', 'true');
        for (var w = 0; w < WEEKS; w += 1) {
            for (var dIdx = 0; dIdx < 7; dIdx += 1) {
                var at = shift(start, w * 7 + dIdx);
                var r = days[at];
                var cell = el('span', 'px-cell');
                if (at > key) cell.classList.add('is-future');
                else if (r && Number(r.total) > 0) {
                    var q = (Number(r.score) || 0) / Number(r.total);
                    cell.classList.add('is-l' + (q >= 1 ? 4 : q >= 0.7 ? 3 : q >= 0.4 ? 2 : 1));
                    count += 1;
                }
                if (at === key) cell.classList.add('is-today');
                cells.appendChild(cell);
            }
        }
        var hhead = el('p', 'px-sub');
        hhead.appendChild(el('span', '', 'Every edition'));
        hhead.appendChild(el('b', '', count + ' in ' + WEEKS + ' weeks'));
        heat.appendChild(hhead);
        heat.appendChild(cells);
        var legend = el('p', 'px-heat-legend');
        legend.setAttribute('aria-hidden', 'true');
        legend.appendChild(el('span', '', 'Less'));
        [0, 1, 2, 3, 4].forEach(function (l) { legend.appendChild(el('span', 'px-cell' + (l ? ' is-l' + l : ''))); });
        legend.appendChild(el('span', '', 'Sweep'));
        heat.appendChild(legend);
        heat.appendChild(el('p', 'hx-sr', count + ' rounds played in the last ' + WEEKS + ' weeks.'));
        box.appendChild(heat);
    }

    function boot() {
        if (desk && desk.day) syncQuests(desk.day);
        var view = evaluate();
        checkSkin(view);
        var recap = isResults && !!document.querySelector('.score-block[data-ceremony]');
        var fresh = announce(view, recap);
        paintFlames();
        var strip = isHome ? paintStrip(view) : null;
        if (isHome) {
            paintQuests(strip);
            paintArchive();
        }
        if (recap) whenCeremonyDone(function () { paintRecap(fresh); });
        var ticks = [buildClock(), buildRisk()].filter(Boolean);
        if (ticks.length) {
            var run = function () { ticks.forEach(function (fn) { fn(); }); };
            run();
            window.setInterval(run, 1000);
        }
        document.addEventListener('hg:desk-open', function () { paintSheet(strip); });
        document.addEventListener('hg:xp', function () {
            if (strip && strip.bump) strip.bump();
            else announce(evaluate(), true);
        });
    }

    window.HGProgress = { evaluate: evaluate, badges: BADGES, titles: TITLES, levelOf: levelOf, skins: SKINS, quests: questsFor };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
})();
