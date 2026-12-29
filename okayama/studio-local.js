function dayMove(k,op){
 change(db=>{
 const s=byId(db,k)
 if(!s||s.closed)return '日程は終了しました。'
 if(op==='judge'&&!s.locked)closeSession(db,s)
 if(op==='approve'&&!s.locked&&!s.grant){
 if(db.fund-grantUsed(db)<15000)return '支援予算の残額が足りません。'
 s.grant=15000
 }
 if(op==='deny'&&!s.locked)s.ask=false
 if(op==='remove'&&!s.locked&&!rows(db,s).some(activeCase)){
 if(db.items.some(x=>x.proposed&&x.newDay===k))return '変更提案中の枠があります。'
 s.closed=true
 }
 if(op==='outside'){
 const free=clinicSlots(db).find(t=>t.day===k&&clinicAllowed(t,false))
 if(!free)return '県外からは申込不可。成立済みかつ48時間以内の一般開放枠のみ対象です。'
 db.items.push({id:s.id,day:k,key:uid(),slot:free.key,time:free.time,outside:true,state:'県外テスト'})
 }
 if(op==='undo')db.items=db.items.filter(x=>!(x.outside&&x.day===k))
 })
}
function dayCard(db,s){
 const n=accepted(db,s).length,items=rows(db,s)
 const btn=(op,label)=>act(label,`dayMove('${s.uid}','${op}')`,'link')
 return `<article class="card"><em>${s.demo?'見本　':''}${s.closed?'解放済み':s.locked?'開催確定':s.grant?'支援承認済み':s.ask?'支援申請中':'募集中'}　／　${services[s.type][0]}</em>
 <p>${deptList(sessionDepts(s))}</p><h3>${clinicDate(s.time)} 〜 ${clinicDate(s.end).split(' ').at(-1)}</h3>
 <p>受理 ${n} / ${s.num}社　・　待機 ${items.filter(x=>x.state==='キャンセル待ち').length}社　・　1社 ${yen(s.price)}</p>
 <progress value="${n}" max="${s.num}"></progress>${sessionTimeline(db,s)}
 ${s.closed?'受付終了':s.locked?'成立時の報酬見込 '+yen(s.income)+'（支援 '+yen(s.support)+'）':`<p>${clinicDate(s.deadline)}に判定。受理${s.grant?1:s.min}社以上で開催。未受理の申請・待機は終了します。</p>${economics(s,n,!!s.grant)}`}
 <div class="localNav">${!s.closed&&!s.locked?btn('judge','締切を今すぐ体験')+(!items.some(activeCase)?btn('remove','日程を取り下げる'):''):''}
 ${!s.closed?btn('outside','県外申込テスト'):''}${items.some(x=>x.outside)?btn('undo','県外テスト取消'):''}</div></article>`
}
function publicWork(id){
 return clinicRead().items.filter(x=>x.id===id&&x.state==='完了'&&x.consent).map(x=>`<p>地域支援実績　／　${eh(x.topic)}　${x.trial?x.trial.before+'人 → '+x.trial.after+'人（各回'+x.trial.total+'人）':'完了'}</p>`).join('')
}
function operatorView(){
 const db=clinicRead(),left=db.fund-grantUsed(db)
 return branchTitle('地域支援の運営室','架空の商工会による外来日支援。実在の団体との提携や支払いはありません。',2)+
 `<div class="card"><em>体験予算　${yen(db.fund)}</em><h3>追加承認に使える額　${yen(left)}</h3><progress value="${grantUsed(db)}" max="${db.fund}"></progress>
 1日15,000円を確保し、成立時に不足分だけ補填。未成立は全額を戻します。<p>確保・補填計 ${yen(grantUsed(db))}　／　補填確定 ${yen(db.days.reduce((n,s)=>n+(s.support||0),0))}</p></div>
 <h2>支援申請</h2>${db.days.filter(s=>s.ask&&!s.locked&&!s.closed).map(s=>`<div class="card">${designers[s.id][0]}　${clinicDate(s.time)}　${yen(s.price)} × ${s.num}社 <p>${s.grant?'承認済み':act('支援を承認',`dayMove('${s.uid}','approve')`,'btn')+act('見送る',`dayMove('${s.uid}','deny')`)}</p></div>`).join('')||'審査待ちの外来日はありません。'}
 <h2>地域別の申込・待機</h2>${[...new Set(db.items.filter(x=>!x.outside).map(x=>x.area))].map(a=>`<p>${eh(a)}　申込 ${db.items.filter(x=>x.area===a).length}件　うち待機 ${db.items.filter(x=>x.area===a&&x.state==='キャンセル待ち').length}件</p>`).join('')||'申込はありません。'}
 <h2>成立後の取消相談</h2>${db.items.filter(x=>x.state==='取消相談').map(x=>`<div class="card">${eh(x.topic)}　${clinicDate(x.time)}<p>確定した報酬は維持します。企業負担での取消を想定。</p>${act('取消に合意',`caseMove('${x.key}','cancel',this)`)}${act('制作を再開',`caseMove('${x.key}','resume',this)`)}</div>`).join('')||'相談はありません。'}`
}
const basePools=pools.length
function loadProjects(db){
 pools.length=basePools
 for(const p of db.projects)if(p.custom)pools.push(p.spec)
}
function planForm(){
 return branchTitle('地域の共同企画を募集','最少社数を定員にして、成立金額を固定します。制作期間は成立の確認時に確保します。',2)+roleSelect()+`<form class="card" onsubmit="event.preventDefault();createPlan(this)">
 ${[['title','企画名'],['area','地域・募集対象'],['common','共通の調査・制作範囲'],['own','各社への納品物'],['focus','各社と確認すること'],['metric','再診の指標（人数）']].map(([k,l])=>`<label>${l}<input name="${k}" required maxlength="90"></label>`).join('')}
 <div class="grid"><label>最少社数＝定員<input name="count" type="number" min="2" max="12" required value="3"></label><label>1社負担額（円）<input name="price" type="number" required min="1000" value="30000"></label></div>
 ${['調査','制作','調整'].map((l,i)=>`<label>${l}費（円）<input name="cost${i}" required type="number" min="0" value="${[20000,60000,10000][i]}"></label>`).join('')}
 <label>制作開始日<input name="date" type="date" min="${dateISO(todayJP()+1)}" value="${dateISO(todayJP()+10)}" required></label><label>必要日数<input name="days" type="number" min="1" max="30" value="3" required></label>
 <button class="btn">募集する →</button></form>`
}
function createPlan(f){
 const v=Object.fromEntries(new FormData(f)),sum=v.count*v.price,costs=[+v.cost0,+v.cost1,+v.cost2],time=when(v.date,'00:00')
 change(db=>{
 if(sum!==costs.reduce((a,b)=>a+b))return '費用の合計を成立額 '+yen(sum)+' に合わせてください。'
 const spec=[eh(v.title),0,clinicOwner,0,+v.count,sum,eh(v.area),eh(v.common),eh(v.own),eh(v.focus)]
 db.projects.push({custom:true,spec,id:clinicOwner,index:basePools+db.projects.filter(p=>p.custom).length,costs,time,end:time+v.days*dayMs,metric:v.metric,extra:0})
 },'studio-projects')
}
function poolCount(db,i){return pools[i][3]+(db.projects.find(p=>p.index===i)?.extra||0)+db.items.filter(x=>x.pool===i&&x.state!=='取消').length}
function poolState(i){
 const db=clinicRead(),left=pools[i][4]-poolCount(db,i)
 return db.projects.find(p=>p.index===i)?.confirmed?'成立・日程確保済み':left?'あと'+left+'社で成立':'定員到達・担当者の確認待ち'
}
function projectCard(db,i){
 const p=pools[i],plan=db.projects.find(v=>v.index===i),full=poolCount(db,i)>=p[4]
 return `<article class="card" data-pool-index="${i}"><em>${poolState(i)}</em><h3>${p[0]}　${yen(p[5])}</h3>${projectTerms(plan)}
 ${plan?.confirmed?'制作日程を確保しました。':`<label>制作開始日<input type="date" min="${dateISO(todayJP()+1)}" value="${dateISO(plan?jstDay(plan.time):todayJP()+30)}"></label>${full?act('日程を確保して受理',`projectAction(${i},this,true)`,'btn'):act('架空の参加企業を1社追加',`projectAction(${i},this,false)`)}`}
 </article>`
}
function projectTerms(p){return p?`<p>制作予定　${dateISO(jstDay(p.time))} 〜 ${dateISO(jstDay(p.end)-1)}<br>${p.costs?'調査・制作・調整　'+p.costs.map(yen).join(' ／ '):''} 　体験追加 ${p.extra}社</p>`:''}
function projectAction(i,btn,approve){
 change(db=>{
 let plan=db.projects.find(p=>p.index===i)
 const id=pools[i][2],time=when(btn.closest('article').querySelector('input').value,'00:00')
 if(!(time>Date.now()))return '未来の日付を指定してください。'
 if(!plan){plan={id,index:i,time,end:time+3*dayMs,extra:0};db.projects.push(plan)}
 if(plan.confirmed)return '成立済みです。'
 if(!approve){if(poolCount(db,i)<pools[i][4])plan.extra++;return}
 if(poolCount(db,i)<pools[i][4])return '最少社数に届いていません。'
 const end=time+plan.end-plan.time
 if(occupied(db,id,time,end))return '日程が重複します。別の開始日を選んでください。'
 Object.assign(plan,{time,end,confirmed:true})
 db.items.filter(x=>x.pool===i&&x.state==='参加中').forEach(x=>x.state='制作中')
 })
}
