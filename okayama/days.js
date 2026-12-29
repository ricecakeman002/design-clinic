// The offline clinic shares one schedule between both roles.
const eh=escapeHTML,minute=60000,uid=()=>crypto.randomUUID(),todayJP=()=>jstDay(Date.now())
const dateISO=d=>new Date(d*dayMs).toISOString().slice(0,10)
const when=(date,time)=>Date.parse(date+'T'+time+':00+09:00')
const activeCase=x=>!['辞退','取消','不成立','完了','終了'].includes(x.state)
const holds=x=>activeCase(x)&&x.state!=='キャンセル待ち'
const clients=['自社','体験企業 B','体験企業 C']
let customer=0
const rows=(d,s)=>d.items.filter(x=>x.day===s.uid)
const accepted=(d,s)=>rows(d,s).filter(x=>['受理','制作中','納品済','修正依頼','完了'].includes(x.state))
const payout=s=>s.price-(s.type===4?10000:0)
const occupied=(d,id,start,end)=>d.days.some(s=>s.id===id&&!s.closed&&start<s.end&&end>s.time)||d.projects.some(p=>p.id===id&&p.confirmed&&start<p.end&&end>p.time)
const byId=(db,k)=>db.days.find(s=>s.uid===k)
const change=(fn,route)=>{
 const db=clinicRead(),warning=fn(db)
 if(warning){noticeLocal(warning);return}
 if(clinicWrite(db)){
 if(route&&location.hash!=='#'+route)location.hash=route
 else{const y=scrollY;render();window.scrollTo(0,y)}
 }
}
const act=(title,code,style='outline')=>`<button type="button" class="${style}" onclick="${code}">${title}</button>`
const actionFor=(x,op,label,style)=>act(label,`caseMove('${x.key}','${op}',this)`,style)
function makeDay(id,type,time,price,num=1,min=1,prep=30,gap=10){
 const span=[30,90,60,30,90][type],step=span+gap
 return {id,type,time,price,num,min,prep,gap,step,uid:uid(),end:time+((num-1)*step+span+prep)*minute,deadline:time-2*dayMs}
}
function clinicSlots(db,now=Date.now()){
 return db.days.filter(s=>!s.closed).flatMap(s=>Array.from({length:s.num},(_,i)=>{
 const key=s.uid+'_'+i,time=s.time+i*s.step*minute
 const taken=db.items.some(x=>(x.slot===key||x.proposed===key)&&(!['辞退','取消','不成立','キャンセル待ち'].includes(x.state)))
 return {key,depts:sessionDepts(s),id:s.id,type:s.type,day:s.uid,time,taken,price:s.price,public:s.release&&s.locked&&now>=s.deadline,locked:s.locked}
 })).filter(t=>t.time>now).sort((a,b)=>a.time-b.time)
}
function clinicAllowed(s,local){return !!s&&!s.taken&&(!s.locked||s.public)&&(local||!!s.public)}
function closeSession(db,s){
 if(s.closed||s.locked)return
 const paid=accepted(db,s),n=paid.length
 s.locked=true
 s.closed=!n||(!s.grant&&n<s.min)
 s.support=s.closed?0:Math.max(0,(s.grant||0)-n*payout(s));s.income=s.closed?0:n*payout(s)+s.support
 for(const x of rows(db,s)){
 if(s.closed||!paid.includes(x)){if(activeCase(x))x.state='不成立'}
 else if(x.state==='受理')x.state='制作中'
 }
}
function grantUsed(db){return db.days.reduce((a,s)=>a+(s.locked?s.support||0:s.grant||0),0)}
function clinicRead(){
 let db
 try{db=JSON.parse(localStorage.getItem(clinicKey))}catch{}
 db ||= {items:[]}
 db.days ||= [];db.projects ||= [];db.limits ||= {};db.fund??=60000
 let dirty=false
 for(const day of db.days)if(!day.locked&&!day.closed&&Date.now()>=day.deadline){closeSession(db,day);dirty=true}
 if(db.previewDay!==todayJP()){
   schedulePreview(db)
   db.previewDay=todayJP()
   dirty=true
 }
 if(dirty)clinicWrite(db)
 return db
}
function schedulePreview(db){
 const today=todayJP()
 // Retain booking history and any sessions the designer has acted on.
 db.days=db.days.filter(s=>!s.rolling||s.end>Date.now()||s.ask||s.grant||rows(db,s).length||db.items.some(x=>x.newDay===s.uid))
 const offsets=[4,7,10,17,13]
 const hours=['09:30','13:00','10:00','14:00','11:00','15:00']
 for(let id=0;id<6;id++)for(let type=0;type<services.length;type++){
   if(db.days.some(s=>s.id===id&&s.type===type&&s.deadline>Date.now()&&(!s.closed||s.demo)))continue
   let d=today+offsets[type]+id%3
   const hour=hours[(id+type)%hours.length]
   for(;;d++){
     if([0,6].includes(new Date(d*dayMs).getUTCDay()))continue
     const s=makeDay(id,type,when(dateISO(d),hour),services[type][1],type===0?3:2)
     if(occupied(db,id,s.time,s.end))continue
     s.demo=true;s.rolling=true
     db.days.push(s)
     break
   }
 }
}
function installExamples(){
 change(db=>{
 if(db.examples)return '見本は追加済みです。'
 const slot=clinicSlots(db).find(t=>t.id===0&&t.type===0&&t.depts.includes(0)&&!t.locked&&!t.taken&&byId(db,t.day).demo)
 if(!slot)return '案内 みちるの見本のオンライン相談に空きがありません。'
 const s=byId(db,slot.day)
 db.items.unshift({key:uid(),day:s.uid,slot:slot.key,time:slot.time,state:'審査待ち',dept:0,id:0,type:0,price:s.price,client:1,area:'倉敷市',topic:'路地の入口',metric:'入口を指せた人数',focus:'手書きの文字を残し、道から入口が分かるようにしたい。',brief:'飲食店 ／ 初めての観光客 ／ 共用看板で迷う',log:[]})
 db.examples=true
 })
}
function exampleButton(db){return db.examples||!creative||clinicOwner!==0?'<small>見本の日程を含む体験データです。</small>':act('見本の受診依頼を追加','installExamples()','outline')+'<small> 案内 みちる宛ての架空の依頼を1件追加します。</small>'}

