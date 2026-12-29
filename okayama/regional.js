// Okayama offline sandbox. Reservations never touch national accounts.
const clinicKey='okayama.outpatient.v1'
const services=[
 ['オンライン相談',4000,'30分','一つの悩みを画面共有で確認。優先順位と次の一手をメモでお渡しします。制作なし。'],
 ['一点改善',10000,'90分','一か所のレイアウト案をPDFで1案。軽微な修正1回を含みます。印刷・施工は別途。'],
 ['現地診察',15000,'60分','県内の現場で見え方を確認。写真に注記した改善メモ1枚。移動時間と交通費は事前に確認。'],
 ['再診',3000,'30分','オンラインで変更前後を比較。残す工夫と次に検証する点を1枚にまとめます。'],
 ['地域チーム',30000,'90分','県内担当が聞き取りと進行、県外の専門家がオンラインでレビュー。共同提案書1枚と県内での引き継ぎメモ。制作は別途。']
]
const fixes=['入口の目印と矢印','商品名・写真・価格の配置','ロゴと書体の使い分け','提案書の最初の図解','採用案内の一日の流れ','スマホ画面の見出し']
const pools=[
 ['倉敷の路地案内',0,0,4,5,150000,'倉敷の店舗・施設','通りから入口までの調査と地図・共通ピクトグラム','各店の入口サイン案1点','各店の地図ピンと入口を結ぶ目印を確認'],
 ['岡山の贈りもの',1,1,3,5,100000,'県内の食品・物販事業者','共通の撮影背景とギフト比較台紙','各社の商品紹介カード1点','品名と内容量の読み順をそろえる'],
 ['ものづくりの仕事図鑑',4,2,3,4,120000,'県内の製造・建設事業者','合同の工程取材と採用冊子の共通版面','各社の仕事紹介ページ1枚','最初の仕事を写真と短い説明で紹介']
]
let clinicDraft=null,clinicType=0,clinicPerson=-1,clinicBudget=Infinity,clinicOwner=0
function clinicWrite(data){
 try{localStorage.setItem(clinicKey,JSON.stringify(data));return true}
 catch{noticeLocal('端末に保存できません。空き容量とブラウザの設定を確認してください。');return false}
}
const yen=n=>'¥'+n.toLocaleString('ja-JP')
const dayMs=86400000
const jstDay=now=>Math.floor((now+9*3600000)/dayMs)
const clinicDate=t=>new Date(t).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo',month:'numeric',day:'numeric',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false})
function clinicBegin(id=-1,type=0){
 if(id>=0&&consult&&!designers[id][2].includes(consult.skill))consult.skill=designers[id][2][0]
 clinicPerson=id;clinicType=type;clinicDraft=null
 clinicBudget=consult?.cap??Infinity
 if(location.hash==='#regional-menu')render()
 else location.hash='regional-menu'
}
function branchTitle(title,desc,dog=0){
 return `<div class="hubTitle"><div><em>岡山院　／　地域デザイン外来</em><h2>${title}</h2><p>${desc}</p></div>${dogArt(dog)}</div><small>デモ体験版　・　人物、日時、料金、参加状況は架空です。予約・決済・外部送信は行われません。</small>`
}
function clinicHome(){
 const db=clinicRead(),slots=clinicSlots(db).filter(s=>clinicAllowed(s,true)&&!s.locked&&monthly(db,s)<(db.limits[s.id]||20))
 return branchTitle('外来日は、岡山の仕事を優先。','岡山の仕事に使う時間を、デザイナーが先に取り分けます。金額で順番は変わりません。',3)+
 `${!db.days.length?exampleButton(db):""}<div class="grid clinicGrid">${[
 ['地域デザイン枠','公開中の空き '+slots.length+'枠','一度に発注しなくても、相談30分から。','問診から選ぶ','start'],
 ['地域共同プロジェクト','少しずつ出し合う','地図や撮影、取材など、重なる費用を複数社で分担。','募集を見る','regional-pools'],
 ['地域デザインチーム','窓口は岡山に','県外の専門家と組んでも、現場の判断と引き継ぎは県内担当が担います。','チームを試す','regional-team'],
 ['改善の記録','試した後まで','変更前後で同じ人数に試し、自分の結果を次の相談へ。','記録と事例','regional-results']
 ].map(([label,title,desc,cta,h],i)=>`<article class="card">${art([8,0,7,1][i])}<em>${label}</em><h3>${title}</h3><p>${desc}</p>${link(h,cta+' →','outline')}</article>`).join('')}</div>
 <h2>料金の目安（外来日ごとに設定）</h2>${services.map(([name,fee,duration,scope])=>`<details><summary>${name}　${duration}　${yen(fee)}</summary><p>${scope}</p></details>`).join('')}
 <div class="action">${link('start','自分の課題で問診する →')}${link('sample','店舗の診断例','link')}${link('model1','企業の診断例','link')}</div>
 <div class="card"><h3>デザイナーの方へ</h3>外来日は自分で設定。人数が集まらなければ時間を解放。地域枠の手数料は体験上0円。事前の問診メモで準備時間を短くします。<p>${link('studio','デザイナー室で管理する →','outline')}</p></div>`
}
function reviewer(skill){return [7,7,7,6,6,8][skill]}
function specialistFree(db,partner,time){
 return partner==null||!db.items.some(x=>holds(x)&&x.partner===partner&&(Math.abs(x.time-time)<90*60000||x.proposed&&Math.abs(x.newTime-time)<90*60000))
}
function clinicMenu(){
 const c=consult
 if(!c)return '<p class="lead">相談メニューは問診結果から開けます。保存済みの方はマイカルテから診断結果を開いてください。</p>'+link('history','マイカルテ','outline')+clinicHome()
 const db=clinicRead()
 const slots=clinicSlots(db).filter(s=>!s.locked&&s.depts.includes(c.skill)&&(s.type!==4||specialistFree(db,reviewer(c.skill),s.time))&&(clinicPerson<0?designers[s.id][2].includes(c.skill):s.id===clinicPerson))
 const chosen=slots.find(t=>t.key===c.slotHint&&t.type===clinicType)
 const matches=slots.filter(s=>s.type===clinicType&&s.price<=clinicBudget)
 const ids=[...new Set(matches.map(s=>s.id))].sort((a,b)=>fit(b).score-fit(a).score)
 const [name,price,duration,scope]=services[clinicType]
 const partner=reviewer(c.skill)
 const pool=c.city==='倉敷'&&c.skill===0?0:[0,4].includes(c.sector)&&[1,2,5].includes(c.skill)?1:[1,2,6].includes(c.sector)&&c.skill===4?2:null
 return branchTitle(deptName(c.skill),c.goal)+link('refer'+c.skill,'← 専門科と出診表に戻る','link')+`
 <div class="card"><em>今回の処方箋　／　${specialties[c.skill]}</em><h3>${fixes[c.skill]}</h3><p>${c.focus}</p><small>問診の予算　${c.initialBudget}</small><div class="action">${careNav('self','無料で自分で試す')}${pool==null?link('regional-pools','他の共同募集を見る','link'):link('regional-pool'+pool,'関連募集　'+pools[pool][0]+' →','link')}</div></div>
 ${c.low?`<small>${c.cap===0?"無料を優先しています。":"「少額」の初期上限は1万円です。"}上限はこの画面だけで変更できます。</small>`:""}${clientPick()}<label>今回の上限　<select onchange="clinicBudget=Number(this.value);render()">${[[0,'無料のみ'],[3000,'3,000円'],[4000,'4,000円'],[10000,'1万円'],[15000,'1万5千円'],[Infinity,'指定なし']].map(([n,l])=>`<option value="${n}" ${n===clinicBudget?'selected':''}>${l}</option>`).join('')}</select></label>
 ${chosen?`<div class="card"><em>出診表で選んだ時間</em><h3>${clinicDate(chosen.time)}　${yen(chosen.price)}</h3>${designers[chosen.id][0]} ／ ${services[chosen.type][0]}<p>${chosen.price>clinicBudget?"上限外です。料金をご確認のうえ、希望する場合だけ上限を変更してください。":chosen.taken?"受付済みの時間です。別の空きをご覧ください。":act("この枠で申込内容を確認 →",`requestSlot('${chosen.key}')`,"btn")}</p></div>`:""}<div class="clinicTabs">${services.map(([label],i)=>`<button aria-pressed="${i===clinicType}" onclick="clinicType=${i};render()">${label}<br>${slots.filter(t=>t.type===i&&!t.taken&&t.price<=clinicBudget&&monthly(db,t)<(db.limits[t.id]||20)).length}枠</button>`).join('')}</div>
 <h2>${name}　${duration}</h2><p>${scope} ${prepInfo[clinicType]}</p>
 ${!slots.length?exampleButton(db):''}
 ${clinicType===3&&c.trial?trialChart(c.trial):''}
 ${clinicType===4?`<div class="card">${identity(partner)}<p>県外担当　${specialties[designers[partner][2][0]]}の視点でレビュー。配分例は県外担当1万円、残りが県内担当です。県外担当の予定は仮設定です。</p></div>`:''}
 ${clinicPerson>=0?`<button class="link" onclick="clinicPerson=-1;render()">${designers[clinicPerson][0]} のみ表示中　／　県内全員に戻す</button>`:''}
 ${slots.some(t=>t.type===clinicType)&&!matches.length?'<p class="lead">予算の上限を超えるため、この枠の受付は表示していません。無料の改善か、上限内のメニューを選んでください。</p>':`<p>日本時間。料金は担当者ごとに異なります。同じ担当への申込は1社1件。作品との相性順で、各担当の早い日時から表示しています。</p><div class="grid clinicGrid">${ids.map(id=>{
 const j=orderFor(id)[0],w=worksOf(id)[j]
 return `<article class="card">${identity(id)}<a href="#${workLink(id,j)}"><div class="workCover">${caseArt(id,j)}</div>${w.work} ↗</a><p>${fit(id).why}</p>${matches.filter(s=>s.id===id).map(s=>slotButton(db,s)).join('')}</article>`
 }).join('')||'<p>空きがありません。別のメニューか担当者をお試しください。</p>'}</div>`}
 <div class="action">${link(c.origin,'← 診断結果','link')}${careNav('list','本格制作の相談')}${link('regional','地域枠のしくみ','link')}</div>`
}
function clinicSummary(x){
 if(x.production)return `<h3>制作相談　／　${designers[x.id][0]}</h3><p>${clinicDate(x.time)} 受付　・　${x.remote?'県外への引き継ぎ控え（未送信）':x.price?(x.agreed?'合意額 ':'見積額 ')+yen(x.price)+'　／　納期 '+eh(x.due)+'　／　'+x.effort+'分':'見積もり前・制作未確定'}</p>`

 if(x.pool!=null)return `<h3>${pools[x.pool][0]}</h3><p>1社あたり ${yen(x.price)}　／　${x.topic}</p>`
 return `<b>${deptName(x.dept??designers[x.id][2][0])}</b><h3>${services[x.type][0]}　${yen(x.price)}</h3><p>${x.state==='キャンセル待ち'||x.wait&&!x.state?dateISO(jstDay(x.time))+'・空き次第ご案内':clinicDate(x.time)}（日本時間）・${services[x.type][2]}<br>岡山担当　${designers[x.id][0]}${x.partner!=null?'　＋　専門レビュー　'+designers[x.partner][0]:''}</p><p>${services[x.type][3]}</p>`
}
function repeatNote(x){
 const t=x.trial
 return t.note+'（各回'+t.total+'人中 '+t.before+'人 → '+t.after+'人）。次に試す点を相談します。'
}
function repeatActions(x){
 if(!x.trial)return ''
 const free=clinicSlots(clinicRead()).filter(s=>s.id===x.id&&s.type===3&&(x.dept==null||s.depts.includes(x.dept))&&!s.locked&&!s.taken&&(!x.time||s.time>x.time))
 return `<details><summary>前回の結果で再診　／　30分</summary><p>${designers[x.id][0]}　変更前後の記録を引き継ぎます。</p>${free.map(s=>`<button class="slot" onclick="bookRepeat('${x.key}','${s.key}')">${clinicDate(s.time)}　${yen(s.price)} →</button>`).join('')||'後続の空き枠がありません。'}</details>`
}
function joinPool(i){
 const p=pools[i]
 clinicDraft={key:uid(),client:customer,pool:i,id:p[2],area:p[6],price:p[5]/p[4],topic:p[8],focus:p[9],metric:clinicRead().projects.find(p=>p.index===i)?.metric||['初めて入口を指せた人数','商品を選ぶ理由を説明できた人数','仕事内容を説明できた人数'][i]}
 location.hash='regional-check'
}
function clinicPools(i){
 const db=clinicRead(),items=db.items
 const cards=pools.map(([title,skill,id,base,total,sum,area,common,own,focus],j)=>{
 const joined=items.some(x=>x.pool===j&&byCompany(x)&&x.state!=='取消'),n=poolCount(db,j)
 return `<article class="card">${art([5,0,2][j]??8)}<em>${area}</em><h3>${title}</h3><p>${n} / ${total}社　・　${poolState(j,joined)}</p><progress max="${total}" value="${n}"></progress><b>総額 ${yen(sum)} ÷ ${total}社 ＝ 1社 ${yen(sum/total)}</b><p>${common}</p>
 ${i!==j?link('regional-pool'+j,'内容を確認 →','outline'):`${identity(id)}<p>取りまとめ　${designers[id][0]}<br>各社に渡すもの　${own}<br>確認すること　${focus}</p>
 <p>成立後は合同ヒアリング → 共通案の確認 → 各社別に1回修正。共通部分は参加各社の広報に利用、個別案は各社専用の想定です。詳細は着手前に合意します。</p>
 <p>定員到達後、担当者が制作期間を確保して成立。確定前は参加を取り消せます。最初の${base}社は架空の参加者です。</p>
 ${projectTerms(db.projects.find(p=>p.index===j))}${projectOwnerLink(id)} ${joined?link('regional-mine','参加控えを見る'):n>=total?'受付終了':`<button class="btn" onclick="joinPool(${j})">この条件で参加を検討 →</button>`}`}</article>`
 })
 return branchTitle('地域共同プロジェクト','一社では負担の大きい調査や取材を、地域の仲間と一緒に。',2)+clientPick()+(cards[i]||`<div class="grid clinicGrid">${cards.join('')}</div>`)+link(i==null?'regional':'regional-pools','← 戻る','link')
}
function clinicResults(){
 const trials=[...records,...clinicRead().items.filter(x=>byCompany(x)&&!records.some(r=>r.id===x.record))].filter(x=>x.trial)
 return branchTitle('地域の改善事例','変更前後の同じ質問で、伝わり方が変わったかを見ます。地域平均ではありません。',2)+
 '<h2>この端末で試したこと</h2>'+ (trials.map(x=>`<div class="card"><em>${eh(x.metric)|| (x.business?objectives[x.v[2]][5]+'人数':shopMetric(x.v))}</em>${trialChart(x.trial)}</div>`).join('')||'<p>記録はまだありません。保存したカルテか予約控えの「改善の記録」から入力できます。</p>')+
 `<div class="action">${link('regional-mine','予約控え','outline')}${link('history','マイカルテ','outline')}</div><h2>試し方の見本</h2><div class="grid clinicGrid">${[['倉敷・飲食店','入口を最初に指せた人数','共用看板の店名の横に矢印を追加',2,4,'sample'],['岡山・食品','贈答用の量を選べた人数','箱の横に個数と大きさを表示',3,3,'model0']].map(([area,m,note,before,after,h])=>`<div class="card"><em>架空の数値例　／　${area}</em><h3>${m}</h3>${trialChart({note,before,after,total:5,date:'例'})}<p>${after>before?'別の時間帯でも確かめる。':'贈る人数別の写真で再度試す。'}</p>${link(h,'関連する診断例 →','link')}</div>`).join('')}</div>`
}
function regionalPage(h){
 loadProjects(clinicRead())
 const pages={'regional-new':dayEditor,'regional-plan':planForm,'regional-ops':operatorView,'regional-menu':clinicMenu,'regional-pools':()=>clinicPools(),'regional-check':clinicCheck,'regional-mine':clinicMine,'regional-manage':clinicManage,'regional-results':clinicResults,
 'regional-team':()=>branchTitle('県外の力を、地域の仕事に。','岡山の担当者が課題整理と引き継ぎを行い、県外の専門家がレビューに加わります。')+'<div class="card"><h3>共同提案　90分・3万円</h3><p>県内担当2万円、専門レビュー1万円。問診結果に合う分野から選びます。県内担当の時間は地域枠から確保します。</p>'+link('start','問診を始める')+' '+link('model1','製造業で試す','link')+'</div>'}
 const content=/^regional-pool[0-9]+$/.test(h)?clinicPools(+h.slice(13)):(pages[h]||clinicHome)()
 const links=creative?[]:[['regional','地域外来'],['regional-pools','共同募集'],['regional-mine','申込・納品'],['regional-results','改善事例'],['departments','専門科・出診表']]
 return `<div class="regional hub">${links.length?'<div class="localNav">'+links.map(([route,label])=>link(route,label,'link')).join('')+'</div>':''}${content}</div>`
}
