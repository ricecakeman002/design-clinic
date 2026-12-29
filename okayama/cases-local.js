const clientPick=()=>`<label>体験する企業　<select onchange="customer=+this.value;render()">${clients.map((n,i)=>`<option value="${i}" ${customer===i?'selected':''}>${n}</option>`).join('')}</select></label>`
const byCompany=x=>(x.client??0)===customer&&!x.outside
const sameMonth=(a,b)=>dateISO(jstDay(a)).slice(0,7)===dateISO(jstDay(b)).slice(0,7)
function monthly(db,s){
 return db.items.filter(x=>x.id===s.id&&x.day&&sameMonth(x.time,s.time)&&(holds(x)||x.state==='完了')).length
}
function nextWaiting(db,s){
 if(!s||s.locked||s.closed)return
 const free=clinicSlots(db).filter(t=>t.day===s.uid&&!t.taken)
 for(const x of rows(db,s).reverse()){
 if(x.state!=='キャンセル待ち'||!free.length||monthly(db,s)>=(db.limits[s.id]||20))continue
 const index=free.findIndex(t=>specialistFree(db,x.partner,t.time));if(index<0)continue
 const slot=free.splice(index,1)[0]
 Object.assign(x,{state:'繰上げ確認',slot:slot.key,time:slot.time})
 }
}
function requestSlot(k,wait=false){
 const db=clinicRead(),t=clinicSlots(db).find(y=>y.key===k),c=consult
 if(!t||!c||!t.depts.includes(c.skill))return
 const j=c.covers?.[t.id]??orderFor(t.id)[0]
 clinicDraft={key:uid(),dept:c.skill,slot:k,id:t.id,day:t.day,time:t.time,type:t.type,price:t.price,client:customer,wait,
 industry:c.fields[1],topic:fixes[c.skill],metric:c.metric,focus:t.type===3&&c.trial?repeatNote(c):c.focus,area:c.fields[0],partner:t.type===4?reviewer(c.skill):null,
 brief:'受診科　'+deptName(c.skill)+'\n'+[1,2,3,4,5,6,7,8].map(i=>labels[i]+'　'+c.fields[i]).join('\n')+'\n参考作品　'+worksOf(t.id)[j].work,
 record:c.record,photo:c.image?.src}
 location.hash='regional-check'
}
const prepInfo=[
 '相談したい点と現状の写真かメモをご用意ください。終了後1営業日以内に相談メモをお渡しします。',
 '対象の1ページと変更できない要素をご用意ください。90分は制作時間。3営業日以内にPDFを納品。編集データは含みません。',
 '所在地・見学範囲を事前に確認。60分は現地時間。交通費に合意してから受理し、翌営業日までにメモを納品。',
 '前後の人数と試したことをご用意ください。翌営業日までに比較メモを納品。',
 '現状資料と確認したい専門分野を共有。3営業日以内に提案書と引き継ぎメモを納品。']