function roleSelect(){
 return `<label>表示するデザイナー　<select onchange="clinicOwner=+this.value;deskFilter=0;render()">${designers.slice(0,6).map(([n],i)=>`<option value="${i}" ${clinicOwner===i?'selected':''}>${n}</option>`).join('')}</select></label>`
}
function economics(s,n,backed=false){
 const revenue=payout(s)*n,possible=n>0&&(n>=s.min||backed)
 const top=backed&&n>0?Math.max(0,(s.grant||15000)-revenue):0
 const mins=Math.round((s.end-s.time)/minute)
 return `<div class="gray"><em>${n}社の場合　／　${mins}分拘束</em><h3>${possible?yen(revenue+top):'不成立'}</h3>${possible?'時給換算 '+yen(Math.round((revenue+top)*60/mins))+' ・ 補填 '+yen(top):'締切で解放・報酬0円'}</div>`
}
function dayData(f){
 const v=Object.fromEntries(new FormData(f))
 const s=makeDay(clinicOwner,+v.kind,when(v.date,v.time),+v.price,+v.num,+v.min,+v.prep,+v.gap)
 return {...s,depts:new FormData(f).getAll("dept").map(Number),release:!!v.release,ask:!!v.ask,limit:+v.limit,repeat:+v.repeat}
}
function plannerEvents(db){
 return [...db.days.filter(s=>s.id===clinicOwner&&!s.closed),
 ...db.projects.filter(p=>p.id===clinicOwner&&p.confirmed)]
}
function plannerDefault(){
 const db=clinicRead()
 let d=todayJP()+7
 for(let i=0;i<60;i++,d++){
   const start=when(dateISO(d),'13:00')
   if(!occupied(db,clinicOwner,start,start+240*minute))break
 }
 return dateISO(d)
}
function plannerMonth(button,delta){
 const f=button.form,grid=f.querySelector('.plannerMonth')
 const d=new Date(grid.dataset.month+'-01T00:00:00Z')
 d.setUTCMonth(d.getUTCMonth()+delta)
 grid.dataset.month=delta?d.toISOString().slice(0,7):dateISO(todayJP()).slice(0,7)
 renderPlanner(f,dayData(f))
 grid.querySelector('[data-shift="'+delta+'"]')?.focus({preventScroll:true})
}
function plannerSelect(button){
 const f=button.form
 f.elements.date.value=button.dataset.date
 projection(f)
 f.querySelector('.plannerMonth [aria-pressed=true]')?.focus({preventScroll:true})
}
function renderPlanner(f,s){
 const db=clinicRead(),events=plannerEvents(db)
 const grid=f.querySelector('.plannerMonth'),date=f.elements.date.value
 if(date&&date!==grid.dataset.date){
   grid.dataset.month=date.slice(0,7)
   grid.dataset.date=date
 }
 const [y,m]=grid.dataset.month.split('-').map(Number)
 const first=Date.UTC(y,m-1,1)/dayMs,last=Date.UTC(y,m,1)/dayMs
 const earliest=Date.now()+2*dayMs
 const planned=repeats(s)
 const overlaps=planned.filter(t=>occupied(db,s.id,t,t+s.end-s.time))
 const days=planned.map(jstDay)
 const at=d=>events.filter(e=>e.time<(d+1)*dayMs-9*3600000&&e.end>d*dayMs-9*3600000)
 const nav=(delta,text,label)=>`<button type="button" data-shift="${delta}" aria-label="${label}" onclick="plannerMonth(this,${delta})">${text}</button>`
 let cells=Array.from('日月火水木金土',v=>`<b data-weekday>${v}</b>`).join('')+'<span></span>'.repeat(new Date(first*dayMs).getUTCDay())
 for(let d=first;d<last;d++){
   const iso=dateISO(d),busy=at(d).length,repeat=days.indexOf(d)>0,clash=overlaps.some(t=>jstDay(t)===d)
   const badge=clash?'重複':repeat?(s.repeat===-1?'毎月':'毎週'):busy?busy+'件':d===todayJP()?'今日':''
   cells+=`<button type="button" data-date="${iso}" onclick="plannerSelect(this)" aria-pressed="${date===iso}" aria-label="${iso} ${badge}" class="${clash?'clash':repeat?'weekly':busy?'busy':''}" ${when(iso,'23:59')<=earliest?'disabled':''}>${d-first+1}<small>${badge}</small></button>`
 }
 grid.innerHTML=`<div class="monthBar">${nav(-1,'‹','前の月')}<strong>${y}年 ${m}月</strong>${nav(1,'›','次の月')}${nav(0,'今月','今月')}</div><div class="monthGrid">${cells}</div><div class="planKey"><span>選択日</span><span>予定あり</span><span>繰り返し</span></div>`
 const stamp=t=>clinicDate(t).split(' ').at(-1)
 const list=date?at(Date.parse(date)/dayMs).sort((a,b)=>a.time-b.time):[]
 const error=s.min>s.num?'詳細設定の最少催行数を定員以下にしてください。':s.num>s.limit?'定員が月間の受付上限を超えています。':payout(s)<=0?'県外担当分を差し引いても報酬が残るように料金を設定してください。':!Number.isFinite(s.end)?'日付と開始時刻を選んでください。':s.time<=earliest?'開始は現在から48時間より先に設定してください。':jstDay(s.end)!==jstDay(s.time)?'終了が翌日になります。開始時刻か定員を変更してください。':overlaps.length?overlaps.map(t=>clinicDate(t)).join('、')+' は別の予定と重なります。時間か日付を変更してください。':''
 f.querySelector('.planInfo').innerHTML=`<b>この日の予定</b>${list.map(e=>`<div>${e.type==null?'共同制作':services[e.type][0]}　${clinicDate(e.time)} 〜 ${jstDay(e.time)===jstDay(e.end)?stamp(e.end):clinicDate(e.end)}</div>`).join('')||(date?'　予定なし':'')}<div class="${error?'planError':'planOK'}">${error||'公開予定　'+planned.map(t=>clinicDate(t)+' 〜 '+stamp(t+s.end-s.time)).join('<br>')}</div>`
 const warning=f.querySelector('.planWarning')
 warning.hidden=!error
 warning.textContent=error
 f.querySelector('.planSubmit').disabled=!!error
 if(s.min>s.num||s.num>s.limit)f.querySelector('.advanced').open=true
}
function projection(f){
 const s=dayData(f)
 renderPlanner(f,s)
 f.querySelector('.quickPay').textContent=Number.isFinite(s.end)?'1日 '+Math.round((s.end-s.time)/minute)+'分拘束　／　満席 '+yen(payout(s)*s.num)+'　／　'+s.min+'社から成立':'時間を入力してください'
 f.querySelector('.projection').innerHTML=`<h3>支援なしの試算</h3><b>${Number.isFinite(s.end)?clinicDate(s.time)+' 〜 '+clinicDate(s.end):'日時を選択'}</b><div class="grid earnings">${[...new Set([1,s.min,s.num])].map(n=>economics(s,n,false)).join('')}</div>${s.ask?`<h3>支援が承認された場合</h3><div class="grid earnings">${[...new Set([1,s.min,s.num])].map(n=>economics(s,n,true)).join('')}</div>`:''}<small>手数料0円・税経費控除前。準備、記録、移動、修正は追加時間に含めてください。${s.type===4?'県外担当分1万円を各社から控除。':''}${s.ask?'補填は運営承認を仮定した試算です。':''}</small>`
}
function publishDay(f){
 const s=dayData(f)
 change(db=>{
 if(!s.depts.length||s.depts.some(i=>!designers[s.id][2].includes(i)))return "今回の担当科を一つ以上選んでください。"
 if(!Number.isFinite(s.end)||![-1,1,2,3,4].includes(s.repeat)||s.min>s.num||s.num>s.limit||s.time<=Date.now()+2*dayMs||jstDay(s.end)!==jstDay(s.time)||payout(s)<=0)return '開始は48時間より先、終了は当日中。最少社数・定員・月上限と料金を確認してください。'
 if(db.days.some(d=>d.id===s.id&&!d.closed&&monthly(db,d)>s.limit))return '受付済みの件数を下回る月間上限には変更できません。'
 for(const time of repeats(s)){
 const day={...s,uid:uid(),time,end:time+s.end-s.time,deadline:time-2*dayMs}
 if(occupied(db,day.id,day.time,day.end))return '別の外来日か共同制作と重なります。繰り返し分も含めて未登録です。'
 db.days.push(day)
 }
 db.limits[s.id]=s.limit;deskDay=jstDay(s.time)
 },'studio-hours')
}
function dayEditor(){
 const initial=plannerDefault()
 return branchTitle('外来日をつくる','今回の担当科と時間を選びます。開催の48時間前に受理済みの社数で判定します。',1)+roleSelect()+`
 <form class="card" oninput="projection(this)" oninvalid="this.querySelector('.advanced').open=true" onsubmit="event.preventDefault();publishDay(this)">
 <div class="flowTabs presets">${['午前・3社','午後集中・5社','月1回・4社'].map((v,i)=>act(v,`templateDay(this.form,${i})`)).join('')}</div><small>オンライン相談の設定例です。選択した日付はそのまま使います。</small><div class="quickPay"></div><em>01　外来日を選ぶ　／　日本時間</em>
 <div class="planLayout"><div class="monthBox plannerMonth" data-month="${initial.slice(0,7)}"></div>
 <div class="planSide"><div class="planInputs"><label>初回日<input name="date" type="date" required min="${dateISO(todayJP()+2)}" value="${initial}"></label>
 <label>開始時刻<input type="time" name="time" value="13:00" required></label></div>
 <label>繰り返し<select name="repeat"><option value="1">今回のみ</option><option value="2">毎週・2週分</option><option value="3">毎週・3週分</option><option value="4">毎週・4週分</option><option value="-1">毎月・3か月（同日がなければ月末）</option></select></label>
 <div class="planInfo" aria-live="polite"></div></div></div>
 <em>02　担当科と報酬</em>${deptChecks()}
 <div class="grid"><label>サービス<select name="kind" onchange="this.form.elements.price.value=services[this.value][1];projection(this.form)">${services.map(([n,,t],i)=>`<option value="${i}">${n}・${t}</option>`).join('')}</select></label>
 <label>1社の料金（円）<input type="number" name="price" min="100" max="1000000" value="4000" required></label>
 <label>定員（社）<input name="num" type="number" min="1" max="8" value="5" required></label></div><details class="advanced"><summary>詳細設定　／　成立条件・休憩・支援・県外開放</summary><div class="grid">
 ${[['min','最少催行（社）',4,1,8],['limit','月間の受付上限（全日程）',clinicRead().limits[clinicOwner]||20,1,100],['gap','合間の休憩（分）',10,0,120],['prep','準備・記録等の追加時間（分）',50,0,480]].map(([n,l,v,a,b])=>`<label>${l}<input type="number" name="${n}" min="${a}" max="${b}" value="${v}" required></label>`).join('')}</div>
 <em>03　成立条件</em><label><input type="checkbox" name="ask"> 運営の最低報酬支援を申請（1日15,000円）</label><p>承認日だけ受理1社から開催。差額は架空の地域支援予算から補填。0社なら支援なし。</p>
 <label><input type="checkbox" name="release"> 成立後の空き枠だけ県外に開放</label>
 </details><div class="projection"></div><p class="planError planWarning" hidden></p><div class="action">${link('studio-hours','出診表へ','link')}<button class="btn planSubmit">地域枠を公開する →</button></div></form>`
}
