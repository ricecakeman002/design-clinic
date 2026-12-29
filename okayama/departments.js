// Department IDs align with the six portfolio specialties.
const departments=[
 ['サイン・空間デザイン科','入口・看板・店内の動線','来店前の目印から入口まで、どこで手がかりが途切れるかを確かめます。',6],
 ['パッケージデザイン科','包装・値札・売場','商品を手に取る前に、違いや価格、贈る相手に合う量が伝わるかを見ます。',0],
 ['ブランドデザイン科','ロゴ・配色・印象の統一','形や色、言葉のうち、媒体が変わっても残す特徴を決めます。',3],
 ['グラフィックデザイン科','提案書・メニュー・印刷物','見出し、図、条件の順番を整理して、一枚で判断できるようにします。',1],
 ['採用・広報デザイン科','採用案内・会社紹介','働く場面と応募までの手順を、初めて読む人の目線で整理します。',2],
 ['Web・UI/UX科','ウェブ・SNS・予約画面','最初の画面から問い合わせや予約まで、迷う操作を探します。',7]]
const deptName=i=>departments[i]?.[0]||'総合診療科'
const deptList=ids=>ids.map(deptName).join(' ／ ')
const sessionDepts=s=>s.depts||designers[s.id][2]
const designerRoutes=['studio','regional-manage','regional-new','regional-plan','studio-hours','studio-profile','studio-projects','studio-requests']
const businessNav=[['home','ホーム'],['start','総合問診'],['departments','専門科・出診表'],['regional','地域外来'],['cases','事例集'],['history','マイカルテ'],['regional-mine','申込・納品'],['about','岡山院とは']]
const designerNav=[['studio','ホーム'],['studio-requests','受診依頼'],['studio-hours','出診表'],['regional-new','外来日をつくる'],['studio-projects','共同制作'],['studio-profile','所属科・実績'],['regional-manage','報酬・活動分析']]
function gatePage(){
 return `<div class="gate">${langButton()}<div class="gateNational">${nationalEntry()}</div><div class="adminEntry"><a href="#regional-ops">運営室</a><button type="button" onclick="openAdmin()">管理者</button></div><div class="gateLogo"><div class="brand"><img src="logo.png" alt=""><span>デザインクリニック<small>岡山院　OKAYAMA</small></span></div></div>
 ${['企業の方へ','デザイナーの方へ'].map((label,j)=>`<a class="door" href="#${j?'studio':'home'}"><small>${j?'FOR DESIGNERS':'FOR BUSINESS'}</small><h2>${label}</h2><p>${j?'自分のペースで、岡山の企業と仕事をする。':'無料の9問で専門科へ。写真なしでも診断できます。'}</p><span aria-hidden="true" class="pup okGateDog ${j?"denimDog":"peachDog"}"></span><strong>${j?'デザイナー室を開く':'デザインの相談をする'}　→</strong></a>`).join('')}</div>`
}
function roleShell(h){
 const gate=!h||h==='welcome'
 creative=designerRoutes.includes(h)
 document.body.classList.toggle('choosing',gate)
 document.body.classList.toggle('creative',creative)
 $('header').hidden=$('footer').hidden=gate
 if(gate){guideStop();return}
 const home=creative?'studio':'home'
 $('.brand').href='#'+home
 $('footer a').href='#'+home
 $('#mobileLinks nav').innerHTML=(creative?designerNav:businessNav).map(([k,v])=>`<a href="#${k}">${v}</a>`).join('')
 $('.switchRole').textContent='⇄　'+(creative?'企業':'デザイナー')+'の方へ'
 if(tour.active&&tour.designer!==creative)guideStop()
}
function triage(b,v){
 if(b){
 const medium=v[5],g=v[2]
 const surface=[5,1,3,3,3][medium]??3
 const dept=[surface,3,4,2,surface,surface][g]??3
 return {dept,other:dept===surface?[2,5,3,3,2,2][g]:surface,uncertain:g===5||v[6]===2}
 }
 const g=v[3],detail=v[6],online=v[5]===3
 const dept=[online&&detail===0?5:0,online?5:v[1]===1?1:3,detail===3?5:2,2,[2,0,online?5:1,2][detail]??2][g]??0
 return {dept,other:[dept===0?5:0,dept===3?1:3,dept===2?0:2,detail===2?1:5,3][g],uncertain:g===4||detail==null||detail===4}
}
function referralInfo(c){
 const {dept,other,uncertain}=triage(c.biz,c.answers)
 const type=c.trial?3:uncertain?0:dept===0&&c.answers[5]!==3?2:1
 const route=c.cap===0?'まず自分で試す':services[type][1]>c.cap?'オンライン相談から':'おすすめ　'+services[type][0]
 return {dept,other,uncertain,type,route}
}
function referralCard(c){
 const {dept,other,uncertain,type,route}=referralInfo(c)
 const db=clinicRead(),t=deptSlots(db,dept).find(t=>!t.taken)
 return `<div class="card referral"><em>総合診療科　→　${uncertain?'専門科の候補':'推奨受診科'}</em>
 <div class="referTitle"><div><h3>${deptName(dept)}</h3><p>「${eh(c.fields[3])}」というお悩みに、${departments[dept][1]}の視点から取り組みます。</p></div>${dogArt(3)}</div>
 <p><b>最初に確かめること</b>　${eh(c.focus)}</p>
 <p><b>${route}</b>　${c.cap===0?'費用をかける前に、処方箋で反応を確認しましょう。':uncertain?'状況を整理してから制作範囲を決めます。':type===2?'現地で視線と歩く方向を確認します。':type===3?'前回の記録を次の判断に使います。':'一か所だけ変えて比較します。'}</p>
 <small>関連する科　${deptName(other)}　／　${t?'次の空き（予算指定前） '+clinicDate(t.time)+'　'+designers[t.id][0]:'現在、受付中の枠はありません'}</small>
 <div class="action noprint">${act('専門科・出診時間を見る →',"openCare('referral')",'btn')}${act('自分で改善する',"openCare('self')",'link')}</div></div>`
}
function deptSlots(db,i){
 return clinicSlots(db).filter(t=>!t.locked&&t.depts.includes(i)&&(t.type!==4||specialistFree(db,reviewer(i),t.time))&&monthly(db,t)<(db.limits[t.id]||20))
}
function hourList(db,id,i,limit=3,book=false,slots=null){
 const ts=(slots||deptSlots(db,i)).filter(t=>t.id===id&&!t.taken)
 if(!ts.length)return '<small>現在の出診予定はありません</small>'
 return ts.slice(0,limit).map(t=>`<div class="hourLine"><b>${slots?clinicDate(t.time).split(' ').at(-1):clinicDate(t.time)}</b><span>${services[t.type][0]}　${yen(t.price)}</span>${book?act(t.price>consult.cap?'予算を確認':'申込確認へ',`routeSlot(${i},${id},${t.type},'${t.key}')`,'link'):''}</div>`).join('')
}
function departmentProfile(id){
 const db=clinicRead()
 return `<div class="card"><em>${id<6?'所属科・出診予定　／　日本時間':'連携専門科　／　県外レビュー'}</em>${designers[id][2].map(i=>`<h3>${deptName(i)}</h3>${id<6?hourList(db,id,i,3,!creative&&!!consult):''}`).join('')}</div>`
}
function chooseDept(i,id=-1,type=null,k=null){
 const c=consult
 if(!c){location.hash='start';return}
 if(c.skill!==i){c.covers={};c.field=-1;c.term='';c.selected=null;c.skill=i}
 const info=referralInfo(c)
 const available=deptSlots(clinicRead(),i).filter(t=>!t.taken&&(id<0||t.id===id)&&t.price<=c.cap)
 const best=available.find(t=>t.type===info.type)||available[0]
 c.slotHint=k
 clinicBegin(id,type??best?.type??0)
}
function scheduleCalendar(db,dept,owner,book=false,month=null,pick=null){
 const studio=dept===-1,combined=owner===-1,today=todayJP()
 const current=document.querySelector('.okSchedule[data-dept="-1"]')
 if(studio&&month===null&&current?.dataset.owner===String(clinicOwner)){
   month=current.dataset.month
   pick=+current.dataset.day||null
 }
 const events=studio?db.days.filter(s=>s.id===owner).sort((a,b)=>a.time-b.time):deptSlots(db,dept).filter(t=>(combined||t.id===owner)&&!t.taken)
 const next=events.find(e=>!e.closed&&(e.end||e.time)>Date.now())
 const stamp=d=>dateISO(d).slice(0,7)
 month??=stamp(next?jstDay(next.time):today)
 const [year,m]=month.split('-').map(Number)
 const first=Date.UTC(year,m-1,1)/dayMs,last=Date.UTC(year,m,1)/dayMs
 const groups=new Map()
 for(const e of events){
   const d=jstDay(e.time)
   if(d<first||d>=last)continue
   if(!groups.has(d))groups.set(d,[])
   groups.get(d).push(e)
 }
 const active=e=>!e.closed&&(e.end||e.time)>Date.now()
 const open=[...groups.keys()].find(d=>groups.get(d).some(active))
 const day=pick??open??groups.keys().next().value
 const selected=groups.get(day)||[],unit=studio?'件':'枠'
 const weekdays='日月火水木金土'
 const jump=(to,label,title)=>`<button type="button" aria-label="${title}" onclick="moveSchedule(this,'${to}')">${label}</button>`
 let cells=Array.from(weekdays,v=>`<b data-weekday>${v}</b>`).join('')+'<span></span>'.repeat(new Date(first*dayMs).getUTCDay())
 for(let d=first;d<last;d++){
   const list=groups.get(d)||[],count=list.filter(active).length
   const status=studio&&list.length?dayStatus(db,list.find(active)||list[0]):null
   const badge=status?status[1]:count?(combined?new Set(list.map(t=>t.id)).size+'人 ':'')+count+unit:list.length?'終了':''
   cells+=`<button type="button" ${list.length?'':'disabled'} class="${status?.[0]||''} ${d===today?'isToday':''}" aria-pressed="${d===day}" aria-label="${m}月${d-first+1}日 ${badge}" onclick="moveSchedule(this,'${month}',${d})">${d-first+1}<small>${badge}</small></button>`
 }
 const people=[...new Set(selected.map(t=>t.id))]
 const details=studio?selected.map(s=>dayCard(db,s)).join(''):people.map(id=>`<article class="card">
 ${combined?`<div class="slotPerson">${identity(id)}<div class="workCover">${caseArt(id,topWork(id,dept,book))}</div></div><small>${designers[id][5]}</small>`:''}
 ${hourList(db,id,dept,Infinity,book,selected)}
 ${combined?act('個人カレンダーで見る ↓',`showPersonalDay(${id},'${month}',${day})`,'link'):''}</article>`).join('')
 return `<section class="okSchedule" data-month="${month}" data-day="${day||0}" id="schedule-${owner}" aria-label="${combined?deptName(dept):designers[owner][0]}の出診表" data-owner="${owner}" data-dept="${dept}" data-book="${+book}">
 <div class="monthSide">${combined?`<div class="bookHead"><div><span>01　／　日付から探す</span><h2>総合カレンダー</h2><button type="button" onclick="viewSchedules(true,true)">担当者から探す →</button></div>${dogArt(1)}</div>`:''}<div class="monthBox"><div class="monthBar">${jump(stamp(first-1),'‹','前の月')}<strong>${year}年 ${m}月</strong>${jump(stamp(last),'›','次の月')}${jump(stamp(today),'今月','今月')}</div>
 <div class="monthGrid">${cells}</div><div class="monthNote">${studio?'出診状況':combined?'担当人数・空き枠数':'空き枠数'}　／　日本時間 ${next?jump(stamp(jstDay(next.time)),studio?'次の出診日へ →':'最短の空きへ →','次の出診日へ'):''}</div></div></div>
 <div class="dayPanel" aria-live="polite">${selected.length?`<strong>${m}月${day-first+1}日（${weekdays[new Date(day*dayMs).getUTCDay()]}）</strong>${combined?`<div class="dailyTotal">担当 ${people.length}人　／　空き ${selected.length}枠</div>`:''}${details}`:`<p>${day!=null?'この日':'この月'}の${studio?'出診予定':'空き枠'}はありません。</p>${studio?'':noTime(db,dept,owner,book,month,next)}`}</div></section>`
}
function showPersonalDay(id,month,day){
 viewSchedules(true)
 const panel=document.getElementById('designerDay'+id)
 panel.querySelector('.personalMonth').open=true
 moveSchedule(panel.querySelector('.okSchedule'),month,day)
 panel.scrollIntoView()
}
function moveSchedule(button,month,day){
 const root=button.closest('.okSchedule')
 const {dept,owner,book}=root.dataset
 const id=root.id
 root.outerHTML=scheduleCalendar(clinicRead(),+dept,+owner,!!+book,month,day)
 const calendar=document.getElementById(id)
 calendar.querySelector('.monthGrid [aria-pressed=true]')?.focus({preventScroll:true})
 if(day&&matchMedia('(max-width:800px)').matches)calendar.querySelector('.dayPanel').scrollIntoView({block:'nearest'})
}
function nextDesignerTime(db,dept,id){
 const slot=deptSlots(db,dept).find(t=>t.id===id&&!t.taken)
 return slot?clinicDate(slot.time):'未定'
}
function specialtyArt(i){
 const scenes=['dept-sign.jpg','dept-package.jpg','dept-brand.jpg','dept-print.jpg','dept-pr.jpg','dept-web.jpg']
 const captions=['倉敷の白壁の前で案内板を取り付ける','岡山の白桃の贈答箱にリボンを結ぶ','色見本を手に白桃のマークを押す','デニムの作業着で瀬戸内のポスターを刷る','マスカットのそばで広報動画を撮る','白桃の予約画面をスマホで試す']
 return `<img class="deptScene" width="1536" height="1024" src="${scenes[i]}" alt="${captions[i]}岡山院の犬">`
}
function departmentsPage(selected,fromReport=false){
 const c=fromReport||!consult?.sample?consult:null,db=clinicRead()
 const info=c?referralInfo(c):null
 const i=selected??(fromReport?info?.dept:null)
 const tabs=departments.map(([name,areas],j)=>`<a class="specialty${j}" href="#${c?'refer':'department'}${j}" ${i===j?'aria-current="page"':''}>${name}${info?.dept===j?'（推奨）':''}</a>`).join('')
 if(i==null)return deptDirectory(db)
 const ids=designers.slice(0,6).map((_,id)=>id).filter(id=>designers[id][2].includes(i))
 return `<div class="specialty specialty${i}"><div class="hubTitle deptBanner"><div><em>専門科 0${i+1}　／　${departments[i][1]}</em><h2>${deptName(i)}</h2><p>${departments[i][2]}</p></div>${specialtyArt(i)}</div><small>デモ体験版　・　人物、日時、料金、参加状況は架空です。予約・決済・外部送信は行われません。</small>
 ${c?`<div class="card"><em>総合問診　／　${i===info.dept?'推奨受診科':'別の専門科を比較中'}</em><h3>${eh(c.goal)}</h3><p>${eh(c.focus)}</p><b>今回の相談　${fixes[i]}</b><p>問診の予算　${eh(c.initialBudget)}　・　${info.route}</p>
 <div class="action">${act('予算内の外来を探す →',`chooseDept(${i})`,'btn')}${act('自分で試す',"location.hash='care-self'",'link')}${link(c.origin,'カルテに戻る','link')}</div></div>`:link('start','総合問診を受ける →')}
 <div class="deptTabs">${tabs}</div><div class="findBy"><button aria-pressed="true" onclick="viewSchedules(false)">日付から探す</button><button aria-pressed="false" onclick="viewSchedules(true)">担当者から探す（${ids.length}人）</button></div><div class="deptOverview">${scheduleCalendar(db,i,-1,!!c)}
 <small>日本時間・料金は1社分です。一部の枠は複数の科で共有しています。</small></div>
 <div class="personalGroup" hidden><div id="personalDays" class="calendarHeading"><span>02　／　担当者から探す</span><h2>デザイナー別の出診表</h2></div>
 <div class="scheduleLinks">${ids.map(id=>act(designers[id][0]+' ↓',"document.getElementById('designerDay"+id+"').scrollIntoView()",'outline')).join('')}</div>
 ${ids.map(id=>personalSchedule(db,i,id,!!c)).join('')}</div></div>`
}
function studioPage(h){
 const db=clinicRead(),id=clinicOwner

 const tasks=db.items.filter(x=>x.id===id&&!x.outside&&x.state)
 const nav=roleSelect()+identity(id)+'<p>'+deptList(designers[id][2])+'</p>'
 const desk=(title,desc,content)=>`<section class="okpage"><div class="regional hub">${branchTitle(title,desc,4)}${nav}${content}</div></section>`
 if(h!=='studio-requests')deskFilter=0
 if(h==='studio-hours')return desk('私の出診表','受付科・時間・受理状況を日程ごとに確認できます。',`<div class="action">${link('regional-new','外来日をつくる →')}</div>${exampleButton(db)}${planLegend()}${deskSchedule(db,id)}`)
 if(h==='studio-requests')return desk('受診依頼','外来は受理後に開催を判定。制作相談は受理後に見積もりを提示し、企業の同意を待ちます。',requestList(tasks,db))
 if(h==='studio-projects')return desk('共同制作','地域の企業を募り、まとまった予算で一緒に制作します。',link('regional-plan','共同企画を募集 →')+pools.map((p,i)=>p[2]===id?projectCard(db,i):'').join(''))
 if(h==='studio-profile')return desk('所属科と地域実績','登録した専門分野に基づく所属科です。外来日ごとに担当する科を選べます。',departmentProfile(id)+publicWork(id)+'<h2>制作作品</h2><div class="grid clinicGrid">'+worksOf(id).map((w,j)=>`<article class="card"><div class="workCover">${caseArt(id,j)}</div><h3>${w.work}</h3><p>${w.desc}</p></article>`).join('')+'</div>')
 return studioDashboard(db,id)
}
function deptChecks(){
 return `<fieldset class="deptChecks"><legend>今回の担当科（複数可）</legend>${designers[clinicOwner][2].map(i=>`<label><input type="checkbox" name="dept" checked value="${i}"> ${deptName(i)}</label>`).join('')}<small>複数の科で同じ定員を共有します。時間が重なっても二重には予約できません。</small></fieldset>`
}
