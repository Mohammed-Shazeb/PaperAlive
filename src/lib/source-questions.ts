import type { LearningQuestion, PaperDocument } from './model';
import { paperSections } from './sections';

const excluded = new Set('about above after again against along already among another around because before being below between could different during every first following found further given however important including instead into latter might often other paper particular present proposed provide provides research result results section several should shows since study such system systems their these those through under using various which while within without would'.split(' '));
function terms(text: string) {
  return (text.match(/\b(?:[A-Z]{2,}[0-9]*|[a-zA-Z][a-zA-Z-]{4,})\b/g) ?? [])
    .map(word => word.toLowerCase()).filter(word => !excluded.has(word));
}

export function sourceQuestions(paper: PaperDocument) {
  const groups = paperSections(paper).filter(g => !/^(?:\d+[.)]?\s*)?(references|bibliography)\b/i.test(g.title));
  const passages = groups.flatMap(group => group.segments.flatMap(segment =>
    (segment.text.match(/[^.!?\n]+(?:[.!?](?=\s|$)|$)/g) ?? []).map(s => s.trim())
      .filter(s => s.length >= 32 && s.length <= 420 && !/https?:|www\./i.test(s))
      .map(sentence => ({ group, segment, sentence, words: terms(sentence) }))));
  const frequencies = new Map<string, number>();
  for (const p of passages) for (const word of new Set(p.words)) frequencies.set(word, (frequencies.get(word) ?? 0) + 1);
  const ranked = [...frequencies.keys()].sort((a,b) => frequencies.get(b)! - frequencies.get(a)! || b.length-a.length);
  const questions: LearningQuestion[] = [];
  const used = new Set<string>();
  for (const topic of ranked) {
    if (questions.length === 6) break;
    const candidates = passages.filter(p => p.words.includes(topic) && !used.has(p.sentence));
    const p = candidates.find(p => !questions.some(q => q.references[0].segmentId === p.segment.id)) ?? candidates[0];
    if (!p) continue;
    const others = ranked.filter(w => !p.words.includes(w)).slice(0,2);
    if (!others.length) others.push(...ranked.filter(w => w !== topic).slice(0,2));
    if (!others.length) continue;
    const answer = questions.length % (others.length + 1);
    const options = [...others]; options.splice(answer,0,topic);
    const blank = p.sentence.replace(new RegExp('\\b'+topic+'\\b','gi'),'_____');
    questions.push({id:'source-'+questions.length,prompt:'Complete the source passage. '+blank,options,answer,
      explanation:p.sentence,references:[{segmentId:p.segment.id,quote:p.sentence.slice(0,240)}]});
    used.add(p.sentence);
  }
  return questions;
}
