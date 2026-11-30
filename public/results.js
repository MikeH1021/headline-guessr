(function () {
    // The finish sting, score count-up and reveal live in results-fx.js.
    if (window.HGSound) HGSound.mountToggle();

    var number = document.querySelector('.score-num');
    var copy = document.getElementById('copy-result');
    function resultText() {
        var date = document.querySelector('.dateline');
        var of = document.querySelector('.score-of');
        var tiles = Array.prototype.map.call(document.querySelectorAll('.score-block .share-tile'), function (tile) {
            return tile.classList.contains('is-right') ? '🟩' : '🟥';
        }).join('');
        var title = document.querySelector('.rank-title');
        var pace = document.querySelector('.score-block .pace');
        var bestRun = document.querySelector('.score-block .best-run');
        var fresh = document.querySelector('.score-block .new-best');
        var peak = document.querySelector('.score-block .peak-round');
        var oneShort = document.querySelector('.score-block .one-short');
        var perfect = document.querySelector('.score-block .perfect');
        var streak = document.querySelector('.streak');
        var scoreLine = (number ? (number.getAttribute('data-score') || number.textContent) : '') + (of ? of.textContent.trim() : '');
        if (pace && !pace.hidden && pace.textContent.trim()) scoreLine += ' ' + pace.textContent.trim();
        var text = [
            'Headline Guessr',
            date ? date.textContent.trim() : '',
            scoreLine,
            oneShort ? oneShort.textContent.trim() : '',
            perfect ? perfect.textContent.trim() : '',
            fresh ? fresh.textContent.trim() : '',
            peak ? peak.textContent.trim() : '',
            tiles,
            bestRun ? bestRun.textContent.trim() : '',
            title ? title.textContent.trim() : '',
            streak && !streak.hidden ? streak.textContent.trim() : '',
            window.HGShareUrl || 'headlineguessr.com',
        ].filter(Boolean).join('\n');
        return text;
    }
    window.HGResultText = resultText;
    if (copy) {
        copy.addEventListener('click', function () {
            var text = resultText();
            function done() {
                copy.textContent = 'Copied';
                copy.classList.remove('is-copied');
                void copy.offsetWidth;
                copy.classList.add('is-copied');
                if (window.HGSound) HGSound.tick();
                window.setTimeout(function () {
                    copy.textContent = 'Copy result';
                    copy.classList.remove('is-copied');
                }, 1600);
            }
            function fallback() {
                var area = document.createElement('textarea');
                area.value = text;
                document.body.appendChild(area);
                area.select();
                try { document.execCommand('copy'); } catch (err) {}
                area.remove();
                done();
            }
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
            else fallback();
        });
    }
})();
