/* Topperthenics: plan your own calisthenics week. data stays on this phone. */
var D=['mon','tue','wed','thu','fri','sat','sun'],DN=['monday','tuesday','wednesday','thursday','friday','saturday','sunday'],K='topperthenics-v1',
S=mig(load()),tab='week',wk=0,clip=[],sel=wd(new Date()),dir=0,ed=null,rest=null,hold=null,fresh=-1,lastMood='',now0=new Date(),mo={y:now0.getFullYear(),m:now0.getMonth()},pick='',added=-1;
function load(){try{var s=JSON.parse(localStorage.getItem(K));if(s&&s.sched)return s}catch(e){}var o={};D.forEach(function(d){o[d]=[]});return{sched:o,log:{},theme:'auto'}}
function mig(s){if(!s.vers)s.vers=[{from:'0000-00-00',sched:copy(s.sched)}];if(!s.once)s.once={};return s}
function copy(o){return JSON.parse(JSON.stringify(o))}
function schedAt(k){var v=S.vers,r=v[0].sched,i;for(i=0;i<v.length;i++)if(v[i].from<=k)r=v[i].sched;return r}
/* a day with a record (already past, or started) is never rewritten by a plan edit */
function begun(k){var L=S.log[k];return!!(L&&(L.fin||Object.keys(L.done).length))}
function locked(k){return k<ds(new Date())||begun(k)}
function has(l,id){return l.some(function(x){return x.id===id})}
/* put x in list l (or take it out). without add, a list that lacks x stays as it is */
function put(l,x,del,add){if(del)return l.filter(function(y){return y.id!==x.id});
 if(!has(l,x.id))return add?l.concat([copy(x)]):l;return l.map(function(y){return y.id===x.id?copy(x):y})}
/* scope 'once' changes one date, 'all' changes that weekday from the date on (from a week later if the date is locked) */
function change(k,x,del,scope){var date=new Date(k+'T12:00:00'),day=D[wd(date)],lk=locked(k),v=S.vers,i,at=0,f,isNew;
 if(scope==='once'){if(lk)return;S.once[k]=put(copy(exOf(date)),x,del,true)}
 else{f=lk?ds(addDays(date,7)):k;isNew=!has(schedAt(f)[day],x.id);
  for(i=0;i<v.length;i++)if(v[i].from<=f)at=i;
  if(v[at].from!==f)v.splice(++at,0,{from:f,sched:copy(v[at-1].sched)});
  for(i=at;i<v.length;i++)v[i].sched[day]=put(v[i].sched[day],x,del,isNew);
  Object.keys(S.once).forEach(function(o){if(o>=f&&wd(new Date(o+'T12:00:00'))===wd(date))S.once[o]=put(S.once[o],x,del,isNew||o===f)});
  S.sched=copy(v[v.length-1].sched)}
 if(!lk)delete S.log[k];save()}
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
function ds(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function wd(d){return(d.getDay()+6)%7}
function uid(){return Math.random().toString(36).slice(2,9)}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
function $(s){return document.querySelector(s)}
function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove('on')},2400)}
function monday(d){var m=new Date(d);m.setDate(m.getDate()-wd(m));return m}
function addDays(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x}
function past(k){return k<ds(new Date())}
/* correct the record of one past date. n: sets done, null means all of them. filling a rest day counts as a finished workout */
function fix(k,x,del,n){var L=snap(new Date(k+'T12:00:00')),was=L.ex.length;L.ex=put(L.ex,x,del,true);
 if(del)delete L.done[x.id];else L.done[x.id]=n==null?x.sets:Math.min(n,x.sets);
 if(!was)L.fin=true;if(!L.ex.length)L.fin=false;save()}
function apply(scope){var q=ed.ask,k=ed.k,lk=locked(k),d=new Date(k+'T12:00:00');
 (q.xs||[q.x]).forEach(function(y){if(scope==='day')fix(k,y,q.del,q.done);else change(k,y,q.del,scope)});
 if(ed.i<0&&(!lk||scope==='day'))added=exOf(d).length-1;ed=null;showSheet();render();if(lk)toast(scope==='day'?'record saved':'saved from '+short(addDays(d,7))+' on')}
