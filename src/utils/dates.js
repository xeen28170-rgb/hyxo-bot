'use strict';

/** Dates saisies en français, interprétées à l'heure de Paris (le serveur peut être dans un autre fuseau). */

const Helpers = require('./helpers');
const ZONE = 'Europe/Paris';

const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: ZONE, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', second: 'numeric',
});

function offsetAt(time) {
    const p = Object.fromEntries(formatter.formatToParts(new Date(time)).map(x => [x.type, Number(x.value)]));
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(time / 1000) * 1000;
}

function parisTime(year, month, day, hour = 0, minute = 0, second = 0) {
    const asUtc = Date.UTC(year, month - 1, day, hour, minute, second);
    const check = new Date(asUtc);
    if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day || hour > 23 || minute > 59 || second > 59) return null;
    const first = asUtc - offsetAt(asUtc);
    return new Date(asUtc - offsetAt(first)); // second passage : changement d'heure
}

/** « 25/12/2026 18:30 », « 2026-12-25 », « maintenant », « 2h » (dans 2 h) ou un timestamp. */
function parseDate(input, now = Date.now()) {
    const text = String(input || '').trim().toLowerCase();
    if (!text) return null;
    if (['now', 'maintenant'].includes(text)) return new Date(now);
    const time = '(?:[ t]+(\\d{1,2})[:h](\\d{2})?(?::(\\d{2}))?)?';
    let m = new RegExp(`^(\\d{1,2})[/.-](\\d{1,2})[/.-](\\d{4})${time}$`).exec(text);
    if (m) return parisTime(+m[3], +m[2], +m[1], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
    m = new RegExp(`^(\\d{4})-(\\d{1,2})-(\\d{1,2})${time}$`).exec(text);
    if (m) return parisTime(+m[1], +m[2], +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
    m = /^(?:<t:)?(\d{9,10})(?::\w>)?$/.exec(text);
    if (m) return new Date(Number(m[1]) * 1000);
    const duration = Helpers.parseDuration(text.replace(/^dans\s+/, '').replace(/^(\d+)\s*j$/, '$1d'));
    return duration ? new Date(now + duration) : null;
}

/** Découpe « date1 date2 » : chaque date peut contenir une heure. */
function parseTwoDates(args) {
    for (let i = 1; i < args.length; i++) {
        const a = parseDate(args.slice(0, i).join(' ')), b = parseDate(args.slice(i).join(' '));
        if (a && b) return [a, b];
    }
    return null;
}

module.exports = { parseDate, parseTwoDates };
