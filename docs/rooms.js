import * as cloud from './cloud.js';
import { captchaField,captchaToken,captchaError,resetCaptcha } from './captcha.js';
import { books,chapters } from './content.js';
import { questions } from './questions.js';
import { page,heading,links,verseBlock,empty } from './pages.js';
import { drafts,poolFor,randomRounds } from './quiz-core.js';
import { option } from './quiz.js';
import { esc,t,tr,route,anchor,button,setNotice,read,save } from './ui.js';

let game=null, pollTimer, pollSequence=0, managedCode='', waitingEmail='', inFlight=false, revealUntil=0;
const roomKey = () => 'active-room.' + cloud.identity();
const validCode = code => typeof code==='string' && /^[A-F0-9]{8}$/.test(code);
function remember(g) {
  if(!g||!cloud.identity())return;
  const current=read(roomKey(),null);
  if(g.phase!=='finished'||current?.code===g.code)save(roomKey(),{code:g.code,phase:g.phase});
}
export function resumeRoom() {
  const saved=cloud.identity()?read(roomKey(),null):null;
  return saved&&validCode(saved.code)?saved:null;
}
export const roomInProgress = code => game?.code===code && ['question','reveal'].includes(game.phase);
const phases=['lobby','question','reveal','finished'];
function older(g) {
  return game?.code===g.code&&(game.round>g.round||(game.round===g.round&&
    phases.indexOf(game.phase)>phases.indexOf(g.phase)));
}
function acceptState(g) {
  if(older(g))return false;
  if(g.advanceAt!==game?.advanceAt&&g.remaining!=null)revealUntil=performance.now()+g.remaining;
  const {remaining,...state}=g;
  game=state;
  remember(g);
  return JSON.stringify(game)!==lastRender;
}
let lastRender='';
const address = hash => {const url=new URL(location.href);url.hash=hash;url.search='';return url.href;};
const errorText = error => {
  const map={
    sign_in_required:['Ведущей нужно войти по почте.','The host must sign in by email.'],
    no_players:['Подожди, пока кто-нибудь присоединится.','Wait for someone to join.'],
    nickname_taken:['Такой ник уже используется.','That nickname is already in use.'],
    game_started:['Игра уже началась.','The game has already started.'],
    room_unavailable:['Комната недоступна. Проверь код или попроси новую ссылку.','This room is unavailable. Check the code or ask for a new link.'],
    round_closed:['Этот вопрос уже закрыт.','This question has closed.'],
    room_full:['В комнате больше нет мест.','This room is full.'],
    room_limit:['Слишком много открытых комнат.','Too many rooms are open.'],
    invalid_questions:['Проверь формулировки, варианты и источники в квизе.','Check the quiz questions, options, and sources.']
  };
  const code=Object.keys(map).find(x=>error?.message?.includes(x));
  return code?tr(map[code]):t('Действие не выполнено. Проверь подключение и попробуй ещё раз.','That action did not finish. Check your connection and try again.');
};
const input=(name,placeholder,type='text',extra='')=>'<input class="input" type="'+type+'" name="'+name+'" placeholder="'+esc(placeholder)+'" required '+extra+'>';
const submit=(name)=>'<button class="button primary" type="submit">'+esc(name)+'</button>';
const selections = () => [
  ...books.flatMap(book=>chapters.map(ch=>({parts:['chapter',book.id,ch.id],name:ch.title.map((title,i)=>title+' · '+book.author[i])}))),
  {parts:['theme','women'],name:['Женщины Корана и сиры','Women in the Quran and Sira']},
  {parts:['theme','prophets'],name:['Пророки в Коране','Prophets in the Quran']},
  ...drafts().map(x=>({parts:['custom',x.id],name:x.title}))
];
const roomTitle = parts=> {
  const [kind,x,y]=parts;
  if(kind==='custom')return drafts().find(q=>q.id===x)?.title;
  if(kind==='chapter')return chapters.find(ch=>ch.id===y)?.title;
  return x==='women'?['Женщины Корана и сиры','Women in the Quran and Sira']:['Пророки в Коране','Prophets in the Quran'];
};
const invite=(url,code='')=>'<div class="qr-layout"><canvas class="qr-canvas" data-qr="'+esc(url)+'" aria-label="'+t('QR-код квиза','Quiz QR code')+'"></canvas><div>'+
  (code?'<div class="room-code">'+esc(code)+'</div>':'')+
  '<div class="actions">'+button(t('Скопировать ссылку','Copy link'),'copy-url','compact','data-url="'+esc(url)+'"')+'</div></div></div>';