/* past weeks change the record at once, everything else asks first */
function confirmEdit(){if(ed.ask.only||(wk<0&&past(ed.k)))apply('day');else showSheet()}
function exOf(date){var k=ds(date),L=S.log[k];return L?L.ex:S.once[k]||schedAt(k)[D[wd(date)]]}
function viewMon(){return addDays(monday(new Date()),wk*7)}
function selKey(){return ds(addDays(viewMon(),sel))}
function short(d){var o={month:'short',day:'numeric'};if(d.getFullYear()!==new Date().getFullYear())o.year='numeric';return d.toLocaleDateString('en-US',o)}
function weekName(){var m=viewMon();return wk===0?'this week':wk===1?'next week':wk===-1?'last week':short(m).split(',')[0]+' to '+short(addDays(m,6))}
function planned(date){return exOf(date).length>0}
function fin(date){var L=S.log[ds(date)];return!!(L&&L.fin)}
function weekStat(mon){var m=mon||monday(new Date()),p=0,f=0,i,d;for(i=0;i<7;i++){d=addDays(m,i);if(planned(d)){p++;if(fin(d))f++}}return{p:p,f:f}}
function streak(){var n=0,d=new Date(),i;for(i=0;i<400;i++){if(planned(d)){if(fin(d))n++;else if(i>0)break}d=addDays(d,-1)}return n}
function mood(){var w=weekStat();if(!planned(new Date()))return'rested';if(w.p&&w.f>=w.p)return'champion';if(w.p&&w.f/w.p>=.66)return'pumped';return'ready'}
function stats(){var sets=0,f=0,wk={},full=false;
 Object.keys(S.log).forEach(function(k){var L=S.log[k];Object.keys(L.done).forEach(function(i){sets+=L.done[i]});if(L.fin){f++;var d=new Date(k+'T12:00:00'),mk=ds(monday(d));wk[mk]=(wk[mk]||0)+1}});
 Object.keys(wk).forEach(function(k){var m=new Date(k+'T12:00:00'),n=0,i;for(i=0;i<7;i++)if(planned(addDays(m,i)))n++;if(n&&wk[k]>=n)full=true});return{sets:sets,fin:f,full:full}}
