// ======================= quest window order (from 43차-5 11y_chaptercard) =======================
// Kept as the last file so every chapter's questList line is in before sorting. New chapter files go before 11zz_.
// quest window: 본편 first, then 옆이야기, with a count of the main-road chapters
{
  const ql0 = questList;
  questList = function () {
    const q = ql0.apply(this, arguments);
    if (isKael() || P.tale === 1 || !Array.isArray(q)) return q;
    const head = [], main = [], side = [], tail = [];
    for (const e of q) { const k = chName(e[0]); if (CH_SKIP.has(k)) (k === '주 임무' || k === '불꽃의 길' || k === '각성' ? head : tail).push(e); else (CH_MAIN.has(k) ? main : side).push(e); }
    const n = main.filter(e => e[2]).length;
    if (main.length) head.push(['본편 이야기', `${n} / ${main.length} 장을 마쳤다.`, n === main.length]);
    return head.concat(main, side, tail);
  };
}
weaponAttrs(); // 능력치 for every weapon, now that all files have added theirs (06b_attrs)