export function roomPage(parts) {
  const code=parts[0]==='join'?String(parts[1]||'').toUpperCase():'';
  if(game&&game.code===code)return page(renderGame(game));
  const saved=resumeRoom();
  const resume=cloud.enabled&&saved?'<div class="callout room-resume"><div><strong>'+
    (saved.phase==='finished'?t('Последняя комната','Last room'):t('Ты уже в комнате','You already have a room'))+
    '</strong><p class="muted">'+esc(saved.code)+'</p></div>'+
    anchor(saved.phase==='finished'?t('Открыть результаты','Open results'):t('Вернуться в игру','Resume game'),route('room','join',saved.code),'primary')+'</div>':'';
  const offer=parts.length&&!code?parts:['chapter','ismail','hijra'];
  const solo=address(route('play',...offer));
  const options=selections();
  return page(heading(t('Квиз с друзьями','Quiz with friends'))+resume+
    (!cloud.enabled?'<div class="room-grid"><div class="panel tinted"><h2>'+t('QR для самостоятельной игры','QR for individual play')+'</h2><p class="section-panel">'+
      t('Каждый проходит этот квиз в своём темпе.','Everyone takes this quiz at their own pace.')+'</p>'+
      '<label class="field section-panel">'+t('Квиз','Quiz')+'<select class="select" data-change="offline-qr">'+options.filter(o=>o.parts[0]!=='custom').map(o=>'<option value="'+o.parts.join('/')+'" '+(o.parts.join('/')===offer.join('/')?'selected':'')+'>'+esc(tr(o.name))+'</option>').join('')+'</select></label>'+
      (offer[0]==='custom'?'<p class="section-panel">'+anchor(t('Поделиться своим квизом','Share a custom quiz'),route('editor',offer[1]),'compact')+'</p>':invite(solo))+'</div>'+
      '<div class="panel"><h2>'+t('Комната с ведущей','Hosted room')+'</h2><p class="section-panel">'+
      t('Совместная игра, ники и общий результат появятся после подключения Supabase владельцем сайта.','Live play, nicknames, and a shared score appear after the site owner connects Supabase.')+'</p></div></div>':
      '<div class="room-grid">'+(cloud.account()?hostCard(options,offer):loginCard())+joinCard(code)+'</div>'));
}
const hostCard=(options,offer)=>'<div class="panel tinted stack"><h2>'+t('Открыть комнату','Open a room')+'</h2><p class="muted">'+esc(cloud.account()?.email)+'</p>'+
  '<form class="room-form" data-form="room-create"><label class="field">'+t('Квиз','Quiz')+'<select class="select" name="quiz">'+
  options.map(o=>'<option value="'+esc(o.parts.join('/'))+'" '+(o.parts.join('/')===offer.join('/')?'selected':'')+'>'+esc(tr(o.name))+'</option>').join('')+
  '</select></label>'+submit(t('Создать комнату','Create room'))+'</form>'+button(t('Выйти','Sign out'),'room-signout','compact')+'</div>';
const loginCard=()=>'<div class="panel tinted stack"><h2>'+t('Я ведущая','I’m the host')+'</h2>'+
  '<form class="room-form" data-form="room-email"><label class="field">'+t('Почта','Email')+
  input('email','you@example.com','email','autocomplete="email" value="'+esc(waitingEmail)+'"')+'</label>'+captchaField()+submit(t('Получить ссылку','Send sign-in link'))+'</form>'+
  (waitingEmail?'<form class="room-form" data-form="room-code"><label class="field">'+t('Код из письма','Code from email')+
    input('token','123456','text','inputmode="numeric" maxlength="10"')+'</label>'+submit(t('Войти по коду','Sign in with code'))+'</form>':'')+'</div>';
const joinCard=(code)=>'<div class="panel stack"><h2>'+t('Я игрок','I’m a player')+'</h2><form class="room-form" data-form="room-join">'+
  '<label class="field">'+t('Код комнаты','Room code')+input('code','40A48F12','text','pattern="[a-fA-F0-9]{8}" maxlength="8" value="'+esc(code)+'"')+'</label>'+
  '<label class="field">'+t('Ник','Nickname')+input('nick',t('Например, Марьям','For example, Maryam'),'text','maxlength="24"')+'</label>'+
  captchaField(!cloud.identity())+submit(t('Присоединиться','Join room'))+'</form></div>';
