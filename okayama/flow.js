let deskFilter=0
function submitProduction(){
 const c=consult,id=c.selected
 if(c.completed||id==null)return
 if(c.sent&&clinicRead().items.some(x=>x.key===c.sent)){
 c.completed=true;location.hash='care-finish';return
 }
 const db=clinicRead(),remote=id>=6
 const topic=deptName(c.skill)+'・制作相談',time=Date.now()
 const brief=['参考作品　'+worksOf(id)[c.piece].work,['相談方法はおまかせ','対面希望','オンライン希望'][c.mode],...c.fields.map((v,i)=>v?labels[i]+'　'+v:'').filter(Boolean),c.withReport?c.summary:''].filter(Boolean).join('\n')
 const item={key:uid(),id,dept:c.skill,topic,time,client:customer,production:true,remote,sample:c.sample,price:0,state:remote?'引継ぎ控え':'審査待ち',industry:c.fields[1],area:c.fields[0],focus:c.fields[3],brief,metric:c.metric,log:[],photo:c.withPhoto?c.image?.src:null}
 try{item.record=addRecord(c)}catch(e){noticeLocal(e.message);return}
 db.items.unshift(item)
 if(!clinicWrite(db))return
 c.completed=true;c.sent=item.key
 if(!remote)clinicOwner=id
 location.hash='care-finish'
}
function productionReceipt(c){
 const x=clinicRead().items.find(x=>x.key===c.sent)
 if(!x)return link('regional-mine','申込履歴へ')
 return `<h1>${x.remote?'引き継ぎ内容を保存しました':'制作相談を受け付けました'}</h1><div class="lead">${identity(x.id)}<p>${x.remote?'全国版への引き継ぎ用の控えです。県外には送信されません。':'岡山院の受診依頼に反映しました。担当者が範囲・料金・納期を提案し、あなたが同意した後に制作を始めます。'}</p><b>${x.state}　／　デモ体験</b></div><div class="action">${link('regional-mine','申込・納品を見る →')}${x.remote?'':taskLink(x,true)}${link('history','マイカルテ','link')}</div><details><summary>相談内容の控え</summary>${shared()}</details>`
}
function routeSlot(dept,id,type,key){
 const slot=deptSlots(clinicRead(),dept).find(t=>t.id===id&&t.key===key&&!t.taken)
 if(!slot){noticeLocal('空き状況が変わりました。別の時間を選んでください。');render();return}
 const c=consult
 if(!c){location.hash='start';return}
 if(slot.price>c.cap){chooseDept(dept,id,type,key);return}
 if(c.skill!==dept){c.covers={};c.skill=dept;c.selected=null}
 clinicType=type;clinicPerson=id;clinicBudget=c.cap;c.slotHint=key
 const back=location.hash.slice(1),personal=$('.personalGroup')?.hidden===false
 requestSlot(key)
 if(clinicDraft)Object.assign(clinicDraft,{back,personal})
}
function requestList(tasks,db){
 const groups=[['すべて'],['新着','審査待ち','資料確認'],['資料・返答待ち','資料待ち','変更提案','見積提示','繰上げ確認','キャンセル待ち'],['受理済み','受理','参加中','継続相談'],['制作中','制作中','修正依頼'],['納品済み','納品済'],['完了','完了']]
 const tab=groups[deskFilter]||groups[0]
 const visible=tasks.filter(x=>!deskFilter||tab.slice(1).includes(x.state))
 return `<div class="flowTabs">${groups.map(([name,...states],i)=>`<button aria-pressed="${i===deskFilter}" onclick="deskFilter=${i};render()">${name} ${tasks.filter(x=>!i||states.includes(x.state)).length}</button>`).join('')}</div>${visible.map(x=>caseCard(x,true)+taskLink(x,false)).join('')||'<p>該当する依頼はありません。</p>'}${!tasks.length?exampleButton(db):''}`
}
function quoteForm(x){
 return `<form class="estimate" onsubmit="event.preventDefault();caseMove('${x.key}','estimate',this)"><label>制作範囲・納品形式・含まない作業<textarea required name="note" maxlength="700"></textarea></label><div class="grid"><label>見積額（円）<input type="number" min="1" max="100000000" name="amount" required></label><label>作業時間（分）<input type="number" min="1" max="100000" name="effort" required></label><label>納品予定<input type="date" min="${dateISO(todayJP())}" name="due" required></label></div><button class="btn">見積もりを提示 →</button></form>`
}