function badges(){var s=stats();return[['sneakers','first set',s.sets>=1,'plain'],['pull-up bar','5 workouts',s.fin>=5,'ready'],['parallettes','10 workouts',s.fin>=10,'rested'],['handstand','a full week',s.full,'champion']]}
function ring(p,txt,sz,id){var c=2*Math.PI*26;return'<svg class="ring" viewBox="0 0 64 64" width="'+sz+'"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--line)" stroke-width="5"/><circle '+(id?'id="rr" ':'')+'cx="32" cy="32" r="26" fill="none" stroke="var(--acc)" stroke-width="5" stroke-linecap="round" stroke-dasharray="'+(c*p).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 32 32)"/><text '+(id?'id="rt" ':'')+'x="32" y="38" text-anchor="middle" fill="var(--fg)" font-size="17">'+txt+'</text></svg>'}
function spec(e){return e.sets+' sets x '+(e.mode==='hold'?e.secs+'s hold':e.reps+' reps')+', rest '+e.rest+'s'}
var IC={week:'<path d="M4 6h16M4 12h16M4 18h16"/>',today:'<path d="M8 5v14l11-7z"/>',month:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>'};
function head(){return'<div class="top"><h1>topperthenics</h1><div class="sub">one set at a time</div></div>'}
function weekView(){var mon=viewMon(),w=weekStat(mon),m=mood(),h,i,d,st,list,L,pa;
 h=head()+'<div class="card"><div class="hero">'+mascot(m==='ready'||m==='pumped'||m==='champion'?m:'rested',m==='rested'?72:84,'bob')+'<div style="flex:1"><div class="lbl">'+weekName()+'</div><div class="big num">'+w.f+' of '+w.p+'</div><div class="sub">'+(w.p?(w.f>=w.p?'every workout done. champion!':wk<0?'that week is over.':wk>0?w.p+' planned.':(w.p-w.f)+' to go this week.'):wk<0?'nothing was planned.':'add your first exercise below.')+'</div></div>'+ring(w.p?w.f/w.p:0,w.f+'/'+w.p,56)+'</div></div><div class="row wnav"><button data-a="wprev" aria-label="previous week">&lt;</button><button class="wn" data-a="wnow" aria-label="'+weekName()+(wk?', go back to this week':'')+'">'+weekName()+'</button><button data-a="wnext" aria-label="next week">&gt;</button></div><div class="strip">';
 for(i=0;i<7;i++){d=addDays(mon,i);st=fin(d)?'done':planned(d)?'plan':'rest';h+='<button class="dd'+(i===sel?' on':'')+'" data-a="day" data-i="'+i+'"><small>'+D[i][0]+'</small><b>'+d.getDate()+'</b><i class="'+st+'"></i></button>'}
 d=addDays(mon,sel);list=exOf(d);L=S.log[ds(d)];pa=past(ds(d));
 h+='</div><div class="card '+(dir>0?'slide-l':dir<0?'slide-r':'')+'"><div class="row"><h3>'+DN[sel]+'</h3><span class="sub">'+list.length+' exercise'+(list.length===1?'':'s')+'</span></div>';
 h+=list.length?list.map(function(x,j){return'<button class="ex'+(j===added?' pop':'')+'" data-a="edit" data-i="'+j+'"><span><b>'+esc(x.name)+'</b><small>'+spec(x)+'</small>'+(x.note?'<div class="nt">'+esc(x.note)+'</div>':'')+'</span>'+(pa?'<span class="num">'+(L&&L.done[x.id]||0)+'/'+x.sets+'</span>':'')+'<span class="sub">edit</span></button>'}).join(''):'<div class="empty">rest day.'+(pa?' add what you did to record it.':' add exercises to make it a workout day.')+'</div>';
 return h+'<div class="btns">'+(pa&&list.length?'<button'+(L&&L.fin?'':' class="sel"')+' data-a="mark">'+(L&&L.fin?'mark not done':'mark workout done')+'</button>':'')+'<button'+(pa&&list.length?'':' class="sel"')+' data-a="add">+ add exercise</button>'+(list.length?'<button data-a="copyday">copy day</button>':'')+(clip.length?'<button data-a="paste">paste '+clip.length+'</button>':'')+'</div></div>'}
function todayView(){var t=new Date(),T=ds(t),ex=exOf(t),L=S.log[T]||{done:{},fin:false},h=head(),cur=-1,i,e,tot=0,dn=0,m=mood();
 if(!ex.length)return h+'<div class="card today">'+mascot('rested',130,'bob')+'<h2>rest day</h2><div class="sub">stretch, walk, drink water.</div><div class="btns" style="justify-content:center"><button class="sel" data-a="plantoday">plan a workout today</button></div></div>';
 ex.forEach(function(x,j){var d=L.done[x.id]||0;tot+=x.sets;dn+=d;if(cur<0&&d<x.sets)cur=j});
 h+='<div class="row" style="margin-bottom:16px"><span class="lbl">'+DN[wd(t)]+', '+t.toLocaleDateString('en-US',{month:'long',day:'numeric'})+'</span><span class="sub">'+dn+' of '+tot+' sets</span></div>';
 if(L.fin)h+='<div class="card today">'+mascot('champion',150,'jump')+'<h2>workout done</h2><div class="sub">see you at the next one.</div></div>';
 else if(cur<0)h+='<div class="card today">'+mascot('pumped',140,'bob')+'<h2>all sets done</h2><div class="sub">finish to save today.</div><div class="btns" style="justify-content:center"><button class="sel" data-a="finish">finish workout</button></div></div>';
 else{e=ex[cur];var n=L.done[e.id]||0,dots='',k;
  for(k=0;k<e.sets;k++)dots+='<span class="sd'+(k<n?' on':'')+(k===n?' now':'')+(k===fresh&&fresh<n?' fresh':'')+'">'+(k<n?'<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M3 9l4 4 8-8"/></svg>':'')+(k===fresh&&k<n?'<i style="--n:0"></i><i style="--n:1"></i><i style="--n:2"></i><i style="--n:3"></i><i style="--n:4"></i><i style="--n:5"></i>':'')+'</span>';
  h+='<div class="card today">'+mascot(m==='rested'?'ready':m,140,'bob')+'<h2>'+esc(e.name)+'</h2><div class="sub">set '+(n+1)+' of '+e.sets+', '+(e.mode==='hold'?e.secs+'s hold':e.reps+' reps')+', rest '+e.rest+'s</div>'+(e.note?'<div class="nt">'+esc(e.note)+'</div>':'')+'<div class="sets">'+dots+'</div>';
  if(rest)h+='<div class="hero" style="justify-content:center">'+ring(1,'0','72',1)+'<button data-a="skiprest">skip rest</button></div>';
  else if(hold)h+='<div class="hero" style="justify-content:center">'+ring(1,'0','72',1)+'<button data-a="cancelhold">cancel</button></div>';
  else h+='<div class="btns" style="justify-content:center"><button class="sel" data-a="'+(e.mode==='hold'?'starthold':'logset')+'">'+(e.mode==='hold'?'start hold':'log set')+'</button></div>';
  h+='</div>'}
 h+='<div class="card"><div class="row"><b>today\'s list</b></div>'+ex.map(function(x){var d=L.done[x.id]||0;return'<div class="it"><span><span class="dot'+(d>=x.sets?' on':'')+'"></span>'+esc(x.name)+'</span><span class="num">'+d+'/'+x.sets+'</span></div>'}).join('')+'</div>';
 return h}
function monthView(){var first=new Date(mo.y,mo.m,1),dim=new Date(mo.y,mo.m+1,0).getDate(),off=wd(first),T=ds(new Date()),cells='',d,i,date,b=badges(),sk=streak(),w=weekStat(),h,pk,ex,L;
 for(i=0;i<off;i++)cells+='<i></i>';
 for(d=1;d<=dim;d++){date=new Date(mo.y,mo.m,d);var k=ds(date);cells+='<button class="cd'+(fin(date)?' done':'')+(k===T?' now':'')+(k===pick?' pick':'')+'" data-a="pick" data-k="'+k+'">'+d+(!fin(date)&&date>new Date()&&planned(date)?'<u></u>':'')+'</button>'}
 h=head()+'<div class="card"><div class="row"><div><div class="lbl">workout streak</div><div class="big num" style="font-size:34px;color:var(--acc)">'+sk+' workout'+(sk===1?'':'s')+'</div><div class="sub">rest days never break it</div></div>'+ring(w.p?w.f/w.p:0,w.f+'/'+w.p,60)+'</div></div>';
 h+='<div class="card"><div class="row"><button data-a="mprev" aria-label="previous month">&lt;</button><h3>'+first.toLocaleDateString('en-US',{month:'long',year:'numeric'})+'</h3><button data-a="mnext" aria-label="next month">&gt;</button></div><div class="cal">'+'mtwtfss'.split('').map(function(x){return'<span class="wd">'+x+'</span>'}).join('')+cells+'</div></div>';
 if(pick){pk=new Date(pick+'T12:00:00');L=S.log[pick];ex=exOf(pk);h+='<div class="card"><h3>'+DN[wd(pk)]+', '+pk.toLocaleDateString('en-US',{month:'long',day:'numeric'})+'</h3>'+(ex.length?ex.map(function(x){return'<div class="it"><span>'+esc(x.name)+'</span><span class="num">'+(L?(L.done[x.id]||0)+'/':'')+x.sets+'</span></div>'}).join(''):'<div class="empty">rest day.</div>')+'</div>'}
 h+='<div class="card"><b>badges</b><div class="bgs">'+b.map(function(x){return'<div class="bgd'+(x[2]?'':' off')+'">'+mascot(x[3],52)+'<b>'+x[0]+'</b><small>'+x[1]+'</small></div>'}).join('')+'</div></div>';
 h+='<div class="card"><b>backup and look</b><div class="sub">your data lives only on this phone. save a backup now and then.</div><div class="btns"><button data-a="bk">save backup</button><button data-a="rs">restore from file</button></div><input type="file" id="rf" accept=".json,application/json" hidden><div class="chips" style="margin-top:16px">'+['auto','dark','light'].map(function(t){return'<button class="'+(S.theme===t?'on':'')+'" data-a="theme" data-t="'+t+'">'+t+'</button>'}).join('')+'</div></div>';
 return h}
function ask(){var q=ed.ask,lk=locked(ed.k),pa=past(ed.k),n=DN[wd(new Date(ed.k+'T12:00:00'))],w=wk===0?'this week':'the week of '+short(viewMon());
 return'<div class="pnl"><h2>'+(q.xs?'paste '+(q.xs.length===1?esc(q.xs[0].name):q.xs.length+' exercises'):(q.del?'delete ':ed.i>=0?'change ':'add ')+esc(q.x.name))+'</h2><div class="sub">'+(pa?n+' has passed. change its record, or your plan from next week?':lk?'you already started this workout, so its record stays as it is.':'which '+n+'s should this change?')+'</div><div class="btns ask">'+(pa?'<button class="sel" data-a="apply" data-s="day">'+n+'\'s record only</button>':lk?'':'<button class="sel" data-a="apply" data-s="once">'+w+' only</button>')+'<button'+(lk&&!pa?' class="sel"':'')+' data-a="apply" data-s="all">'+(lk?'next week':w)+' and every week after</button><button data-a="cancel">cancel</button></div></div>'}
function sheet(){if(ed.ask)return ask();var e=ed,h='<div class="pnl"><h2>'+(e.i>=0?'edit exercise':'add exercise')+'</h2><div class="lbl">name</div><input type="text" id="sn" maxlength="40" value="'+esc(e.name)+'" placeholder="exercise name"><div class="seg"><button class="'+(e.mode==='reps'?'on':'')+'" data-a="mode" data-m="reps">sets x reps</button><button class="'+(e.mode==='hold'?'on':'')+'" data-a="mode" data-m="hold">hold time</button></div>';
 h+='<div class="two"><div><div class="lbl">sets</div><div class="stp"><button data-a="st" data-f="sets" data-v="-1">-</button><span class="num">'+e.sets+'</span><button data-a="st" data-f="sets" data-v="1">+</button></div></div>';
 h+=e.mode==='hold'?'<div><div class="lbl">seconds</div><div class="stp"><button data-a="st" data-f="secs" data-v="-5">-</button><span class="num">'+e.secs+'</span><button data-a="st" data-f="secs" data-v="5">+</button></div></div>':'<div><div class="lbl">reps</div><div class="stp"><button data-a="st" data-f="reps" data-v="-1">-</button><span class="num">'+e.reps+'</span><button data-a="st" data-f="reps" data-v="1">+</button></div></div>';
 h+='</div>'+(past(e.k)?'<div class="lbl">sets done</div><div class="stp"><button data-a="st" data-f="done" data-v="-1">-</button><span class="num">'+Math.min(e.done==null?e.sets:e.done,e.sets)+'</span><button data-a="st" data-f="done" data-v="1">+</button></div>':'')+'<div class="lbl">rest between sets</div><div class="chips">'+[30,60,90,120].map(function(r){return'<button class="'+(e.rest===r?'on':'')+'" data-a="rest" data-r="'+r+'">'+(r===120?'2 min':r+'s')+'</button>'}).join('')+'</div><div class="lbl">notes</div><input type="text" id="sx" maxlength="80" value="'+esc(e.note)+'" placeholder="cue or reminder (optional)">';
 return h+'<div class="btns"><button class="sel" data-a="save">'+(e.i>=0?'save':'add to '+DN[sel])+'</button><button data-a="cancel">cancel</button>'+(e.i>=0?'<button data-a="copy">copy</button><button data-a="del">delete</button>':'')+'</div></div>'}
function showSheet(){var s=$('#sh');if(ed){if(ed.ask)$('#toast').classList.remove('on');s.hidden=false;s.innerHTML=sheet()}else{s.hidden=true;s.innerHTML=''}}
function cap(){if(!ed)return;var a=$('#sn'),b=$('#sx');if(a)ed.name=a.value;if(b)ed.note=b.value}
function render(){var y=window.scrollY,a=$('#app');a.innerHTML=tab==='week'?weekView():tab==='today'?todayView():monthView();
 $('#tabs').innerHTML=['week','today','month'].map(function(t){return'<button class="'+(tab===t?'on':'')+'" data-a="tab" data-t="'+t+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+IC[t]+'</svg>'+t+'</button>'}).join('');
 var m=mood(),mm=a.querySelector('.mas.bob');if(lastMood&&lastMood!==m&&mm){mm.classList.add('squash')}lastMood=m;dir=0;added=-1;window.scrollTo(0,y);tick()}
function theme(){var t=S.theme==='auto'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):S.theme;document.documentElement.dataset.theme=t;document.querySelector('meta[name=theme-color]').content=t==='light'?'#f4efe6':'#12100d'}
function confetti(){var c=document.createElement('div'),i;c.className='confetti';for(i=0;i<28;i++){var p=document.createElement('i');p.style.cssText='left:'+(30+Math.random()*40)+'%;top:35%;--x:'+((Math.random()-.5)*300)+'px;--y:'+(80+Math.random()*320)+'px;--r:'+(Math.random()*540)+'deg;animation-delay:'+Math.random()*.2+'s';c.appendChild(p)}document.body.appendChild(c);setTimeout(function(){c.remove()},1900)}
function snap(t){var T=ds(t);if(!S.log[T])S.log[T]={ex:copy(exOf(t)),done:{},fin:false};return S.log[T]}
function logSet(){var L=snap(new Date()),ex=L.ex,cur=-1,i,before=badges().filter(function(b){return b[2]}).length;
 ex.forEach(function(x,j){if(cur<0&&(L.done[x.id]||0)<x.sets)cur=j});if(cur<0)return;var e=ex[cur];L.done[e.id]=(L.done[e.id]||0)+1;fresh=L.done[e.id]-1;
 var all=ex.every(function(x){return(L.done[x.id]||0)>=x.sets});rest=all?null:{end:Date.now()+e.rest*1000,total:e.rest};hold=null;save();
 var after=badges();if(after.filter(function(b){return b[2]}).length>before)toast('badge unlocked: '+after.filter(function(b){return b[2]}).pop()[0]);render()}