function splitAnswers(result, players) {
  const correct = result.options[result.answer].count;
  const wrong = result.options.reduce((sum, option) => sum + option.count, 0) - correct;
  const percent = count => players ? Math.round(count / players * 100) : 0;
  const counts = [correct, wrong, Math.max(0, players - correct - wrong)];
  const captions = [t('верно','correct'), t('неверно','incorrect'), t('без ответа','unanswered')];
  return '<div class="answer-stat"><div class="answer-stat-bar" aria-hidden="true">' +
    counts.map((count, i) => '<span class="stat-' + i + '" style="flex:' + count + '"></span>').join('') +
    '</div><p>' + counts.map((count, i) => '<span><strong>' + percent(count) + '%</strong> ' + captions[i] +
      ' <small>(' + count + ')</small></span>').join('') + '</p></div>';
}

function renderResults(g, bar, exit) {
  const podium = g.podium ?? g.leaderboard?.filter(p => p.place <= 3 && p.score > 0) ?? [];
  const places = [1, 2, 3].flatMap(place => {
    const winners = podium.filter(p => p.place === place);
    if(!winners.length)return [];
    return '<li class="podium-place place-' + place + '"><span class="podium-rank">' + place +
      '</span><strong>' + winners.map(p => esc(p.nickname)).join(', ') + '</strong><small>' +
      winners[0].score + ' ' + t('баллов','points') + '</small></li>';
  });
  const me = g.personal;
  const practice = g.results.some(r => r.options[r.answer].count < g.players.length);
  return bar + '<div class="room-grid results-grid"><section class="panel stack"><h2>' +
    t('Пьедестал','Podium') + '</h2>' + (places.length ? '<ol class="podium">' + places.join('') + '</ol>' :
      empty(t('Самое время открыть разбор и запомнить что-то новое.','Open the review to learn something new.'))) +
    (me ? '<div class="callout"><h3>' + t('Твой итог','Your result') + '</h3><p><strong>' + me.correct +
      ' / ' + g.total + '</strong> · ' + t('верных ответов','correct answers') + '</p><p>' + me.score + ' ' +
      t('баллов','points') + ' · +' + me.bonus + ' ' + t('за скорость','for speed') + '</p></div>' : '') +
    (practice ? '<p class="muted">' + t('В разборе можно вернуться к любому вопросу и прочитать источник.',
      'Revisit any question in the review and open its source.') + '</p>' : '') + exit +
    '</section><section class="panel"><h2>' + t('Разбор по вопросам','Question review') + '</h2>' +
    g.results.map((r,i) => '<details class="reveal item-row"><summary>' + (i+1) + '. ' + esc(tr(r.prompt)) +
      '</summary>' + splitAnswers(r,g.players.length) + '<p><strong>' + t('Правильный ответ · ','Correct answer · ') +
      esc(tr(r.options[r.answer].label)) + '</strong></p><p>' + esc(tr(r.review)) + '</p>' + links(r.refs) +
      (r.verse ? verseBlock(r.verse) : '') + '</details>').join('') + '</section></div>';
}

