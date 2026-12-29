let deskDay=null
function ownerData(db,id){
 const days=db.days.filter(s=>s.id===id).sort((a,b)=>a.time-b.time)
 const jobs=db.items.filter(x=>x.id===id&&x.state&&!x.outside)
 const done=jobs.filter(x=>x.state==='完了')
 const urgent=jobs.filter(x=>['審査待ち','資料確認','制作中','修正依頼','継続相談'].includes(x.state)||x.state==='受理'&&x.production)
 const today=todayJP(),month=dateISO(today).slice(0,7)
 const clinic=days.filter(s=>s.locked&&!s.closed)
 const work=jobs.filter(x=>x.production&&x.agreed)
 const activity=[...clinic.map(s=>({date:s.time,cash:s.income||0,mins:(s.end-s.time)/minute})),...work.map(x=>({date:when(x.due,'12:00'),cash:x.price,mins:x.effort}))]
 const totals=ym=>activity.filter(x=>dateISO(jstDay(x.date)).startsWith(ym)).reduce((r,x)=>({cash:r.cash+x.cash,mins:r.mins+x.mins}),{cash:0,mins:0})
 return {days,jobs,done,urgent,today,month,totals}
}
function dashboardStats(items){
 return `<div class="deskNumbers">${items.map(([t,v,h])=>`<a href="#${h}"><small>${t} ↗</small><strong>${v}</strong></a>`).join('')}</div>`
}
function dayStatus(db,s){
 if(s.closed||s.end<Date.now())return ['ended','終了']
 if(jstDay(s.time)===todayJP())return ['today','本日']
 if(s.locked)return ['fixed','確定']
 const n=accepted(db,s).length
 return n&&n<(s.grant?1:s.min)?['short','未達']:['open','募集中']
}
function sessionTimeline(db,s){
 const clock=t=>clinicDate(t).split(' ').at(-1)
 const span=s.step-s.gap
 return `<details class="timeline" open><summary>${dayStatus(db,s)[1]}　／　当日の時間割</summary>${Array.from({length:s.num},(_,i)=>{
 const t=s.time+i*s.step*minute
 const k=s.uid+'_'+i
 const x=db.items.find(x=>(x.slot===k||x.proposed===k)&&(holds(x)||x.state==='完了'))
 return `<div><b>${clock(t)} – ${clock(t+span*minute)}</b>　${x?x.outside?'県外テスト':clients[x.client]+'・'+x.state:s.closed||s.locked?'受付終了':'空き'}${s.gap&&i<s.num-1?`<small>休憩 ${s.gap}分</small>`:''}</div>`
 }).join('')}<small>準備・記録など　${s.prep}分</small></details>`
}
function weekView(db,id,days,today){
 return `<div class="deskWeek">${Array.from({length:7},(_,i)=>{
 const d=today+i,list=days.filter(s=>!s.closed&&jstDay(s.time)===d)
 const project=db.projects.some(p=>p.confirmed&&p.id===id&&jstDay(p.time)<=d&&jstDay(p.end)>d)
 return `<button type="button" class="${i===0?'now':''}" onclick="deskDay=${d};location.hash='studio-hours'"><small data-weekday>${i===0?'今日':'日月火水木金土'[new Date(d*dayMs).getUTCDay()]}</small><b>${dateISO(d).slice(8)}</b><span>${project?'制作':list.length?list.length+'件':'—'}</span></button>`
 }).join('')}</div>`
}
function studioDashboard(db,id){
 const {days,jobs,urgent,today,month,totals}=ownerData(db,id)
 const upcoming=days.filter(s=>!s.closed&&s.end>Date.now())
 const next=upcoming[0]
 const project=pools.findIndex((p,i)=>p[2]===id&&!db.projects.some(q=>q.index===i&&q.confirmed))
 return `<section class="okpage"><div class="regional studioDesk">
 <div class="deskWelcome"><div><em>OKAYAMA　／　デザイナー室</em><h1>${designers[id][0]} さん</h1><p>${deptList(designers[id][2])}</p><div class="action">${link('regional-new','外来日をつくる →')}${link('studio-hours','出診表','outline')}</div></div>${dogArt(4)}</div>
 ${roleSelect()}<small>デモ体験　／　見本を含むこの端末の予定です。金額は支払い前の見込みです。</small>
 ${dashboardStats([['新規依頼',jobs.filter(x=>x.state==='審査待ち').length+'件','studio-requests'],['今日の出診',days.filter(s=>!s.closed&&jstDay(s.time)===today).length+'件','studio-hours'],['今月の見込',yen(totals(month).cash),'regional-manage'],['要対応',urgent.length+'件','studio-requests']])}
 <div class="deskSplit"><div class="card"><em>優先する仕事</em><h3>受診依頼</h3>${urgent.slice(0,3).map(x=>`<button class="deskRow" onclick="openCase('${x.key}',true)"><b>${clients[x.client]}　／　${x.state}</b><br>${eh(x.topic)}　→</button>`).join('')||'<p>今すぐ対応が必要な依頼はありません。</p>'+exampleButton(db)}<p>${link('studio-requests','すべての受診依頼 →','link')}</p></div>
 <div class="card"><em>日本時間　／　これからの7日間</em>${weekView(db,id,days,today)}<b>次の出診　${next?clinicDate(next.time):'未設定'}</b>${next?`<p>${services[next.type][0]}　${accepted(db,next).length}社受理・${next.grant?1:next.min}社で成立</p>`:''}${link('studio-hours','出診日を確認 →','link')}</div></div>
 <div class="deskSplit"><div class="card"><em>今月の活動</em><h3>${yen(totals(month).cash)}　／　${totals(month).mins}分予定</h3><p>成立済み外来と合意済み制作の合計です。</p>${link('regional-manage','報酬と活動分析 →','link')}</div>
 <div class="card"><em>地域共同制作</em><h3>${project<0?'新しい企画を提案':pools[project][0]}</h3><p>${project<0?'取材や撮影をまとめて提案できます。':poolCount(db,project)+' / '+pools[project][4]+'社　・　'+yen(pools[project][5])}</p>${link('studio-projects','共同制作を見る →','link')}</div></div>${guideProgress(true)}</div></section>`
}
function logTime(form,key){
 change(db=>{
 const item=db.items.find(x=>x.key===key&&x.state==='完了'&&x.id===clinicOwner)
 if(!item)return '完了した依頼を選択してください。'
 item.minutes=+form.elements.minutes.value
 })
}
function clinicManage(){
 const db=clinicRead(),id=clinicOwner
 const {days,jobs,done,today,month,totals}=ownerData(db,id)
 const recent=new Date(today*dayMs)
 const series=Array.from({length:6},(_,i)=>dateISO(Date.UTC(recent.getUTCFullYear(),recent.getUTCMonth()+i-3,1)/dayMs).slice(0,7))
 const high=Math.max(1,...series.map(m=>totals(m).cash))
 const judged=days.filter(s=>s.locked),fixed=judged.filter(s=>!s.closed)
 const used=fixed.reduce((n,s)=>n+accepted(db,s).length,0),cap=fixed.reduce((n,s)=>n+s.num,0)
 const pct=(n,total)=>total?Math.round(100*n/total)+'%':'集計前'
 const recorded=done.filter(x=>x.minutes&&x.pool==null)
 const minutes=recorded.reduce((a,x)=>a+x.minutes,0)
 const pay=recorded.reduce((a,x)=>a+(x.production?x.price:payout(x)),0)
 const trend=totals(month)
 return branchTitle('報酬と地域での活動','この端末の記録による試算です。実際の入金や岡山全体の統計ではありません。',3)+roleSelect()+`<div class="deskHero">${identity(id)}
 ${dashboardStats([['今月の見込',yen(trend.cash),'studio-hours'],['予定時間',trend.mins+'分','studio-hours'],['外来成立率',pct(fixed.length,judged.length),'studio-hours'],['成立枠の利用率',pct(used,cap),'studio-hours']])}</div>
 <div class="deskSplit"><div class="card"><em>月別の見込報酬</em>${series.map(m=>`<div class="payBar"><b>${m===month?'今月':m.slice(5)+'月'}</b><progress value="${totals(m).cash}" max="${high}"></progress><span>${yen(totals(m).cash)}</span></div>`).join('')}<small>外来は成立日程の月に支援を含め、制作は合意した納期の月に計上。共同制作は別管理。成立率は判定済み日程、利用率は成立した定員が分母です。</small></div>
 <div class="card"><em>岡山での活動実績　／　累計</em><h3>${new Set(done.map(x=>x.client)).size}社　・　完了 ${done.length}件</h3><p>再診 ${done.filter(x=>x.type===3).length}件　／　継続 ${done.filter(x=>x.round>1).length}件<br>再相談率 ${pct(done.filter(x=>x.type===3||x.round>1).length,done.length)}（完了案件に占める割合）</p><p>外来後の制作相談 ${jobs.filter(x=>x.production&&x.record&&db.items.some(y=>y.day&&y.record===x.record&&y.completedAt&&y.completedAt<=x.time)).length}件　／　効果記録 ${done.filter(x=>x.trial).length}件</p><p>${[...new Set(done.map(x=>x.industry).filter(Boolean))].map(eh).join('・')}</p>${publicWork(id)||'<small>匿名公開に同意した事例のみ掲載します。</small>'}</div></div>
 <div class="card"><h3>実働 ${minutes}分　／　平均時給 ${minutes?yen(Math.round(pay*60/minutes)):'未集計'}</h3><small>時間を入力した完了案件のみ。手取り目安は県外レビュー費を除き、支援金・税・経費・共同制作は含めません。準備と修正も含めて記録してください。</small>${done.filter(x=>x.pool==null).map(x=>`<form class="timeLog" onsubmit="event.preventDefault();logTime(this,'${x.key}')"><label>${clients[x.client]}　${eh(x.topic)}（分）<input type="number" name="minutes" min="1" max="100000" required value="${x.minutes||''}"></label><button class="outline">記録</button></form>`).join('')}</div>
 <div class="action">${link('studio-requests','依頼を確認')}${link('studio-projects','共同制作','outline')}${link('regional-ops','支援の運営室（体験）','link')}</div>`
}
function repeats(s){
 if(s.repeat!==-1)return Array.from({length:Math.min(4,Math.max(1,s.repeat))},(_,i)=>s.time+7*i*dayMs)
 if(!Number.isFinite(s.time))return [s.time]
 const date=new Date(jstDay(s.time)*dayMs)
 const y=date.getUTCFullYear(),m=date.getUTCMonth()
 return [0,1,2].map(i=>Date.UTC(y,m+i,Math.min(date.getUTCDate(),new Date(Date.UTC(y,m+i+1,0)).getUTCDate()))+s.time-jstDay(s.time)*dayMs)
}
function templateDay(f,i){
 const [time,num,min,gap,prep,repeat]=[['09:00',3,2,10,30,1],['13:00',5,4,10,50,1],['13:00',4,2,10,30,-1]][i]
 for(const [k,v] of Object.entries({time,num,min,gap,prep,repeat,kind:0,price:services[0][1]}))f.elements[k].value=v
 projection(f)
}
function showDeskDay(d){
 deskDay=d
 if(location.hash!=='#studio-hours')location.hash='studio-hours'
 else render()
}
function deskSchedule(db,id){
 const d=deskDay
 deskDay=null
 return scheduleCalendar(db,-1,id,false,d==null?null:dateISO(d).slice(0,7),d)
}
function planLegend(){
 return `<div class="statusLegend">${[['open','募集中'],['short','成立条件未達'],['fixed','確定'],['today','本日'],['ended','終了']].map(([k,v])=>`<span class="${k}">${v}</span>`).join('')}</div>`
}
