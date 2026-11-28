import assert from 'node:assert/strict';
import test from 'node:test';
import { books, chapters, episodes } from '../docs/content.js';
import { prophets } from '../docs/prophets.js';
import { familyEdges, muttalibChildren, muttalibMothers, personById } from '../docs/family.js';
import { questions } from '../docs/questions.js';
import { coverageFor, decodeShare, encodeShare, poolFor, randomRounds, validateQuiz } from '../docs/quiz-core.js';
import { home, comparePage, prophetPage } from '../docs/pages.js';
import { treePage } from '../docs/tree.js';
import { matrix } from '../docs/qr.js';

const quiz={id:'bank-test',title:['Тест','Test'],questions};

test('bilingual question bank, citations and local sharing round trip',async()=>{
  assert.ok(validateQuiz({...quiz,questions:questions.slice(0,70)}));
  assert.ok(validateQuiz({...quiz,questions:questions.slice(-10)}));
  assert.ok(questions.every(q=>q.tip?.every(Boolean)));
  assert.ok(questions.every(q=>q.prompt[1]&&q.review[1]&&q.refs.length&&q.options.every(o=>o[1])));
  assert.ok(chapters.every(ch=>poolFor(['chapter','ismail',ch.id],[]).length));
  const sample={...quiz,questions:questions.slice(0,8)};
  assert.deepEqual(await decodeShare(await encodeShare(sample)),sample);
  assert.throws(()=>JSON.parse('{'));
  await assert.rejects(decodeShare('zzz'));
  for(const round of randomRounds(questions))assert.deepEqual([...round.choices].sort(),[0,1,2,3]);
});

test('the two complete sources are represented and coverage counts distinct questions',()=>{
  assert.equal(books.length,2);
  assert.ok(episodes.every(e=>books.every(book=>e.entries[book.id].body.length)));
  assert.deepEqual(coverageFor('ismail',[114,115],[{pages:{ismail:[114,114,115]}},{pages:{ismail:[115]}}]),[{page:114,count:1},{page:115,count:2}]);
  assert.ok(!comparePage('cave').includes('Аляутдинов'));
});

test('profiles and named relatives render with source-backed links',()=>{
  assert.equal(prophets.length,25);
  assert.equal(new Set(prophets.map(p=>p.id)).size,25);
  assert.ok(prophets.every(p=>p.events.length&&p.events.every(e=>e.refs.length&&e.body[1])));
  assert.equal(muttalibChildren.filter(n=>n.gender==='son').length,10);
  assert.equal(muttalibChildren.filter(n=>n.gender==='daughter').length,6);
  assert.ok(muttalibChildren.every(n=>muttalibMothers.some(p=>p.id===n.mother)));
  assert.ok(familyEdges.every(e=>personById[e.from]&&personById[e.to]&&e.ref.url));
  assert.match(prophetPage('musa'),/Три места с водой/);
  assert.match(treePage('muttalib','muhammad'),/data-scope="muhammad"/);
  assert.match(home('ismail',questions),/assets\/road.webp/);
});

test('a GitHub Pages quiz route encodes to a QR matrix',()=>{
  const qr=matrix('https://example.github.io/sira/#/play/chapter/ismail/hijra');
  assert.ok(qr.length>=21&&qr.every(row=>row.length===qr.length));
});