function viewSchedules(person,scroll=false){
 const tabs=$('.findBy')
 $('.deptOverview').hidden=person
 $('.personalGroup').hidden=!person
 tabs.querySelectorAll('button').forEach((btn,i)=>btn.setAttribute('aria-pressed',i===+person))
 if(scroll)tabs.scrollIntoView({block:'start'})
}
function topWork(id,dept,book){
 const order=book?orderFor(id):worksOf(id).map((_,j)=>j)
 return order.find(j=>lenses[id]?.[j]?.[0]===dept)??order[0]
}
function stayInTouch(x,pro){
 const notes={
 '審査待ち':['担当者が内容を確認します。','範囲と日程を確認し、受理または追加質問へ。'],
 '資料待ち':['補足を入力して担当者に返しましょう。','企業からの補足を待っています。'],
 '受理':x.production?['担当者の見積もりをお待ちください。','金額、作業範囲、納期を企業に提示してください。']:['開催の成立判定をお待ちください。','出診表で受付状況を確認できます。'],
 '見積提示':['内容を確認し、進めるかどうか選んでください。','企業の判断を待っています。'],
 '制作中':['納品後、こちらで確認できます。','成果物と説明を納品してください。'],
 '納品済':['成果物を確認し、完了を押してください。','企業の確認を待っています。'],
 '完了':['効果を記録すると再診時に比較できます。','活動分析で実働時間を入力できます。']
 }
 return notes[x.state]?`<div class="caseHint">${notes[x.state][+pro]}</div>`:''
}
let focusCase=null
function openCase(key,pro){
 const x=clinicRead().items.find(x=>x.key===key)
 if(!x||x.remote&&pro){noticeLocal('この依頼は開けません。');return}
 if(pro){clinicOwner=x.id;deskFilter=0}
 else customer=x.client??0
 focusCase=key
 const route=pro?'studio-requests':'regional-mine'
 if(location.hash==='#'+route)render()
 else location.hash=route
}
function afterRoute(h){
 nationalSections(h)
 if(focusCase&&(h==='studio-requests'||h==='regional-mine')){
 const node=document.getElementById('request-'+focusCase)
 focusCase=null
 if(node){
 node.dataset.current='true'
 node.tabIndex=-1
 node.focus({preventScroll:true})
 node.scrollIntoView({block:'start'})
 }
 }
 if(clinicDraft?.back===h&&consult?.slotHint){
 const root=$('.deptOverview .okSchedule')||$('.artistCalendar .okSchedule')
 if(!root)return
 revealGroup(root)
 const d=jstDay(clinicDraft.time)
 if(clinicDraft.personal&&$('.personalGroup'))showPersonalDay(clinicDraft.id,dateISO(d).slice(0,7),d)
 else moveSchedule(root,dateISO(d).slice(0,7),d)
 }
}
function taskLink(x,pro){
 return act(pro?'担当者としてこの依頼を見る →':clients[x.client]+'側でこの依頼を見る →',`openCase('${x.key}',${pro})`,'link')
}
function projectOwnerLink(id){
 return act('担当者の共同制作へ',`clinicOwner=${id};location.hash='studio-projects'`,'link')
}
function appointmentChoices(id){
 if(id>=6)return ''
 const skill=designers[id][2].includes(consult.skill)?consult.skill:designers[id][2][0]
 const ts=deptSlots(clinicRead(),skill).filter(t=>t.id===id&&!t.taken)
 return `<div class="card"><em>外来相談　／　${deptName(skill)}</em><h3>${ts.length?'空き '+ts.length+'枠　・　'+yen(Math.min(...ts.map(t=>t.price)))+'〜':'空きなし'}</h3><p>外来は選んだ時間とメニューの範囲のみ。印刷・施工は含みません。別の制作は見積もりから始めます。</p><div class="action">${act('外来メニューを比較',`clinicBegin(${id})`)}${contactButton(id)}</div></div>`
}
