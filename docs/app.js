import { t,esc,route,icon,read,save,setNotice } from './ui.js';
import { questions } from './questions.js';
import { home,library,chapterPage,comparePage,prophetIndex,prophetPage,womenPage,womanPage,page,heading,empty } from './pages.js';
import { treePage,mountTree } from './tree.js';
import { quizCatalog,soloPage,soloEvent,decorateQR } from './quiz.js';
import { editorPage,editorChange,editorClick,editorSave,editorInput,editorImport } from './editor.js';
import { roomPage,roomForm,roomClick,monitorRoom,stopRoom,consumeEmail,resumeRoom,roomInProgress } from './rooms.js';
import { decodeShare } from './quiz-core.js';
import { mountCaptcha,disposeCaptcha } from './captcha.js';

const main=document.querySelector('#main');
const header=document.querySelector('#header');
const footer=document.querySelector('#footer');
let shareToken=null, shareState, menuOpen=false, selectedBook=read('book','ismail');
const routeNow=()=>{
  try{return location.hash.startsWith('#/')?location.hash.slice(2).split('/').filter(Boolean).map(decodeURIComponent):[];}
  catch{return [];}
};
const navigate=url=>{
  if(location.hash===url)render();
  else location.hash=url;
};
const nav = first => [
  [t('Книги','Books'),route('books',selectedBook),['books','chapter','']],
  [t('Квизы','Quizzes'),route('quizzes'),['quizzes','play','shared']],
  [t('Древо','Family tree'),route('tree','yaqub','prophets'),['tree','prophets','prophet']],
  [t('Люди','People'),route('women'),['women','person']],
  [t('Сравнить','Compare'),route('compare','cave'),['compare']],
  [t('Мои квизы','My quizzes'),route('editor'),['editor'],'mobile-only'],
  [t('Играть вместе','Play together'),route('room'),['room'],'mobile-only']
].map(([label,url,routes,cls])=>'<a class="'+(cls||'')+'" href="'+url+'" '+(routes.includes(first)?'aria-current="page"':'')+'>'+esc(label)+'</a>').join('');
function navigation(first) {
  const activeRoom=resumeRoom();
  const inRound=first==='room'&&roomInProgress((routeNow()[2]||'').toUpperCase());
  const locale=t('ru','en');
  header.innerHTML='<div class="container header-inner"><a class="brand" href="'+route('home')+'"><span class="brand-mark">'+icon('book',20)+'</span>'+t('Сира','Sira')+'</a>'+
    (inRound?'':'<nav class="header-links '+(menuOpen?'open':'')+'" id="navigation" aria-label="'+t('Разделы сайта','Site sections')+'">'+nav(first)+'</nav>')+
    '<div class="header-actions"><div class="locale" aria-label="'+t('Язык','Language')+'">'+
    ['ru','en'].map(l=>'<button type="button" data-action="language" data-key="'+l+'" aria-pressed="'+(locale===l)+'">'+l.toUpperCase()+'</button>').join('')+'</div>'+
    (inRound?'':'<a class="button compact my-quiz" href="'+route('editor')+'">'+t('Мои квизы','My quizzes')+'</a>'+
    (activeRoom&&activeRoom.phase!=='finished'?'<a class="button primary compact host-nav" href="'+route('room','join',activeRoom.code)+'">'+
      t('Вернуться в игру','Resume game')+'</a>':'<a class="button primary compact host-nav" href="'+route('room')+'">'+t('Играть вместе','Play together')+'</a>')+
    '<button class="button compact icon mobile-menu" type="button" data-action="menu" aria-label="'+t('Меню','Menu')+'" aria-controls="navigation" aria-expanded="'+menuOpen+'">'+icon('menu',18)+'</button>')+'</div></div>';
  footer.hidden=first==='tree'||inRound;
  footer.innerHTML='<div class="container footer-inner"><span>'+t('Сира · Жизнь Пророка ﷺ','Sira · Life of the Prophet ﷺ')+'</span><div class="actions">'+
    '<a href="'+route('prophets')+'">'+t('Все 25 пророков','All 25 prophets')+'</a><a href="'+route('books',selectedBook)+'">'+t('Книги','Books')+'</a></div></div>';
  document.querySelector('.skip').textContent=t('К содержанию','Skip to content');
}
function sharedPage(token) {
  if(token!==shareToken) {
    shareToken=token;shareState=undefined;
    decodeShare(token).then(result=>{if(shareToken===token){shareState=result;if(routeNow()[0]==='shared')render();}})
      .catch(()=>{if(shareToken===token){shareState=null;if(routeNow()[0]==='shared')render();}});
  }
  if(shareState===undefined)return page(heading(t('Открываем квиз','Opening quiz')));
  if(!shareState)return page(heading(t('Квиз не открылся','Quiz could not open'))+
    empty(t('Проверь, полностью ли скопирована ссылка.','Check whether the whole link was copied.')));
  return soloPage(['shared',token],shareState);
}
function render(updateRoute=false) {
  const parts=routeNow(), [first='',a,b]=parts;
  if(updateRoute){
    menuOpen=false;
    if(first!=='room')stopRoom();
    if((first==='books'||first==='chapter')&&['ismail','aivally'].includes(a)){selectedBook=a;save('book',a);}
  }
  disposeCaptcha(main);
  document.documentElement.lang=t('ru','en');
  document.title=t('Сира · Жизнь Пророка ﷺ','Sira · Life of the Prophet ﷺ');
  const body = {
    home:()=>home(selectedBook,questions),
    books:()=>library(a||selectedBook,questions),
    chapter:()=>chapterPage(a,b,questions),
    compare:()=>comparePage(a),
    prophet:()=>prophetPage(a),
    prophets:()=>prophetIndex(),
    tree:()=>treePage(a,b),
    women:()=>womenPage(a),
    person:()=>womanPage(a),
    quizzes:()=>quizCatalog(questions),
    play:()=>soloPage(parts.slice(1),undefined,questions),
    shared:()=>sharedPage(a||''),
    room:()=>roomPage(parts.slice(1)),
    editor:()=>editorPage(a)
  };
  navigation(first);
  main.innerHTML=(Object.hasOwn(body,first)?body[first]:body.home)();
  if(first==='tree')mountTree(main.querySelector('[data-tree]'));
  if(first==='room')monitorRoom(parts.slice(1),()=>{
    const focused=main.contains(document.activeElement)?document.activeElement:null;
    const choice=focused?.dataset.roomChoice!==undefined?focused.dataset.choice:null;
    render();
    if(choice!==null)main.querySelector('[data-room-choice][data-choice="'+choice+'"]:not(:disabled)')?.focus({preventScroll:true});
  });
  decorateQR(main);mountCaptcha(main);
  if(updateRoute){window.scrollTo(0,0);main.focus({preventScroll:true});}
}
async function copy(url) {
  try {
    if(navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
    else {
      const input=document.createElement('textarea');
      input.value=url;input.style.position='fixed';input.style.opacity='0';document.body.append(input);input.select();
      const copied=document.execCommand('copy');input.remove();if(!copied)throw new Error('copy_failed');
    }
    setNotice(t('Ссылка скопирована.','Link copied.'));
  } catch {prompt(t('Скопируй эту ссылку','Copy this link'),url);}
}
document.addEventListener('click',async event=>{
  if(event.target.closest('.skip')){event.preventDefault();main.focus();return;}
  const el=event.target.closest('[data-action]');
  if(!el||el.disabled)return;
  const key=el.dataset.action, first=routeNow()[0];
  if(key==='language') {
    save('language',el.dataset.key);render();
    header.querySelector('[data-action="language"][data-key="'+el.dataset.key+'"]')?.focus();return;
  }
  if(key==='menu'){menuOpen=!menuOpen;navigation(first);header.querySelector('.mobile-menu')?.focus();return;}
  if(key==='jump') {const target=document.getElementById(el.dataset.key);target?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});return;}
  if(key==='copy-url'){await copy(el.dataset.url);return;}
  if(first==='room'){await roomClick(key,el,()=>render());return;}
  if(first==='editor'){await editorClick(key,el,()=>render());return;}
  if((first==='play'||first==='shared')&&soloEvent(key,el)){
    render();
    if(key==='next-question'||key==='repeat'||key==='retry'){
      const title=main.querySelector('h1');title?.setAttribute('tabindex','-1');title?.focus();
    }else if(key==='check-answer')main.querySelector('[data-action="next-question"]')?.focus();
    else if(key==='choose')main.querySelector('.option.selected')?.focus();
    else main.querySelector('[data-action="'+key+'"]')?.focus();
  }
});
main.addEventListener('input',event=>{
  const form=event.target.closest('form[data-form="editor"]');
  if(form)editorInput(form);
});
main.addEventListener('change',async event=>{
  const el=event.target, kind=el.dataset.change, value=el.value;
  if(el.matches('[data-quiz-file]')) {if(await editorImport(el.files[0]))render();return;}
  if(!kind)return;
  if(kind==='episode'){navigate(route('compare',value));return;}
  if(kind==='offline-qr'){navigate(route('room',...value.split('/')));return;}
  const next=editorChange(kind,value);
  if(next)navigate(route('editor',next));
  else if(routeNow()[0]==='editor')render();
});
main.addEventListener('submit',event=>{
  const form=event.target;
  if(!form.dataset.form)return;
  event.preventDefault();
  if(form.dataset.form==='editor'){
    const result=editorSave(form);
    if(result)navigate(route('editor',result));
  }else if(form.dataset.form.startsWith('room-')){
    void roomForm(form,()=>render(),navigate);
  }
});
window.addEventListener('hashchange',()=>render(true));
render(true);
void consumeEmail().then(success=>{if(success){if(routeNow()[0]==='room')render();else navigate(route('room'));}});