function renderGame(g) {
  const title=tr(g.title), code=g.code;
  const bar=heading(title,t('Комната ','Room ')+code);
  const exit=anchor(t('К списку квизов','All quizzes'),route('quizzes'),'compact');
  if(g.phase==='lobby') {
    return bar+'<div class="room-grid"><div class="panel tinted"><h2>'+t('Пригласи друзей','Invite friends')+'</h2>'+invite(address(route('room','join',code)),code)+'</div>'+
      '<div class="panel stack"><h2>'+t('Игроки','Players')+'</h2>'+
      (g.players.length?'<ul>'+g.players.map(p=>'<li>'+esc(p)+'</li>').join('')+'</ul>':empty(t('Ждём игроков.','Waiting for players.')))+
      (g.host?button(t('Начать игру','Start the game'),'room-next','primary',g.players.length?'':'disabled'):'<p>'+t('Ведущая скоро начнёт игру.','The host will start the game shortly.')+'</p>')+
      (g.timed?'<p class="muted">'+t('Верный ответ приносит 100 баллов и до 20 за скорость.','A correct answer earns 100 points, plus up to 20 for speed.')+'</p>':'')+exit+'</div></div>';
  }
  if(g.phase==='finished')return renderResults(g,bar,exit);
  const show=g.phase==='reveal';
  const r=show?g.distribution:g.question;
  const key=g.code+'-'+g.round;
  const aid=read('room-aids.'+g.code,{});
  const activeAid=aid.key===key?aid:{};
  const needsAid=!show&&!g.host&&(g.timed||g.pick===null);
  const removed=activeAid.removed||[];
  const percent=(g.round+1)/g.total*100;
  const phaseControls=g.host&&(!g.timed||!show||!g.advanceAt)?button(show?
    (g.round+1===g.total?t('Завершить игру','Finish game'):t('Следующий вопрос','Next question')):
    t('Закрыть вопрос','Close question'),'room-next','compact'):'';
  const timing=show&&g.timed&&g.advanceAt?'<div class="room-timer"><p class="muted">'+
    (g.round+1===g.total?t('Скоро откроются результаты.','Results will open shortly.'):
      t('Следующий вопрос откроется автоматически.','The next question will open automatically.'))+
    '</p><div aria-hidden="true"><span style="--remaining:'+Math.min(15,Math.max(0,(revealUntil-performance.now())/1000))+'s"></span></div></div>':'';
  return bar+'<div class="quiz-grid"><div class="panel quiz-main"><div class="quiz-head"><span>'+t('Вопрос ','Question ')+(g.round+1)+' / '+g.total+'</span>'+
    '<span role="status">'+g.answered+' / '+g.players.length+' '+t('ответили','answered')+'</span></div>'+
    '<div class="progress" aria-hidden="true"><span style="width:'+percent+'%"></span></div><h2 class="quiz-question">'+esc(tr(r.prompt))+'</h2>'+
    '<div class="options">'+r.options.map((val,i)=>option(tr(show?val.label:val),i,
      show&&r.answer===i?'right':g.pick===i?(show?'wrong':'selected'):needsAid&&removed.includes(i)?'removed':'',
      'data-room-choice="" '+(g.host||show||(!g.timed&&g.pick!==null)||(g.pick!==i&&removed.includes(i))?'disabled':'')+
      ' aria-pressed="'+(g.pick===i)+'"')).join('')+'</div>'+
    (show?'<div class="quiz-review" aria-live="polite"><strong>'+t('Правильный ответ · ','Correct answer · ')+
      esc(tr(r.options[r.answer].label))+'</strong><p>'+esc(tr(r.review))+'</p>'+links(r.refs)+'</div>':'')+
    '<div class="quiz-actions">'+(needsAid?'<div class="actions">'+
      (r.hasTip!==false?button(t('Подсказка','Hint'),'room-hint','soft',activeAid.tip||activeAid.missing?'disabled':''):'')+
      button('50/50','room-half','',removed.length?'disabled':'')+'</div>':'')+phaseControls+'</div>'+
    (!g.host&&!show&&g.pick!==null?'<p class="muted" role="status">'+(g.timed?
      t('Ответ принят. Можно выбрать другой вариант, пока вопрос открыт.','Answer saved. You can change it while the question is open.'):
      t('Ответ принят.','Answer saved.'))+'</p>':'')+timing+'</div>'+
    '<aside class="stack">'+(show?(r.verse?verseBlock(r.verse):'')+
      '<div class="panel"><h3>'+t('Как ответила команда','How the group answered')+'</h3>'+splitAnswers(r,g.players.length)+'</div>':
      needsAid&&(activeAid.tip||activeAid.missing)?'<div class="panel tinted"><h3>'+t('Подсказка','Hint')+
      '</h3><p class="section-panel">'+esc(activeAid.tip?tr(activeAid.tip):
      t('К этому вопросу пока нет подсказки. Можно воспользоваться 50/50.','This question has no hint yet. You can use 50/50.'))+'</p></div>':'')+'</aside></div>';
}

