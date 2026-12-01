/* Adapter shared by the species-aware team quiz. Canonical bilingual questions
 * live in data/species-quiz.js, also used by the planting game. */
(() => {
  'use strict';
  const banks=window.MG_SPECIES_QUIZ;
  if(!banks)throw new Error('Missing species question banks');
  const flatten=(event,roundLabel)=>({
    id:event.id,day:event.day,icon:event.icon,correct:event.correct,
    storm:!!event.storm,sources:event.sources||[],roundLabel,...event.vi
  });
  window.MG_ARENA_SPECIES=Object.values(banks).map(({id,name,latin,icon,summary,roundLabels})=>({id,name,latin,icon,summary,roundLabels}));
  window.MG_ARENA_QUESTION_BANKS=Object.fromEntries(Object.entries(banks).map(([id,b])=>[id,b.events.map((e,i)=>flatten(e,b.roundLabels[i]))]));
  window.MG_ARENA_TIEBREAK_BANKS=Object.fromEntries(Object.entries(banks).map(([id,b])=>[id,flatten(b.tiebreak,'Phân thắng')]));
  window.MG_ARENA_QUESTIONS=window.MG_ARENA_QUESTION_BANKS.ban;
  window.MG_ARENA_TIEBREAK=window.MG_ARENA_TIEBREAK_BANKS.ban;
})();
