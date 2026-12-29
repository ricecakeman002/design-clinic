function reportLayers(p){
 const page=$('.diagnosis'),cover=$('.reportCover'),ref=$('.referral')
 const c=openCare('preview'),{dept,uncertain}=referralInfo(c)
 const sources=p?'問診9問 ＋ 写真の色分布':'問診9問・写真なし'
 cover.querySelector('.jumpCare')?.remove()
 cover.querySelector('em').prepend('01　')
 const rank=page.querySelector('.meter button')?.textContent.replace('↗','').trim()
 if(rank)cover.querySelector('h2').insertAdjacentHTML('afterend','<p class="priority">優先して見る項目　'+eh(rank)+'</p>')
 cover.insertAdjacentHTML('beforeend',`<span class="basis">${sources}　／　${uncertain?'候補':'推奨'}　${deptName(dept)}</span><p><b>まず試すこと</b>　${eh(c.focus)}</p><div class="flowTabs noprint">${act('根拠・図表','jumpReport(\'.chart\')','outline')}${act('処方箋','jumpReport(\'.rx\')','outline')}${act('相談先へ','jumpReport(\'.nextCare\')','btn')}</div>`)
 const detail=document.createElement('details')
 detail.className='reportDepth'
 detail.innerHTML='<summary>02　診断の根拠と詳しい処方箋を読む</summary><p>優先度は回答との関連性を示します。地域事例は比較の参考です。地域全体の平均値ではありません。写真は配色と明暗の確認に使います。</p>'
 const actions=page.querySelector(':scope>.action')
 const chart=page.querySelector('.chart')
 for(const el of [...page.children])if(![cover,ref,actions,chart].includes(el)&&el.id!=='status')detail.append(el)
 page.insertBefore(detail,actions)
 page.insertBefore(chart,detail)
 if(p){
 cover.insertAdjacentHTML('afterend',photoExam(p,dept))
 if(p===cafePhoto){
  detail.open=true
  page.querySelector('.examRead').insertAdjacentHTML('beforebegin',`<div class="cafeNote"><b>写真からの観察　／　カップの印と通路の位置</b><p>白いカップが木格子の中央にあり、入口は右の奥にあります。カップの横に右向きの矢印を仮置きし、通路脇の黒板にも同じカップを描きます。初めて見る人が迷わず入口を指せるか、変更前後で比べましょう。</p><small>AI生成画像と仮の回答を使った診断例です。</small></div>`)
  actions.insertAdjacentHTML('afterbegin',link('cases','← 事例集へ戻る','outline'))
 }
 cover.querySelector('.flowTabs').insertAdjacentHTML('afterbegin',act('写真の検査',"jumpReport('.photoExam')",'outline'))
 }
 ref.querySelector('.referTitle p').textContent='問診で選んだ課題　／　'+c.fields[3]
 ref.querySelector('.referTitle + p')?.remove()
}
function nextOptions(){
 return `<div class="nextCare noprint"><em>03　改善の進め方</em><h2>どこまで依頼しますか？</h2><div class="paths">
 <button onclick="openCare('self')">自分で試す<small>無料　／　今週の試作と効果の記録</small></button>
 <button class="localFirst" onclick="openCare('referral')">専門科を予約する<small>時間と料金を選ぶ・制作範囲は外来ごと</small></button>
 <button onclick="openCare('local')">制作を相談する<small>作品から担当を選び、見積もりを依頼</small></button></div>
 <details><summary>共同募集・県外の専門家との連携</summary><div class="action">${act('地域チームで相談',"openCare('team')")}${link('regional-pools','調査・取材費を分け合う','link')}</div></details><small>体験版です。外部への送信や決済はありません。</small>${reportBridge()}</div>`
}
function revealGroup(el){
 for(let p=el?.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true
}
function appointmentPreview(id){
 if(id>=6)return '<small>県外連携　／　オンライン・引き継ぎ控えのみ</small>'
 const c=consult,dept=designers[id][2].includes(c.skill)?c.skill:designers[id][2][0]
 const ts=deptSlots(clinicRead(),dept).filter(t=>t.id===id&&!t.taken)
 const match=ts.find(t=>t.price<=c.cap)
 return `<div class="nearSlot"><b>${match?'予算内の外来':ts.length?'外来（予算外）':'外来の空きなし'}</b> ${ts.length?clinicDate((match||ts[0]).time)+'　'+yen((match||ts[0]).price):''}<br>制作相談　${c.limit===1&&designers[id][4]>3||c.cap<designers[id][4]*10000?'予算の再確認が必要':'範囲と金額は見積もりで確定'}</div>`
}
function personalSchedule(db,i,id,book){
 const times=deptSlots(db,i).filter(t=>!t.taken&&t.id===id)
 const dates=[...new Map(times.map(t=>[jstDay(t.time),t.time])).keys()].slice(0,3)
 return `<article class="designerDay" id="designerDay${id}"><div class="personalHead">${identity(id)}<span>次の空き　${nextDesignerTime(db,i,id)}</span></div>
 <div class="matchBody"><div class="workCover">${caseArt(id,topWork(id,i,book))}</div><div><p>${designers[id][5]}</p><div class="flowTabs">${dates.map(d=>act(dateISO(d).slice(5).replace('-','/')+'・'+times.filter(t=>jstDay(t.time)===d).length+'枠',`showPersonalDay(${id},'${dateISO(d).slice(0,7)}',${d})`)).join('')}</div></div></div>
 <details class="personalMonth"><summary>個人カレンダーを開く</summary>${scheduleCalendar(db,i,id,book)}</details><details><summary>全日程を一覧で見る</summary>${hourList(db,id,i,Infinity,book)}</details>
 ${book?`<div class="action">${act('この人の外来を見る',`chooseDept(${i},${id})`)}${act('作品とプロフィール',`consult.skill=${i};consult.covers={};location.hash='care-person${id}'`,'link')}</div>`:''}</article>`
}
function deptStats(db,i){
 const ts=deptSlots(db,i).filter(t=>!t.taken)
 return ts.length?`<p>最短　${clinicDate(ts[0].time)}<br>外来料金　${yen(Math.min(...ts.map(t=>t.price)))}〜</p>`:'<p>現在の空きはありません</p>'
}
let visualPick=null
function localHighlights(){
 const db=clinicRead()
 const slots=clinicSlots(db).filter(t=>!t.taken&&!t.locked&&monthly(db,t)<(db.limits[t.id]||20)&&t.depts.some(i=>t.type!==4||specialistFree(db,reviewer(i),t.time)))
 const week=slots.filter(t=>jstDay(t.time)<todayJP()+7)
 const people=[...new Set(week.map(t=>t.id))]
 return `<section class="okpage branchHighlights">
 <em>OKAYAMA　／　岡山院の特徴</em><h2>地域を知る人と、小さく試せます。</h2>
 <div class="valueTrio">${[['01','県内の企業を優先','開催判定までの相談枠は岡山の事業者向け。金額で予約の順番は変わりません。'],['02','地域の事例から考える','倉敷の看板や岡山の贈答品など、近い場面から具体策を探せます。'],['03','少ない予算でも相談','短時間の外来で一か所から。取材や撮影は地域の共同募集で費用を分担できます。']].map(([n,t,p])=>`<div><em>${n}</em><h3>${t}</h3><p>${p}</p></div>`).join('')}</div>
 <div class="localWeek"><em>本日から7日間　／　体験用の出診表</em><h2>今週の岡山院</h2><p>${people.length}人が出診予定　・　空き ${week.length}枠　${week.length?'／　'+yen(Math.min(...week.map(t=>t.price)))+'〜':''}</p>
 <div class="valueTrio">${people.slice(0,3).map(id=>{
 const t=week.find(x=>x.id===id)
 return `<a href="#department${t.depts.find(i=>t.type!==4||specialistFree(db,reviewer(i),t.time))}">${identity(id)}<strong>${clinicDate(t.time)} →</strong><p>${services[t.type][0]}　${yen(t.price)}</p></a>`
 }).join('')||'今週は空きがありません。翌週以降の予定をご確認ください。'}</div></div>
 <h2>6つの専門科</h2><div class="valueTrio">${departments.map(([name,areas],i)=>`<a href="#department${i}">${specialtyArt(i)}<b>${name} →</b><p>${areas}</p><small>今週の空き ${week.filter(t=>t.depts.includes(i)&&(t.type!==4||specialistFree(db,reviewer(i),t.time))).length}枠</small></a>`).join('')}</div><small>複数科で共有する枠は、院全体では1枠として数えます。</small></section>`
}
function faqArea(){
 return `<section class="okpage faqArea"><h2>受診の流れ</h2><ol class="process">${['総合問診 9問','カルテを読む','専門科を選ぶ','外来・制作相談','改善を記録・再診'].map(v=>`<li>${v}</li>`).join('')}</ol>
 <h2>よくあるご質問</h2>${[['全国版との違いは？','岡山での仕事に時間を確保したデザイナーに、出診日や料金を見ながら相談できます。県外の候補を含めて作品を比較することもできます。'],['写真は必要ですか？','いいえ。9問の回答だけで診断できます。写真があると色の割合と白黒での見え方を確認できます。'],['最初の問診に費用はかかりますか？','問診とカルテは無料です。外来は表示料金、制作は個別見積もりです。この体験版では支払いは発生しません。'],['予約したらすぐに確定しますか？','申込後、担当者が受理します。48時間前の成立条件を満たすと開催が確定します。'],['相談した内容はどこに残りますか？','申込とカルテはこのブラウザに保存されます。入力途中の内容は再読み込みで失われます。外部には送信しません。']].map(([q,r])=>`<details><summary>${q}</summary><p>${r}</p></details>`).join('')}<div class="action">${link('start','無料で問診を始める →')}</div></section>`
}
function optionBox(){
 const paths=[['商品・サービスを売りたい','販路・商品・パッケージ',0,0],['お店にもっと来てほしい','入口・店内・売場',4,-1],['会社の魅力を伝えたい','事業紹介・ブランディング',1,3],['一緒に働く人を増やしたい','採用・会社説明会',6,2],['どこから直すか分からない','まず課題を一緒に整理',8,5]]
 return `<em>総合診療科　／　無料・写真は任意</em><h1>どんなことを改善したいですか？</h1><p>9問の回答からカルテを作り、専門科をご案内します。選んだ目的は途中で変更できます。</p><div class="grid intentGrid">${paths.map(([n,p,i,g])=>`<button class="businessCard" onclick="startIntent(${g})">${art(i)}<div><b>${n} →</b><p>${p}</p></div></button>`).join('')}</div><div class="action">${a.length?link("q1","入力中の問診に戻る","outline"):""}${act('企業の総合問診',"begin(true)",'link')}${act('店舗の総合問診',"begin(false)",'link')}</div>`
}
function startIntent(g){
 begin(g>=0)
 if(g>=0)a[2]=g
}
function styleChoices(){
 const labels=['主役が明確','情報が多い','印象が弱い','判断が難しい']
 return `<details class="visualTest" ${visualPick!=null?'open':''}><summary>見た目のミニ問診（任意）</summary><p>今の見え方に近いものは？　回答をカルテの試作に反映します。</p><div class="styleGrid">${labels.map((v,i)=>`<button type="button" aria-pressed="${visualPick===i}" onclick="chooseStyle(${i},this)"><span class="styleMock mock${i}" aria-hidden="true">${i===3?'？':'<i></i><i></i><i></i><i></i>'}</span>${v}</button>`).join('')}</div><p role="status">${visualPick!=null?styleTip(visualPick):''}</p></details>`
}
function chooseStyle(i,el){
 consult=null;visualPick=i===visualPick?null:i
 el.closest('.visualTest').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===visualPick))
 el.closest('.visualTest').querySelector('[role=status]').textContent=styleTip(visualPick)
}
function styleTip(i){
 return ['主役は保ち、価格や次の行動を示す一行が続いて読めるか確認しましょう。','情報を一つずつ隠し、主役と次の行動だけを残した案と比べましょう。','一か所だけに強い色を使い、3秒後に思い出せる特徴を聞きましょう。','初めて見る人に、最初に目に入るものを指してもらいましょう。'][i]||''
}
function guideProgress(pro){
 const n=guideLevel(pro)
 return `<div class="guideProgress"><b>使い方ガイド　${n} / 3</b><progress value="${n}" max="3"></progress>${act(n===3?'もう一度見る':'続きを見る',`resumeGuide(${+pro},${n})`,'link')}</div>`
}
function guideLevel(pro){
 try{return +localStorage.getItem('ok.guide.'+(+pro))||0}catch{return 0}
}
function guideMark(level){
 try{localStorage.setItem('ok.guide.'+(+creative),String(Math.max(level,guideLevel(creative))))}catch{}
}
function resumeGuide(pro,n){
 const route=(pro?['studio','regional-new','studio-requests','studio']:['home','sample','departments','home'])[n]
 tour.active=true;tour.designer=!!pro
 if(location.hash==='#'+route)guideStart()
 else location.hash=route
}
function deptDirectory(db){
 const c=consult?.sample?null:consult
 const mainDept=c?referralInfo(c).dept:-1
 const ids=departments.map((_,i)=>i).sort((a,b)=>Number(b===mainDept)-Number(a===mainDept))
 return branchTitle('専門科と出診表','総合問診のあとなら、カルテを引き継いで希望の時間に申し込めます。')+`<div class="action">${c?link(c.origin,'カルテに戻る','outline'):link('start','総合問診を始める →')}</div><div class="grid clinicGrid">${ids.map(i=>{
 const [name,areas,desc]=departments[i]
 const count=deptSlots(db,i).filter(t=>!t.taken).length
 return `<a class="card deptChoice specialty${i}" href="#${c?'refer':'department'}${i}">${specialtyArt(i)}${i===mainDept?`<div class="caseHint">あなたにおすすめ　／　${eh(c.goal)}<br>${eh(c.focus)}</div>`:''}<em>${areas}</em><h3>${name} →</h3><p>${desc}</p><small>県内担当 ${designers.slice(0,6).filter(d=>d[2].includes(i)).length}人　空き ${count}枠</small>${deptStats(db,i)}</a>`
 }).join('')}</div>`
}