function resetRoom(code='') {
  clearTimeout(pollTimer);pollSequence++;game=null;lastRender='';managedCode=code;
}
export function stopRoom() {resetRoom();}
export function monitorRoom(parts,rerender) {
  const code=parts[0]==='join' ? String(parts[1]||'').toUpperCase() : '';
  if(!cloud.enabled||!cloud.identity()||!validCode(code)){if(managedCode)resetRoom();return;}
  if(code===managedCode)return;
  if(game?.code===code){
    clearTimeout(pollTimer);pollSequence++;managedCode=code;
  }else resetRoom(code);
  const serial=pollSequence;
  async function poll() {
    try {
      const updated=await cloud.rpc('room_state',{p_code:code});
      if(serial!==pollSequence)return;
      if(!inFlight&&acceptState(updated)){lastRender=JSON.stringify(game);rerender();}
      if(game?.phase==='finished')return;
    } catch(error) {
      if(serial!==pollSequence)return;
      if(error?.message?.includes('room_unavailable')){
        if(resumeRoom()?.code===code){save(roomKey(),null);game=null;rerender();setNotice(errorText(error));}
        else if(game){game=null;rerender();setNotice(errorText(error));}
        managedCode='';
        return;
      }
    }
    if(serial===pollSequence)pollTimer=setTimeout(poll,document.hidden?4000:850);
  }
  void poll();
}
async function updateGame(code) {
  const updated=await cloud.rpc('room_state',{p_code:code});
  if(game?.code!==code)return;
  acceptState(updated);
  lastRender=JSON.stringify(game);
}
export async function roomForm(form, rerender, navigate) {
  if (inFlight)return;
  inFlight=true;const f=new FormData(form);const val=k=>String(f.get(k)||'').trim(); const kind=form.dataset.form;
  const target=form.querySelector('button[type=submit]'); if(target)target.disabled=true;
  try {
    if(kind==='room-join'){
      const code=val('code').toUpperCase();
      await cloud.guest(captchaToken(form));
      await cloud.rpc('join_room',{p_code:code,p_nickname:val('nick')});
      acceptState(await cloud.rpc('room_state',{p_code:code}));
      navigate(route('room','join',code));
      if(managedCode===code){managedCode='';monitorRoom(['join',code],rerender);}
    } else if(kind==='room-email'){
      waitingEmail=val('email');
      const url=new URL(location.href);url.search='';url.hash=route('room');
      await cloud.sendSignInEmail(waitingEmail,url.href,captchaToken(form));
      setNotice(t('Открой письмо в этом браузере.','Open the email in this browser.'));rerender();
    } else if(kind==='room-code'){
      await cloud.verifyCode(waitingEmail,val('token'));waitingEmail='';rerender();
    } else if(kind==='room-create'){
      const parts=val('quiz').split('/');
      const pool=poolFor(parts,drafts(),questions);
      if(!pool.length)throw new Error('invalid_questions');
      const packed=randomRounds(pool).map(({q,choices})=>({
        prompt:q.prompt,options:choices.map(i=>q.options[i]),answer:choices.indexOf(q.correct),review:q.review,refs:q.refs,verse:q.verse,tip:q.tip
      }));
      const code=await cloud.rpc('create_room',{p_title:roomTitle(parts),p_questions:packed});
      acceptState(await cloud.rpc('room_state',{p_code:code}));
      navigate(route('room','join',code));
    }
  }catch(error) {
    setNotice(captchaError(error)||errorText(error));resetCaptcha(form);
  }finally {inFlight=false;if(target?.isConnected)target.disabled=false;}
}
export async function roomClick(action,el,rerender) {
  if(inFlight)return;
  inFlight=true;
  try {
    if(action==='room-signout') {await cloud.signout();resetRoom();}
    else if(action==='room-next'&&game){
      const {code,phase,round}=game;
      await cloud.rpc('advance_room',{p_code:code,p_phase:phase,p_round:round});
      await updateGame(code);
    } else if((action==='room-half'||action==='room-hint')&&game){
      const {code,round}=game;
      const key=code+'-'+round;
      const values=await cloud.rpc('room_assist',{p_code:code,p_round:round,p_kind:action==='room-half'?'half':'hint'});
      const cache=read('room-aids.'+code,{});
      save('room-aids.'+code,{...(cache.key===key?cache:{}),...values,key,
        ...(action==='room-hint'&&!values.tip?{missing:true}:{})});
    } else if(action==='choose'&&game&&el.dataset.roomChoice!==undefined){
      const {code,round}=game;
      await cloud.rpc('answer',{p_code:code,p_round:round,p_choice:Number(el.dataset.choice)});
      await updateGame(code);
    }
    rerender();
  }catch(error){
    if(error?.message?.includes('round_closed')&&game)await updateGame(game.code).catch(()=>{});
    rerender();setNotice(errorText(error));
  }
  finally {inFlight=false;}
}
export async function consumeEmail() {
  if(!cloud.enabled)return false;
  const found=cloud.emailLink(location.href);
  if(!found)return false;
  history.replaceState(null,'',found.address);
  try {await cloud.signInFromLink(found.code);return true;}
  catch(error){setNotice(errorText(error));return false;}
}

