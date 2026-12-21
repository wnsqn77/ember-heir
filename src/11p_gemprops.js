// ===================== Gemini props REQ-ART-030~032 (2026-12-21) =====================
// Serin's ice room, the apprentice journal spots and the Harven rebuild get their own drawn props.
// Pure looks: no new flags, the conditions read the flags the stories already set.
['ti_coffin', 'ti_flower', 'ti_pillar', 'ti_mural', 'jr_rock', 'jr_brazier', 'rb_beam_ice', 'rb_bell', 'rb_post', 'rb_well_ice']
  .forEach(n => defImgProp(n, n));

// 030: the ice room (tombice) and the carved mural in Arten's tomb
MAPS.tombice.props.push(['ti_coffin', 71, 12], ['ti_flower', 69, 12, 0, () => !P.flags.tombIceDone],
  ['ti_pillar', 16, 12], ['ti_pillar', 24, 12], ['ti_pillar', 58, 12], ['ti_pillar', 75, 12]);
MAPS.tomb.props.push(['ti_mural', 34, 8, 0, () => !!P.flags.tombName]);

// 031: the journal spots carry a thing to look at (plains: the scorched hand-print rock, forest: the old brazier)
{ const L1 = MAPS.plains.legend['ⓙ'], L2 = MAPS.forest.legend['ⓚ'];
  if (L1 && L1.e) L1.e.prop = 'jr_rock'; if (L2 && L2.e) L2.e.prop = 'jr_brazier'; }

// 032: rebuild — iced beams lie where the burnt ones were, the frozen well, the new post, the hung bell
{
  const vp = MAPS.village.props, wi = vp.findIndex(p => p[0] === 'gwell' && p[1] === 31);
  const wellIced = () => rbLive() && P.flags.rbSeen3 && !P.flags.rb3;
  if (wi >= 0) { const old = vp[wi][4]; vp[wi][4] = () => !wellIced() && (!old || old()); }
  for (const p of vp) if (p[0] === 'blog' && p[4]) p[0] = 'rb_beam_ice';
  for (const p of vp) if (p[1] === 75 && p[0] === 'gcrate' && p[4]) p[0] = 'rb_post';
  vp.push(['rb_well_ice', 31, 10, 0, wellIced], ['rb_bell', 62, 5, 0, () => !!P.flags.rb5]);
}

// 021: village and temple props (2026-12-21). The sacred altar keeps the game's own fire on top of the stone.
['prop_beacon', 'prop_board', 'prop_anvil', 'prop_inn_sign'].forEach(n => defImgProp(n, n));
defImgProp('altar', 'prop_altar');
for (const id of ['plains', 'forest', 'ashpath']) for (const k in MAPS[id].legend) { const e = MAPS[id].legend[k].e; if (e && /^beacon\d$/.test(e.id || '')) e.prop = 'prop_beacon'; }
if (MAPS.village.legend.Y && MAPS.village.legend.Y.e) MAPS.village.legend.Y.e.prop = 'prop_board';
MAPS.village.props.push(['prop_anvil', 68, 10], ['prop_inn_sign', 47, 8]);

// REQ-ART-010 theme props go to src/08c_decor.js; free picks replace the drawn save fire, chests and brazier
defImgProp('campfire', 'prop_campfire_lit', { light: [11, 4, 160, 'rgba(255,160,70,'] });
defImgProp('chest', 'prop_chest_closed');
defImgProp('chestO', 'prop_chest_open');
defImgProp('brazier', 'prop_brazier_lit', { light: [6, 2, 120, 'rgba(255,170,90,'] });
defImgProp('frozen_lantern', 'prop_frozen_lantern');
defImgProp('frozen_shrine', 'prop_frozen_shrine');
defImgProp('rune_obelisk', 'prop_rune_obelisk');
// free picks on the frost road: frozen lanterns by the snowfield camp, rune stones at the outer wall, a frozen shrine inside
MAPS.snow1.props.push(['frozen_lantern', 59, 11], ['frozen_lantern', 66, 11, 1]);
MAPS.citadel1.props.push(['rune_obelisk', 28, 13], ['rune_obelisk', 96, 13]);
MAPS.citadel2.props.push(['frozen_shrine', 48, 13]);