function clinicCheck(){
 const x=clinicDraft
 if(!x)return clinicHome()
 const s=byId(clinicRead(),x.day)
 return branchTitle(x.wait?'空きが出たら相談する':'相談内容を確認',x.topic,1)+`<form class="card" onsubmit="event.preventDefault();clinicCommit(this)"><em>${clients[x.client]}　／　申込内容</em>${clinicSummary(x)}
 <p>${prepInfo[x.type]||''}</p><p>${s?'成立判定 '+clinicDate(s.deadline)+' ・ '+(s.grant?1:s.min)+'社から開催。受理・成立前は取消可能。成立後は運営と調整。':''}</p>
 <p>${x.wait?'満席時は日程内の空きを先着順でご案内。繰り上げ後に日時を確認してください。':''}</p>
 <p>地域　${eh(x.area)}</p>
 <label>担当者に渡すカルテ<textarea data-prefill name="brief" rows="7" maxlength="1400">${eh(x.brief||'')}</textarea></label>
 <label>今回試すこと<textarea data-prefill required maxlength="500" name="focus">${eh(x.focus)}</textarea></label><p>再診で比べること　${eh(x.metric)}</p>
 ${x.photo?'<label><input name="photo" type="checkbox"> 診断の写真も渡す</label>':''}
 ${attachmentInput('参考資料')}
 <label><input type="checkbox" name="local" required> 岡山県内で事業を行い、対象地域・条件に該当します（体験）</label>
 <p>実際の問診は申込時にマイカルテへ保存します。保存はこのブラウザのみ。実際の送信・契約・決済はありません。</p>
 <div class="action">${link(x.pool!=null?'regional-pool'+x.pool:x.repeat?'regional-mine':x.back||'regional-menu','← 戻る','outline')}<button class="btn">${x.wait?'待ち列に登録':'申請する'} →</button></div></form>`
}
const attachmentInput=label=>`<label>${label}（任意・PDF / JPEG / PNG、500KBまで）<input type="file" name="material" accept="application/pdf,image/jpeg,image/png"></label>`
async function attachment(form){
 const f=form?.elements?.material?.files[0]
 if(!f)return null
 if(f.size>500000||!['application/pdf','image/jpeg','image/png'].includes(f.type))throw Error('500KB以内のPDF・JPEG・PNGを選んでください。')
 return {name:f.name,url:await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(Error('読込失敗'));r.readAsDataURL(f)})}
}
const fileLink=f=>f?`<a class="link" download="${eh(f.name)}" href="${eh(f.url)}">↓ ${eh(f.name)}</a>`:''
async function clinicCommit(form){
 const x=clinicDraft
 const focus=form.elements.focus.value.trim()
 if(!x||!focus||!form.elements.local.checked)return noticeLocal('確認欄と相談内容を入力してください。')
 let file
 try{file=await attachment(form)}catch(e){return noticeLocal(e.message)}
 change(db=>{
 const s=byId(db,x.day)
 const slot=clinicSlots(db).find(t=>t.key===x.slot)
 if(db.items.some(y=>y.key===x.key))return '受付済みです。'
 if(x.pool!=null){
 if(poolCount(db,x.pool)>=pools[x.pool][4]||db.items.some(y=>y.pool===x.pool&&byCompany(y)&&activeCase(y)))return '満員または参加済みです。'
 }else{
 if(!s||s.locked||!slot||!slot.depts.includes(x.dept)||(!x.wait&&!clinicAllowed(slot,true))||(!x.repeat&&x.price>clinicBudget)||!specialistFree(db,x.partner,x.time))return '条件が変わりました。枠を選び直してください。'
 if(db.items.some(y=>y.client===x.client&&y.id===x.id&&y.day&&activeCase(y)))return '同じ担当への進行中の申込は待機を含め1社1件です。完了後に再度申し込めます。'
 if(!x.wait&&monthly(db,s)>=(db.limits[x.id]||20))return '今月の受付上限に達しました。'
 }
 if(x.pool==null&&!x.repeat&&consult){try{x.record=addRecord(consult)}catch(e){return e.message}}
 const entry={...x,focus,brief:form.elements.brief.value,file,photo:form.elements.photo?.checked?x.photo:null,log:[],state:x.pool!=null?'参加中':x.wait?'キャンセル待ち':'審査待ち'}
 db.items.unshift(entry);clinicOwner=x.id;focusCase=x.key
 if(x.wait)nextWaiting(db,s)
 clinicDraft=null
 },'regional-mine')
}
function caseCard(x,pro=false){
 const name=clients[x.client]||'自社',db=clinicRead(),s=byId(db,x.day)
 const state=x.state||'旧予約',actX=(op,t,style)=>actionFor(x,op,t,style)
 const log=(x.log||[]).map(m=>`<p><b>${m.who}</b>　${eh(m.text)} ${fileLink(m.file)}</p>`).join('')
 const input=(op,label,upload=false)=>`<form onsubmit="event.preventDefault();caseMove('${x.key}','${op}',this)"><label>${label}<textarea maxlength="700" required name="note"></textarea></label>${upload?attachmentInput('ファイル'):''}<button class="btn">${label} →</button></form>`
 let controls=''
 if(pro){
 if(['審査待ち','資料確認'].includes(state)){
 const alt=x.production?[]:clinicSlots(db).filter(t=>t.id===x.id&&t.depts.includes(x.dept)&&t.type===x.type&&t.price===x.price&&!t.locked&&!t.taken&&(t.day===x.day||sameMonth(x.time,t.time)||monthly(db,t)<(db.limits[t.id]||20)))
 controls=actX('accept','受理する','btn')+actX('decline','辞退する')+`<details><summary>資料の追加を依頼</summary>${input('ask','確認事項を送る')}</details>`+(alt.length?`<details><summary>同じ料金の別枠を提案</summary>${alt.map(t=>act(clinicDate(t.time),`caseMove('${x.key}','move',this,'${t.key}')`)).join('')}</details>`:'')
 }
 if(state==='受理')controls=x.production?quoteForm(x):'成立判定待ち。日程欄から締切を体験できます。'
 if(['制作中','修正依頼'].includes(state))controls=input('deliver','成果物・提案内容を納品',true)
 if(state==='継続相談')controls=input('quote','次回の範囲・金額・納期を提案')
 }else{
 if(x.production&&state==='見積提示'&&!x.round)controls=actX('again','見積もりに同意して制作へ','btn')+actX('cancel','今回は見送る')
 if(state==='資料待ち')controls=input('answer','補足資料を返す',true)
 if(state==='変更提案')controls='新しい時間　'+clinicDate(x.newTime)+actX('yes','変更に同意')+actX('no','元の時間を希望')
 if(state==='繰上げ確認')controls=actX('yes','この日時で申し込む')
 if(state==='納品済')controls=actX('finish','確認して完了','btn')+(!x.revised&&(x.type===1||x.pool!=null)?input('revise','修正を1回依頼'):'')
 if(['完了','継続相談','見積提示'].includes(state)&&!(x.production&&state==='見積提示'&&!x.round)){
 controls=(x.record&&records.some(r=>r.id===x.record)?link('saved'+x.record,'診断結果','link'):'')+outcome(x)+`<div class="repeatBox">${repeatActions(x)}</div>`+actX('consent',x.consent?'実績への掲載を取り消す':'匿名で実績への掲載を許可')
 if(state==='完了')controls+=input('continue','同じ担当に次の相談をする')
 if(state==='見積提示')controls+=actX('again','提案に合意し制作へ')+actX('stop','今回は見送る')
 }
 if(['審査待ち','資料待ち','資料確認','変更提案','繰上げ確認','キャンセル待ち','受理','参加中'].includes(state))controls+=actX('cancel','申込を取り消す','link')
 if(state==='参加中'&&x.pool!=null)controls+=link('regional-pool'+x.pool,'共同募集を見る','link')
 if(state==='制作中'&&x.day)controls+=actX('requestCancel','運営に取消を相談','link')
 }
 return `<article class="card caseEntry" id="request-${x.key}"><em>受付 ${eh(x.key.slice(0,6).toUpperCase())}　／　${name}　／　${state}　${s&&!s.locked?'・ 仮受付':''}</em>${stayInTouch(x,pro)}${clinicSummary(x)}${x.industry?'<small>'+eh(x.industry)+'　／　'+eh(x.area)+'</small><br>':''}${pro&&s?'<p>判定 '+clinicDate(s.deadline)+' ・ 1社あたり '+yen(payout(s))+' ・ '+(s.step-s.gap)+'分</p>'+act('該当日の出診表へ',`showDeskDay(${jstDay(s.time)})`,'link'):''}<b>${eh(x.topic)}</b><p>${eh(x.focus)}</p>
 <details><summary>受診カルテ・資料</summary><p class="memo">${eh(x.area)}　${eh(x.brief)}</p><p>確認指標　${eh(x.metric)}</p>${fileLink(x.file)}${x.photo?`<img class="snap" src="${x.photo}" alt="共有された写真">`:''}</details>
 ${log}<div class="caseControls">${controls}</div>${!pro&&x.state&&!x.remote?taskLink(x,true):''}</article>`
}
async function caseMove(k,op,el,arg){
 const note=el.elements?.note?.value.trim()
 if(note==='')return noticeLocal('内容を入力してください。')
 let file
 try{file=await attachment(el)}catch(e){return noticeLocal(e.message)}
 change(db=>{
 const x=db.items.find(y=>y.key===k)
 if(!x)return '再読み込みしてください。'
 const s=byId(db,x.day)
 const moves={estimate:'見積提示',resume:'制作中',accept:'受理',decline:'辞退',ask:'資料待ち',answer:'資料確認',move:'変更提案',yes:'審査待ち',no:'審査待ち',deliver:'納品済',finish:'完了',revise:'修正依頼',cancel:'取消',continue:'継続相談',quote:'見積提示',again:'制作中',stop:'完了',requestCancel:'取消相談'}
 const allowed={estimate:['受理'],accept:['審査待ち','資料確認'],move:['審査待ち','資料確認'],ask:['審査待ち','資料確認'],decline:['審査待ち','資料確認'],answer:['資料待ち'],yes:['変更提案','繰上げ確認'],no:['変更提案'],deliver:['制作中','修正依頼'],finish:['納品済'],revise:['納品済'],cancel:['審査待ち','資料待ち','資料確認','変更提案','繰上げ確認','キャンセル待ち','受理','参加中','取消相談'],requestCancel:['制作中'],resume:['取消相談'],continue:['完了'],quote:['継続相談'],again:['見積提示'],stop:['見積提示'],consent:['完了','継続相談','見積提示']}
 if(x.production&&x.state==='見積提示'&&!x.round)allowed.cancel.push('見積提示')
 if(!allowed[op]?.includes(x.state))return '状況が変わりました。もう一度開いてください。'
 if(op==='consent'){x.consent=!x.consent;return}
 if(s?.closed)return '締切を過ぎました。'
 if(s?.locked&&['ask','move','accept','decline','answer','yes','no'].includes(op))return '受付は終了しました。'
 if(op==='move'){
 const slot=clinicSlots(db).find(t=>t.key===arg&&t.id===x.id&&t.depts.includes(x.dept)&&t.price===x.price&&t.type===x.type&&!t.locked&&!t.taken)
 if(!slot||!specialistFree(db,x.partner,slot.time))return '空きがありません。'
 x.proposed=arg;x.newTime=slot.time;x.newDay=slot.day
 }
 if(op==='yes'&&x.proposed){
 const target=byId(db,x.newDay)
 if(!target||target.locked||target.closed||!specialistFree(db,x.partner,x.newTime)||(!sameMonth(x.time,x.newTime)&&monthly(db,target)>=(db.limits[x.id]||20)))return '提案枠が締切または満席です。元の時間を選んでください。'
 x.slot=x.proposed;x.time=x.newTime;x.day=x.newDay
 }
 if(['yes','no','cancel','decline'].includes(op))delete x.proposed
 if(op==='estimate'){
 if(!x.production||!el.checkValidity())return '金額・時間・納期をご確認ください。'
 x.price=+el.elements.amount.value;x.effort=+el.elements.effort.value;x.due=el.elements.due.value
 }
 if(op==='again'&&x.production&&!x.round)x.agreed=Date.now()
 if(op==='revise')x.revised=true
 if(op==='again'){x.round=x.production&&!x.round?1:(x.round||1)+1;x.revised=false}
 x.state=moves[op]
 if(op==='finish')x.completedAt=Date.now()
 x.log.push({who:['estimate','accept','decline','ask','move','deliver','quote'].includes(op)?'担当':'企業',text:note||x.state,file})
 if(s)db.days.filter(day=>day.id===s.id&&!day.closed).sort((a,b)=>a.time-b.time).forEach(day=>nextWaiting(db,day))
 },'')
}
function clinicMine(){
 const items=clinicRead().items.filter(byCompany)
 return branchTitle('申込と納品','担当者と同じカルテで、資料のやり取りから改善の記録まで。',3)+clientPick()+['外来予約・共同制作','制作相談'].map((title,i)=>'<h2>'+title+'</h2>'+(items.filter(x=>+!!x.production===i).map(x=>caseCard(x)).join('')||'<p>申込はありません。</p>')).join('')+link('history','マイカルテ','link')
}
function slotButton(db,t){
 const s=byId(db,t.day)
 const full=monthly(db,s)>=(db.limits[s.id]||20)
 if((t.taken||full)&&clinicSlots(db).find(y=>y.day===t.day&&(full||y.taken))?.key!==t.key)return ''
 const wait=full||t.taken
 return act((consult.slotHint===t.key?'★ 選択中　':'')+(wait?'同日のキャンセル待ち　':'')+clinicDate(t.time)+'　'+yen(t.price)+' →',`requestSlot('${t.key}',${wait})`,'slot')
}
function bookRepeat(k,slotKey){
 const db=clinicRead(),x=db.items.find(y=>y.key===k),t=clinicSlots(db).find(y=>y.key===slotKey)
 if(!x||!t||!clinicAllowed(t,true))return noticeLocal('空きがありません。')
 clinicDraft={key:uid(),dept:x.dept??t.depts[0],slot:t.key,id:t.id,day:t.day,time:t.time,type:3,price:t.price,client:customer,topic:x.topic,area:x.area,metric:x.metric,focus:repeatNote(x),brief:x.brief,record:x.record,repeat:true}
 location.hash='regional-check'
}
function addRecord(c){
 if(c.sample)return
 if(c.record&&records.some(r=>r.id===c.record))return c.record
 const r={id:Date.now(),visualPick:c.visualPick,business:c.biz,v:c.answers,p:c.image,date:new Date().toLocaleDateString('ja-JP')}
 try{localStorage.setItem(key,JSON.stringify([r,...records]));records.unshift(r);c.record=r.id;return r.id}
 catch{throw Error('カルテを保存できません。端末の空き容量を確認してください。')}
}
function caseTrail(id){
 const linked=clinicRead().items.filter(x=>x.record===id&&byCompany(x))
 return linked.length?`<div class="caseTrail">${linked.map(x=>`<p>${x.production?"制作相談":"外来"}　${clinicDate(x.time)}　${designers[x.id][0]}　${x.state}　${taskLink(x,false)}</p>`).join('')}</div>`:''
}
