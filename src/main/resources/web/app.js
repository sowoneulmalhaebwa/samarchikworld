'use strict';
const $ = selector => document.querySelector(selector);
const dialog = $('dialog');
const filePreview = location.protocol === 'file:';
const browserPreview = filePreview || location.hostname.endsWith('.github.io');
const key = 'samarchik.world.v1';
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const day = (offset=0, date=Date.now()) => new Date(date + (offset*24+7)*3600000).toISOString().slice(0,10);
const dateAt = value => Date.parse(value + ':00+07:00');
const fmt = (ms, options) => new Date(ms).toLocaleString('en-GB',{timeZone:'Asia/Bangkok', ...options});
const time = ms => fmt(ms,{hour:'2-digit',minute:'2-digit'});
const person = id => peers.find(p=>p.id === id);
const campus = () => campuses[state.campus];
const program = () => campus().programs[state.major];
const sample = field => {
  const ids=peers.filter(p=>p.fields.includes(field)).map(p=>p.id);
  return [0,1].map(i=>({
    id:i+1,field,ids:ids.slice(i*2,i*2+2),title:subjects[field][i],
    start:dateAt(day(i?3:1)+(i?'T14:00':'T16:00')),duration:i?45:60,status:'Upcoming',sample:true
  }));
};
function initial(){
  return {name:'Ant',id:crypto.randomUUID(),guest:true,campus:0,major:0,year:2,
    topics:['Design','Music','Technology'],sessions:sample('computing'),tips:[],chats:{},
    joined:[],dark:false,seen:false,sync:{},unlocked:false};
}
let state=JSON.parse(localStorage.getItem(key)||'null') || initial();
let view='Home', filter='Upcoming', language='All', tab='Matches', toastTimer;
const save=()=>localStorage.setItem(key,JSON.stringify(state));
const avatar=(id,size=42)=>`<span class="face" aria-hidden="true" style="width:${size}px;height:${size}px;background-position:${id%3*50}% ${Math.floor(id/3)*50}%"></span>`;
const btn=(act,label,cls='',aria='')=>`<button type="button" class="${cls}" data-act="${act}" ${aria?`aria-label="${esc(aria)}"`:''}>${label}</button>`;
const link=(url,label)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ${icon('link',16)}</a>`;
const field=(label,control)=>`<label>${label}${control}</label>`;
const options=(values,index)=>values.map((v,i)=>`<option value="${i}" ${i===index?'selected':''}>${v}</option>`).join('');
const tag=s=>`<span class="tag">${s}</span>`;
const stack=ids=>`<span class="stack">${[0,...ids].map(id=>avatar(id,30)).join('')}</span>`;
const pastSessions=()=>state.sessions.filter(s=>s.status!=='Upcoming');
const wins=()=>pastSessions().filter(s=>s.status==='Completed');
const progress=()=>wins().filter(s=>day(0,s.ended)>=day(-6)).length;
function streak(){
  const days=new Set(wins().map(s=>day(0,s.ended)));
  const last=days.has(day())?0:-1;
  let n=0;
  while(days.has(day(last-n))) n++;
  return n;
}
function toast(text){
  clearTimeout(toastTimer);
  $('#toast').textContent=text;
  toastTimer=setTimeout(()=>$('#toast').textContent='',3400);
}
async function api(action,body){
  if(browserPreview){
    if(action==='account')return {id:state.id,name:body.name};
    if(action==='matches')return ranked();
    if(action==='schedule')return {start:dateAt(body.when)};
    if(action==='finish')return {status:body.issue==='none'?'Completed':'Flagged'};
  }
  const r=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok)throw Error('The server could not validate this change. Check the details and try again.');
  return r.json();
}
const shared=p=>p.topics.filter(t=>state.topics.includes(t));
const ranked=()=>[...peers].sort((a,b)=>shared(b).length-shared(a).length).map(p=>p.id);
let order=ranked();
async function rank(){
  const topics=state.topics;
  const ids=await api('matches',{topics});
  if(topics===state.topics)order=ids;
}
function modal(title,body,tip=''){
  let hint='';
  if(tip && !state.tips.includes(tip)){
    state.tips.push(tip);save();
    hint=`<aside>${icon('spark')}${tip}${btn('dismiss',icon('close',16),'bare','Dismiss tip')}</aside>`;
  }
  dialog.innerHTML=`<div class="head"><h2 id="title">${title}</h2>${btn('close',icon('close'),'circle','Close')}</div>${hint}${body}`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  dialog.querySelector('button').focus({preventScroll:true});
}
function done(text){dialog.close();render();toast(text)}
const head=(ic,title,action='',label='View all')=>`<div class="head"><h2>${icon(ic,23)} ${title}</h2>${action?btn(action,label+' '+icon('arrow',16),'bare'):''}</div>`;
const upcoming=()=>state.sessions.filter(s=>s.status==='Upcoming').sort((a,b)=>a.start-b.start);
function sessionRow(s){
  const d=`<span class="date"><small>${fmt(s.start,{month:'short'})}</small>${fmt(s.start,{day:'2-digit'})}</span>`;
  const today=day(0,s.start);
  const when=today===day()?'Today':today===day(1)?'Tomorrow':fmt(s.start,{weekday:'short'});
  const times=`${when} · ${time(s.start)} – ${time(s.start+s.duration*60000)} ICT`;
  return btn('session:'+s.id,`${d}<span class="grow"><b>${esc(s.title)}</b><span class="sub">${icon('clock',14)} ${times}</span></span>${s.status==='Upcoming'?stack(s.ids):tag(s.status)}${icon('next',17)}`,'row session');
}
function matchRow(p){
  return `<div class="row match">
    ${btn('peer:'+p.id,`${avatar(p.id,50)}<span class="grow"><b>${p.name} <span class="flag">${p.flag}</span></b><span class="sub">${p.language} ${icon('exchange',14)} Thai</span></span>`,'bare grow')}
    ${btn('chat:'+p.id,icon('chat',20),'circle','Message '+p.name)}
  </div>`;
}
function eventRow(i){
  const event=campus().activities[i];
  return btn('event:'+i,`<span class="tile">${icon(i?'people':'globe',24)}</span><span class="grow"><b>${event[0]}</b><span class="sub">${event[1]}</span></span>${state.joined.includes(i)?tag('Joined'):icon('next',17)}`,'row');
}
function activity(){
  return `<section>${head('campus','Campus life','go:Campus','Explore')}<div class="panel">${eventRow(0)+eventRow(1)}</div></section>`;
}
function goal(){
  const n=progress();
  return `<section>${head('goal','Study progress','leaders','Leaderboard')}<div class="panel goals">
    <div class="ring" style="--angle:${Math.min(360,n*120)}deg"><strong>${n}/3</strong></div>
    <div><b>Weekly goal</b><p>${n>=3?'Goal reached!':(3-n)+' more COIL session'+(n===2?'':'s')+' to go'}</p><b>${streak()}-day streak</b></div>
  </div></section>`;
}
function home(){
  const list=upcoming();
  return `<section class="hero">
    ${btn('setup',icon('cap')+' '+campus().name+' '+icon('down',15),'school')}
    <h1>Sawasdee, ${esc(state.name)}!</h1>
    <p>${list.length?`You have <strong>${list.length} upcoming COIL session${list.length===1?'':'s'}</strong>.`:'Ready to plan your next study session?'}</p>
    <div class="actions">${btn('new',icon('plus')+' New session','primary')}${btn('go:Exchange',icon('people')+' Find a partner','secondary')}</div>
  </section>
  <div class="columns"><div>
  <section>${head('calendar','Upcoming sessions','go:Sessions')}<div class="panel">${list.slice(0,2).map(sessionRow).join('')||empty('No sessions yet. Invite two study partners to get started.')}</div></section>
  ${activity()}</div><div>
  <section>${head('spark','Exchange matches','go:Exchange')}<div class="panel">${order.slice(0,3).map(id=>matchRow(person(id))).join('')}</div></section>
  ${goal()}</div></div>`;
}
const empty=s=>`<p class="empty">${s}</p>`;
const tabs=(items,current,prefix)=>`<div class="tabs">${items.map(s=>btn(prefix+':'+s,s,s===current?'selected':'')).join('')}</div>`;
function sessions(){
  const rows=filter==='Upcoming'?upcoming():pastSessions().reverse();
  return `<div class="head"><h1>COIL sessions</h1>${btn('new',icon('plus')+' New session','primary')}</div>
    <p>Collaborative Online International Learning · All times in Bangkok (ICT)</p>
    ${tabs(['Upcoming','History'],filter,'filter')}
    <div class="panel">${rows.map(sessionRow).join('')||empty(filter==='History'?'Finished sessions will appear here.':'Your schedule is clear.')}</div>`;
}
function exchange(){
  const matches=tab==='Matches';
  const rows=order.map(person).filter(p=>matches?(language==='All'||language===p.language):state.chats[p.id]);
  return `<h1>Language exchange</h1><p>Practice Thai together and learn a partner’s language. Demo matches are ranked by shared interests.</p>
  <div class="head">${tabs(['Matches','Messages'],tab,'tab')}
  ${matches?`<select aria-label="Language" id="language">${['All',...peers.map(p=>p.language)].map(l=>`<option value="${l}" ${l===language?'selected':''}>${l==='All'?'All languages':l}</option>`).join('')}</select>`:''}</div>
  <div class="cards">${rows.map(p=>`<article class="panel">${matchRow(p)}
    <p>${matches?p.school:esc(state.chats[p.id].at(-1))}</p>
    ${matches?p.topics.map(t=>tag((state.topics.includes(t)?'✓ ':'')+t)).join(''):''}</article>`).join('')||empty('Open a match and send your first message.')}</div>`;
}
function campusPage(){
  return `<div class="head"><h1>${campus().name}</h1>${btn('setup','Change campus')}</div>
    <p>${program()[0]} · ${program()[1]} · ${program()[2]} program</p>
    <div class="columns"><div>${head('cap','Program directory')}<div class="panel">
    ${campus().programs.map(([name,dept,track,,url])=>`<div class="row"><div class="grow"><b>${name}</b><span class="sub">${dept} · ${track}</span></div>${link(url,'Official site')}</div>`).join('')}</div>
    ${head('globe','Student resources')}<div class="panel">${campus().resources.map(([title,url])=>`<div class="row">${link(url,title)}</div>`).join('')}</div></div>
    <div>${head('people','Demo activities')}<div class="panel">${eventRow(0)+eventRow(1)}</div>${goal()}</div></div>`;
}
function render(){
  for(const s of state.sessions){
    if(s.status==='Upcoming' && s.start+s.duration*60000 < Date.now())s.status='Missed';
  }
  save();
  document.documentElement.classList.toggle('night',state.dark);
  $('header').innerHTML=`<div class="wrap">
  ${btn('go:Home',brand,'brand')}
  <nav>${['Home','Sessions','Exchange','Campus'].map((v,i)=>btn('go:'+v,icon(['home','calendar','exchange','campus'][i],18)+v,view===v?'active':'')).join('')}</nav>
  <div class="tools">${btn('theme',icon(state.dark?'sun':'moon'),'plain','Switch theme')}${btn('alerts',icon('bell'),'plain '+(!state.seen?'dot':''),'Notifications')}
  ${btn('profile',avatar(0,38)+icon('down',15),'plain','My profile')}</div></div>`;
  $('main').innerHTML=({Home:home,Sessions:sessions,Exchange:exchange,Campus:campusPage})[view]();
  $('footer').innerHTML=`<span>${state.guest?'Guest demo':'Demo account'} · Fictional students & activities · ${browserPreview?'Browser preview':'Kotlin demo'}</span>${btn('setup',state.guest?'Try campus sign-in':'Edit profile','bare')}${btn('reset','Reset demo','bare')}`;
}
function go(name){
  dialog.close();view=name;filter='Upcoming';tab='Matches';language='All';render();window.scrollTo(0,0);
}
function profile(){
  modal('Public profile',`<div class="identity">${avatar(0,76)}<div><h2>${esc(state.name)} 🇹🇭</h2>
    <p>${campus().name} · Year ${state.year}<br>${program()[0]} · ${program()[1]}</p></div></div>
    ${state.topics.map(tag).join('')}<p>${wins().length} completed sessions · ${streak()}-day streak</p>
    <div class="actions">${btn('setup','Edit profile','primary')}${btn('perks','Invites & perks')}</div>
    <p class="note">${state.guest?'Guest preview':'Demo account'} · Visible only on this device.</p>`,'Here’s how other students would see you.');
}
function setup(){
  modal('Choose your campus',`<p>Try a school login with a sample student account. No credentials needed.</p>
    ${campuses.map((c,i)=>btn('school:'+i,`${icon('campus')}<span><b>${c.name}</b><span class="sub">demo@${c.domain}</span></span>${icon('next',16)}`,'choice')).join('')}
    ${btn('guest','Continue as guest','bare')}`);
}
function vibe(idx){
  const c=campuses[idx];
  const m=idx===state.campus?state.major:0;
  modal('Quick vibe check',`<p>${c.name} · Demo sign-in</p><form id="account" data-campus="${idx}">
    ${field('Nickname',`<input name="name" value="${esc(state.name)}" maxlength="28" required>`)}
    <fieldset><legend>Academic year</legend>${[1,2,3,4].map(y=>pick('year',y,'Year '+y,state.year===y)).join('')}</fieldset>
    <fieldset><legend>Program</legend>${c.programs.map(([name,unit,track],i)=>pick('major',i,`${name} · ${unit} · ${track}`,m===i)).join('')}</fieldset>
    <fieldset><legend>Choose up to three interests</legend>${[...new Set(peers.flatMap(p=>p.topics))].map(t=>pick('topics',t,t,state.topics.includes(t),'checkbox')).join('')}</fieldset>
    <p class="note">Changing study fields refreshes sample sessions. Your own sessions stay saved.</p>
    <button class="primary">Save profile</button></form>`);
}
function pick(name,value,label,checked,type='radio'){
  return `<label class="pick"><input type="${type}" name="${name}" value="${value}" ${checked?'checked':''}>${label}</label>`;
}
function perks(){
  const referral=(filePreview?'':location.href.split('#')[0])+'#invite='+state.id;
  modal('Invites & perks',`<p>${state.unlocked?'Both demo accounts unlocked extra conversation prompts.':'Simulate a friend joining to unlock extra conversation prompts for both accounts.'}</p>
  <p class="note">${filePreview?'Append this code to the preview address.':browserPreview?'This link opens the public demo. Each browser keeps its own progress.':'This demo link works only on a device running the local server.'}</p><input aria-label="Demo link"  readonly value="${esc(referral)}">
  <div class="actions">${btn('copy','Copy demo link')}${state.unlocked?'':btn('accept','Simulate acceptance','primary')}</div>
  <h3>Connection previews</h3><p class="note">Only the switches are saved. No external accounts or contacts are accessed.</p>
  ${['LMS schedule','Social profile','Phone contacts'].map((s,i)=>btn('sync:'+i,s+' · '+(state.sync[i]?'On':'Off'),'choice')).join('')}`);
}
function planner(){
  const fieldKey=program()[3];
  const group=peers.filter(p=>p.fields.includes(fieldKey));
  modal('New COIL session',`<form id="schedule">
    <p>${program()[0]} · ${program()[1]} · ${campus().name}</p>
    ${field('Course or topic',`<input name="title" required maxlength="72" list="courses" value="${subjects[fieldKey][2]}"><datalist id="courses">${subjects[fieldKey].map(t=>`<option>${t}</option>`).join('')}</datalist>`)}
    <div class="split">${field('Date · Bangkok',`<input type="date" name="day" required min="${day()}" value="${day(1)}">`)}
    ${field('Time (ICT)','<input type="time" name="time" required value="10:00">')}
    ${field('Duration','<select name="duration"><option value="30">30 min</option><option value="45">45 min</option><option value="60" selected>60 min</option></select>')}</div>
    <fieldset><legend>Choose at least two ${fieldKey} partners abroad</legend>
    ${group.map((p,i)=>pick('ids',p.id,avatar(p.id,27)+p.name+' '+p.flag,i<2,'checkbox')).join('')}</fieldset>
    <p class="note">These fictional classmates attend different universities. No invitations are sent.</p>
    <button class="primary">Schedule session</button>
  </form>`,'COIL brings your course together with students abroad.');
}
const findSession=id=>state.sessions.find(s=>s.id===id);
function session(id){
  const s=findSession(id);
  const open=s.status==='Upcoming';
  modal(open?'Session details':s.status,`<h3>${esc(s.title)}</h3>
  <p>${fmt(s.start,{dateStyle:'medium'})} · ${time(s.start)} ICT · ${s.duration} min</p>
  <div class="row">${avatar(0)}<span><b>${esc(state.name)} 🇹🇭</b><span class="sub">${s.school||campus().name}</span></span></div>
  ${s.ids.map(i=>{const p=person(i);return `<div class="row">${avatar(i)}<span><b>${p.name} ${p.flag}</b><span class="sub">${p.school}</span></span></div>`}).join('')}
  ${open?`<div class="actions">${btn('start:'+id,'Start demo now','primary')}${btn('calendar:'+id,'Add to calendar')+btn('cancel:'+id,'Cancel session','bare')}</div>`:`<p>${s.status==='Missed'?'Session time passed.':s.issue==='none'?'No major issues reported.':'Demo issue · '+s.issue}</p><p>${esc(s.notes||"")}</p>`}`);
}
function room(id){
  const s=findSession(id);
  modal('COIL study room',`<h3>${esc(s.title)}</h3>${stack(s.ids)}
  <p>Demo room · ${s.ids.length+1} participants · ${s.duration} min planned</p>
  <aside>${icon('globe')} Compare one example from each country. What surprised your group?</aside>
  <form id="finish" data-id="${id}">
  ${field('Study notes','<textarea name="notes" maxlength="750" placeholder="What did you learn?"></textarea>')}
  ${field('Any major issues?','<select name="issue"><option value="none">No major issues</option><option value="technical">Technical problem</option><option value="conduct">Conduct concern</option></select>')}
  <p class="note">Reports are recorded locally in session history. No moderator is contacted.</p>
  <button class="primary">Finish session</button></form>`);
}
function peer(id){
  const p=person(id);
  modal('Exchange partner',`<div class="identity">${avatar(id,72)}<div><h2>${p.name} ${p.flag}</h2><p>${p.school} · ${p.country}</p></div></div>
    ${p.topics.map(tag).join('')}<p>${p.language} ↔ Thai</p>
    <p>${shared(p).length?'You both like '+shared(p).join(' and ')+'.':'Try a new interest together.'}</p>
    ${btn('chat:'+id,'Start a conversation','primary')}`);
}
function chat(id){
  const p=person(id);
  const lines=state.chats[id]||[];
  modal(p.name+' '+p.flag,`<p>${p.language} ↔ Thai · Simulated replies</p>
  <div class="chat"><p>${esc(p.hello)}</p>${lines.map((l,i)=>`<p class="${i%2?'':'mine'}">${esc(l)}</p>`).join('')}</div>
  <div class="actions">${btn('prompt:'+id,'Suggest a question','bare')}</div>
  <form id="message" data-id="${id}"><div class="compose"><input aria-label="Message" name="text" maxlength="400" placeholder="Write a message…" required><button class="primary" aria-label="Send">${icon('send')}</button></div></form>`,'Break the ice with a question about campus life.');
  $('.chat').scrollTop=$('.chat').scrollHeight;
  $('.compose input').focus();
}
function leaderboard(){
  const rows=[['Mali',5],['Beam',3],['Nok',1],[esc(state.name)+' (you)',progress()]].sort((a,b)=>b[1]-a[1]);
  modal('Campus leaderboard',`<p>${campus().name} · Sessions in the last 7 days · Demo</p>${rows.map(([name,n],i)=>`<div class="row"><b class="grow">${i+1}. ${name}</b>${n}</div>`).join('')}`);
}
function eventDetails(i){
  const [title,place,desc]=campus().activities[i];
  modal(title,`<p>${place} · Demo activity</p><p>${desc}</p>${btn('join:'+i,state.joined.includes(i)?'Leave activity':'Join activity','primary')}`);
}
function error(message){
  if(!dialog.open)return toast(message);
  dialog.querySelector('.error')?.remove();
  const el=document.createElement('p');
  el.className='error';el.role='alert';el.textContent=message;
  dialog.append(el);el.scrollIntoView({block:'nearest'});
}
document.addEventListener('submit',async e=>{
  e.preventDefault();
  const form=e.target, data=new FormData(form), id=Number(form.dataset.id);
  const values=Object.fromEntries(data);
  e.submitter.disabled=true;
  try{
    if(form.id==='account'){
      const idx=Number(form.dataset.campus), topics=data.getAll('topics'), name=values.name.trim();
      if(!name || !topics.length || topics.length>3)return error('Enter a nickname and pick one to three interests.');
      const account=await api('account',{name,domain:campuses[idx].domain});
      const fieldBefore=program()[3];
      if(idx!==state.campus)state.joined=[];
      Object.assign(state,{name:account.name,id:state.guest?account.id:state.id,campus:idx,major:+values.major,year:+values.year,topics,guest:false});
      if(fieldBefore!==program()[3])state.sessions=[...state.sessions.filter(s=>!s.sample || s.status!=='Upcoming'),...sample(program()[3]).map(s=>({...s,id:Date.now()+s.id}))];
      order=ranked();done('Profile saved');await rank();render();
    }
    if(form.id==='schedule'){
      const ids=data.getAll('ids').map(Number),when=values.day+'T'+values.time,title=values.title.trim();
      if(!title||ids.length<2||!(dateAt(when)>Date.now()))return error('Add a topic, a future Bangkok time and at least two partners.');
      const info={ids,title,field:program()[3]};
      const {start}=await api('schedule',{...info,when});
      state.sessions.push({...info,id:Date.now(),start,school:campus().name,duration:+values.duration,status:'Upcoming'});
      go('Sessions');toast('Session scheduled');
    }
    if(form.id==='finish'){
      const s=findSession(id);
      const {status}=await api('finish',{field:s.field,ids:s.ids,issue:values.issue});
      Object.assign(s,{status,notes:values.notes,issue:values.issue,ended:Date.now()});
      filter='History';view='Sessions';render();
      modal(status==='Completed'?'Session complete!':'Session flagged',`${stack(s.ids)}<p>${status==='Completed'?'Your group finished without major issues. Your weekly goal has been updated.':'Saved locally for review. This session does not count toward your goal.'}</p>${btn('close','View history','primary')}`);
    }
    if(form.id==='message'){
      if(!values.text.trim())return error('Write a message first.');
      const lines=state.chats[id]??=[];
      const reply=['Thanks for sharing! How would you say that in Thai?','I’ll practice that. Want to exchange campus traditions next?','What do students usually do after class?'][lines.length/2%3];
      lines.push(values.text.trim(),reply);render();chat(id);
    }
  }catch(err){error(err.message)}finally{e.submitter.disabled=false}
});
document.addEventListener('change',e=>{
  if(e.target.id==='language'){language=e.target.value;render()}
});
document.addEventListener('click',async e=>{
  const button=e.target.closest('[data-act]');
  if(!button)return;
  const [act,value]=button.dataset.act.split(':');
  const id=Number(value);
  switch(act){
    case 'go':go(value);break;
    case 'tab':tab=value;render();break;
    case 'filter':filter=value;render();break;
    case 'close':dialog.close();break;
    case 'dismiss':button.closest('aside').remove();break;
    case 'theme':state.dark=!state.dark;render();break;
    case 'profile':profile();break;
    case 'setup':setup();break;
    case 'school':vibe(id);break;
    case 'guest':state.guest=true;done('Browsing as a guest');break;
    case 'perks':perks();break;
    case 'sync':state.sync[id]=!state.sync[id];save();perks();break;
    case 'copy':
      try{await navigator.clipboard.writeText(dialog.querySelector('input').value);button.textContent='Copied'}
      catch{dialog.querySelector('input').select();button.textContent='Select & copy'}
      break;
    case 'accept':state.unlocked=true;save();perks();break;
    case 'new':planner();break;
    case 'session':session(id);break;
    case 'start':room(id);break;
    case 'calendar':downloadCalendar(findSession(id));break;
    case 'cancel':modal('Cancel this session?',`<p>${esc(findSession(id).title)} will be removed from your demo schedule.</p>${btn('remove:'+id,'Confirm cancellation','primary')}`);break;
    case 'remove':state.sessions=state.sessions.filter(s=>s.id!==id);done('Session canceled');break;
    case 'peer':peer(id);break;
    case 'chat':chat(id);break;
    case 'prompt':{
      const prompts=['What’s a typical lunch at your university?','How do you greet a new friend?',...(state.unlocked?['Which local festival would you take me to?','What does your name mean?']:[])];
      const input=$('.compose input');
      input.value=prompts[(prompts.indexOf(input.value)+1)%prompts.length];input.focus();break;
    }
    case 'event':eventDetails(id);break;
    case 'join':
      if(state.joined.includes(id)){state.joined=state.joined.filter(i=>i!==id);done('Left activity')}
      else{state.joined.push(id);done('Joined demo activity')}
      break;
    case 'leaders':leaderboard();break;
    case 'alerts':state.seen=true;render();modal('Notifications',upcoming().map(sessionRow).join('')||empty('No upcoming sessions.'));break;
    case 'reset':modal('Reset this demo?',`<p>This clears this browser’s profile, conversations, sessions and preferences.</p>${btn('clear','Reset everything','primary')}`);break;
    case 'clear':state=initial();order=ranked();go('Home');break;
  }
});
render();
rank().then(render).catch(()=>toast('Matching service unavailable. Showing local suggestions.'));
if(/^#invite=[a-f0-9-]{36}$/.test(location.hash)){
  modal('Study together',`<p>Preview a friend’s invite and unlock extra conversation prompts locally.</p>${btn('accept','Accept demo invite','primary')}`);
  historyReplace();
}
function historyReplace(){window.history.replaceState(null,'',location.href.split('#')[0])}

function downloadCalendar(s){
  const stamp=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
  const text=s.title.replace(/[\\,;]/g,c=>'\\'+c).replace(/[\r\n]/g,' ');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Samarchik World//COIL Demo//EN',
    'BEGIN:VEVENT','UID:'+state.id+'-'+s.id+'@samarchik.invalid','DTSTAMP:'+stamp(Date.now()),
    'DTSTART:'+stamp(s.start),'DTEND:'+stamp(s.start+s.duration*60000),
    'SUMMARY:COIL demo - '+text,'DESCRIPTION:Practice session with simulated participants.',
    'END:VEVENT','END:VCALENDAR',''];
  const contents=lines.map(line=>{
    let bytes=0,folded='';
    for(const char of line){
      const size=new TextEncoder().encode(char).length;
      if(bytes+size>75){folded+='\r\n ';bytes=1}
      folded+=char;bytes+=size;
    }
    return folded;
  }).join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([contents],{type:'text/calendar;charset=utf-8'}));
  a.download='samarchik-coil.ics';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
