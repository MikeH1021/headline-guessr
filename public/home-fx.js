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
        ['quick', '⏱️', 'Quick draw', 'Finish a round in under a minute', 'quick', 1, 2],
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
            if (Number(row.ms) > 0 && Number(row.ms) < 60000 && total >= 5) s.quick += 1;
            if (swept && prev && prev.swept && prev.key === shift(key, -1)) s.b2b += 1;
            if (new Date(key + 'T12:00:00').getDay() === 0 && days[shift(key, -1)]) s.weekend += 1;
            if (prev && score >= prev.score + 3) s.rebound += 1;
            if (prev && prev.key < shift(key, -3)) s.returned += 1;
            hot = total > 0 && score / total >= 0.7 ? hot + 1 : 0;
            s.hotRun = Math.max(s.hotRun, hot);
            prev = { key: key, score: score, swept: swept };
        });
        s.xp = s.rounds * 10 + s.right * 3 + s.sweeps * 20 + s.streak * 5;
        return s;
    }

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
        return { stats: stats, level: levelOf(stats.xp), list: list };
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

    function announce(view) {
        if (!(isHome || isResults)) return;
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
        if (!queue.length) return;
        var names = fresh.map(function (item) { return item.badge.name; });
        var spoken = [];
        if (names.length) spoken.push((names.length === 1 ? 'Badge unlocked: ' : 'Badges unlocked: ') + names.join(', ') + '.');
        if (levelUp) spoken.push('Level up: level ' + view.level.level + ', ' + view.level.title + '.');
        var start = introMs() + (isResults ? 2600 : 1500);
        window.setTimeout(function () { say(spoken.join(' ')); }, start);
        queue.forEach(function (args, index) {
            window.setTimeout(function () { showToast(args[0], args[1], args[2], args[3]); }, start + index * 2600);
        });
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
        window.setTimeout(function () {
            if (gained > 0) restart(gain, 'is-on');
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
        }, introMs() + 450);

        return { paintFresh: paintFresh };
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

    function boot() {
        var view = evaluate();
        announce(view);
        paintFlames();
        var strip = isHome ? paintStrip(view) : null;
        if (isHome) paintArchive();
        var ticks = [buildClock(), buildRisk()].filter(Boolean);
        if (ticks.length) {
            var run = function () { ticks.forEach(function (fn) { fn(); }); };
            run();
            window.setInterval(run, 1000);
        }
        document.addEventListener('hg:desk-open', function () { paintSheet(strip); });
    }

    window.HGProgress = { evaluate: evaluate, badges: BADGES, titles: TITLES, levelOf: levelOf };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
})();