function tick(){var el=$('#rt'),r=$('#rr'),o=rest||hold,left;if(!o||!el)return;left=Math.ceil((o.end-Date.now())/1000);
 if(left<=0){var wasHold=!!hold;rest=null;hold=null;if(navigator.vibrate)navigator.vibrate(wasHold?[120,60,120]:200);if(wasHold)logSet();else render();return}
 el.textContent=left;var c=2*Math.PI*26;r.setAttribute('stroke-dasharray',(c*(left/o.total)).toFixed(1)+' '+c.toFixed(1))}
setInterval(tick,250);
document.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a,i=+b.dataset.i,x;
 if(a==='tab'){if(tab!==b.dataset.t){tab=b.dataset.t;render();window.scrollTo(0,0)}return}
 if(a==='day'){dir=i>sel?1:i<sel?-1:0;sel=i;render();return}
 if(a==='wprev'||a==='wnext'){dir=a==='wnext'?1:-1;wk+=dir;render();return}
 if(a==='wnow'){dir=wk<0?1:wk>0?-1:0;if(wk)sel=wd(new Date());wk=0;render();return}
 if(a==='add'){ed={k:selKey(),i:-1,name:'',mode:'reps',sets:3,reps:10,secs:30,rest:60,note:''};showSheet();return}
 if(a==='edit'){x=selKey();ed=Object.assign({},exOf(new Date(x+'T12:00:00'))[i],{i:i,k:x});if(past(x))ed.done=S.log[x]&&S.log[x].done[ed.id]||0;showSheet();return}
 if(a==='cancel'){ed=null;showSheet();return}
 if(a==='mode'){cap();ed.mode=b.dataset.m;showSheet();return}
 if(a==='st'){cap();var f=b.dataset.f;if(f==='done'){ed.done=Math.max(0,Math.min(ed.sets,Math.min(ed.done==null?ed.sets:ed.done,ed.sets)+(+b.dataset.v)));showSheet();return}ed[f]=Math.max(f==='secs'?5:1,Math.min(f==='secs'?600:f==='sets'?20:200,ed[f]+(+b.dataset.v)));showSheet();return}
 if(a==='rest'){cap();ed.rest=+b.dataset.r;showSheet();return}
 if(a==='save'){cap();if(!ed.name.trim()){toast('give it a name');return}x={id:ed.id||uid(),name:ed.name.trim(),mode:ed.mode,sets:ed.sets,reps:ed.reps,secs:ed.secs,rest:ed.rest,note:ed.note.trim()};
  if(ed.i>=0){var was=exOf(new Date(ed.k+'T12:00:00'))[ed.i];if(Object.keys(x).every(function(f){return x[f]===was[f]})){
   if(!past(ed.k)||ed.done===(S.log[ed.k]&&S.log[ed.k].done[x.id]||0)){ed=null;showSheet();return}
   ed.ask={x:x,done:ed.done,only:true};confirmEdit();return}}
  ed.ask={x:x,done:ed.done};confirmEdit();return}
 if(a==='mark'){var m=snap(new Date(selKey()+'T12:00:00'));m.fin=!m.fin;if(m.fin&&!m.ex.some(function(y){return m.done[y.id]}))m.ex.forEach(function(y){m.done[y.id]=y.sets});save();render();toast(m.fin?'workout recorded':'marked not done');return}
 if(a==='del'){cap();ed.ask={del:true,x:exOf(new Date(ed.k+'T12:00:00'))[ed.i]};confirmEdit();return}
 if(a==='copy'||a==='copyday'){x=exOf(new Date((ed?ed.k:selKey())+'T12:00:00'));clip=copy(a==='copy'?[x[ed.i]]:x);ed=null;showSheet();render();toast('copied. pick a day and tap paste');return}
 if(a==='paste'){ed={k:selKey(),i:-1,ask:{xs:clip.map(function(y){return Object.assign({},y,{id:uid()})})}};confirmEdit();return}
 if(a==='apply'){apply(b.dataset.s);return}
 if(a==='plantoday'){tab='week';wk=0;sel=wd(new Date());render();return}
 if(a==='logset'){logSet();return}
 if(a==='starthold'){var L3=snap(new Date()),cur=L3.ex.filter(function(y){return(L3.done[y.id]||0)<y.sets})[0];hold={end:Date.now()+cur.secs*1000,total:cur.secs};render();return}
 if(a==='cancelhold'){hold=null;render();return}
 if(a==='skiprest'){rest=null;render();return}
 if(a==='finish'){var L4=snap(new Date());L4.fin=true;rest=null;save();render();var m2=document.querySelector('.mas');if(m2)m2.classList.add('jump');confetti();toast('workout done');return}
 if(a==='mprev'){mo.m--;if(mo.m<0){mo.m=11;mo.y--}render();return}
 if(a==='mnext'){mo.m++;if(mo.m>11){mo.m=0;mo.y++}render();return}
 if(a==='pick'){pick=pick===b.dataset.k?'':b.dataset.k;render();return}
 if(a==='theme'){S.theme=b.dataset.t;save();theme();render();return}
 if(a==='bk'){var l3=document.createElement('a');l3.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));l3.download='topperthenics-backup-'+ds(new Date())+'.json';document.body.appendChild(l3);l3.click();l3.remove();return}
 if(a==='rs'){$('#rf').click();return}});
document.addEventListener('change',function(e){var t=e.target;if(t.id==='rf'&&t.files[0]){var r=new FileReader();r.onload=function(){try{var o=JSON.parse(String(r.result));if(!o||!o.sched||!o.log)throw 0;D.forEach(function(d){if(!Array.isArray(o.sched[d]))o.sched[d]=[]});S=mig(o);save();theme();render();toast('backup restored')}catch(x){toast('that file is not a backup')}};r.readAsText(t.files[0]);t.value=''}});
matchMedia('(prefers-color-scheme: light)').addEventListener('change',function(){if(S.theme==='auto')theme()});
theme();render();
if('serviceWorker' in navigator)window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});
