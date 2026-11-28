import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const modulePath = process.argv[2];
const { PGlite } = await (modulePath ? import(pathToFileURL(resolve(modulePath)).href) : import('@electric-sql/pglite'));
const db = await PGlite.create();
try {
  await db.exec("create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key); create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$; create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;");
  const definition = await readFile(new URL('../supabase/schema.sql',import.meta.url),'utf8');
  // Reproduce an existing install before applying the updated schema.
  const oldDefinition = process.argv[3];
  if (oldDefinition) await db.exec(await readFile(oldDefinition,'utf8'));
  await db.exec(definition);
  await db.exec(definition);
  const host='11111111-1111-4111-8111-111111111111', first='22222222-2222-4222-8222-222222222222';
  const second='33333333-3333-4333-8333-333333333333', stranger='44444444-4444-4444-8444-444444444444';
  await db.query('insert into auth.users values ($1), ($2), ($3), ($4)',[host, first, second, stranger]);
  async function as(id, guest=true) {
    await db.exec('set role authenticated');
    await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:id,is_anonymous:guest})]);
  }
  async function call(name, parameters, args) {
    return (await db.query('select public.sq_'+name+'('+parameters+') as value',args)).rows[0].value;
  }
  const data = {
    id:'cave-friend',
    prompt:['Кто был в пещере?','Who was in the cave?'],
    options:[['Абу Бакр','Abu Bakr'],['Али','Ali'],['Умар','Umar'],['Зайд','Zayd']],
    answer:0,review:['Спутник хиджры.','The companion of the Hijra.'],
    refs:[{label:['Коран 9:40','Quran 9:40'],url:'https://quran.com/9/40'}],verse:'9:40',
    tip:['Вести приносил его сын.','His son brought the news.']
  };
  const args=[JSON.stringify(['Хиджра','The Hijra']),JSON.stringify([data,{...data,tip:null}])];
  const state = code => call('room_state','$1',[code]);
  const vote = (code,round,choice) => call('answer','$1,$2,$3',[code,round,choice]);
  const assist = (code,round,kind) => call('room_assist','$1,$2,$3',[code,round,kind]);
  const advance = (code,phase,round) => call('advance_room','$1,$2,$3',[code,phase,round]);
  async function shift(code, field, interval) {
    const fields = {opened:'opened_at',reveal:'advance_at'};
    await db.exec('reset role');
    await db.query("update sira_private.rooms set "+fields[field]+" = clock_timestamp() - $2::interval where code = $1",[code,interval]);
  }
  await as(first);
  await assert.rejects(call('create_room','$1::jsonb,$2::jsonb',args), /sign_in_required/);
  await as(host,false);
  const code=await call('create_room','$1::jsonb,$2::jsonb',args);
  assert.match(code,/^[A-F0-9]{8}$/);
  await as(stranger);
  await assert.rejects(state(code), /room_unavailable/);
  await as(first);
  await call('join_room','$1,$2',[code,'Марьям']);
  await as(second);
  await call('join_room','$1,$2',[code,'Samira']);
  await as(host,false);
  assert.equal(await advance(code,'lobby',0),true);
  const hostQuestion=(await state(code)).question;
  await as(first);
  assert.deepEqual(hostQuestion,{prompt:data.prompt,options:data.options,hasTip:true});
  assert.deepEqual((await state(code)).question,hostQuestion);
  const half=await assist(code,0,'half');
  assert.equal(half.removed.length,2);
  assert.ok(!half.removed.includes(data.answer));
  assert.deepEqual(await assist(code,0,'hint'),{tip:data.tip});
  assert.equal(await vote(code,0,2),2);
  const one=(await state(code));
  assert.equal(one.phase,'question');
  assert.equal(one.pick,2);
  assert.equal(one.distribution,undefined);
  assert.equal(await vote(code,0,0),0);
  assert.equal((await state(code)).answered,1);
  await call('join_room','$1,$2',[code,'Ignored on rejoin']);
  assert.equal((await state(code)).pick,0);
  await as(second);
  await vote(code,0,3);
  const shown=await state(code);
  assert.equal(shown.phase,'reveal');
  assert.equal(shown.distribution.answer,0);
  assert.deepEqual(shown.distribution.options.map(o=>o.count),[1,0,0,1]);
  assert.ok(shown.remaining>0);
  await assert.rejects(vote(code,0,0),/round_closed/);
  await as(host,false);
  assert.equal(await advance(code,'reveal',0),false);
  await shift(code,'reveal','1 second');
  await as(first);
  assert.equal((await state(code)).round,1);
  assert.deepEqual(await assist(code,1,'hint'),{tip:null});
  await shift(code,'opened','31 seconds');
  await as(second);
  await vote(code,1,0);
  await as(host,false);
  assert.equal(await advance(code,'question',1),true);
  await shift(code,'reveal','1 second');
  await as(second);
  const end=await state(code);
  assert.equal(end.phase,'finished');
  assert.equal(end.personal.score,100);
  assert.equal(end.personal.correct,1);
  assert.equal(end.personal.bonus,0);
  assert.equal(end.podium[0].nickname,'Марьям');
  assert.ok(end.podium[0].score>100);
  assert.equal(end.results[1].options[0].count,1);
  assert.equal(end.leaderboard,undefined);
  await assert.rejects(call('export_room','$1',[code]),/sign_in_required/);
  await as(host,false);
  assert.equal((await state(code)).personal,null);
  assert.equal((await call('export_room','$1',[code]))[0].prompt[0],data.prompt[0]);
  console.log('Room lifecycle, revotes, timed reveal, reconnect, scoring and visibility passed.');
} finally {
  await db.close();
}
