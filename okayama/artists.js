const residents=[
 ['案内 みちる','倉敷市',[0,2,3],[4,5,6],3,'人が足を止める場所を一緒に歩き、看板と地図をつなげます。','サイン制作会社で店舗と公共施設の案内を担当。現在は町家の小さな改修にも参加。','Illustrator / CAD'],
 null,
 ['図解 デ図男','倉敷市・児島',[3,4,2],[1,2,6],5,'図面と現場の話を、発注担当者に届く一枚にまとめます。','金属加工メーカーの広報を経て独立。技術資料と採用パンフレットを制作。','Illustrator / InDesign'],
 ['広報 つた絵','津山市',[4,5,3],[8,7,5],3,'スタッフの言葉を集めて、働く姿が浮かぶ採用案内を作ります。','地域情報誌の編集から採用広報へ。取材、撮影計画、原稿整理を担当。','InDesign / Figma'],
 ['意匠 こね太','備前市',[2,0,1],[3,2,0],4,'土や布に押しても形が残る、小さくて強い印を作ります。','窯元での販促物制作をきっかけに、工房のロゴと展示の案内を手がける。','Illustrator / Photoshop'],
 ['画面 ポチ子','笠岡市',[5,1,0],[7,8,4],2,'スマホの中でも売場でも、商品を選ぶ順番を大切にしています。','小売店のEC運営を経験し、産直販売のウェブと店頭カードを制作。','Figma / Illustrator'],
 ['設計 グラ夫','大阪府',[3,5,4],[1,7,6],6,'製品を比較しやすい資料と、技術相談につながるページを設計します。','法人向けカタログの編集を経て、製品検索や導入事例の設計に携わる。','Figma / InDesign'],
 null,null]
const originals={1:0,7:2,8:1}
const designers=residents.map((row,id)=>{
 if(row)return row
 const v=nationalPresets[originals[id]]
 const spec={1:[[1,2,3],[0,4,3],2],7:[[3,1,0],[0,3,5],2],8:[[5],[4,0,7],5]}
 return [v.name,v.area,...spec[id],v.pr,v.career,v.tools]
})
const localPieces={
0:[['路地の喫茶室','サイン','入口調査・誘導サイン','通路に入る前と曲がった後で同じカップの印を見つけられるよう、矢印と店名を一組にしました。'],['川沿いの散策帖','マップ','取材・地図設計','距離よりも橋と曲がり角を強調。初めての人が立ち止まる位置から順に描いています。']],
2:[['切削加工の相談帳','技術資料','構成・テクニカルイラスト','図面を見慣れない方にも分かるよう、加工面を色で分け、材質と寸法を図の横に置きました。'],['デニムができるまで','採用案内','工場取材・編集','生地から製品になるまでの工程を糸でつなぎ、社員が自分の担当を指して説明できる冊子に。']],
3:[['はたらく朝のこと','採用広報','企画・アートディレクション','始業から昼休みまでを取材し、朝の三つの仕事を時間軸で見せました。'],['採用面接の予約','UI/UX','導線設計・試作','面接できる日と申込みを一画面にまとめ、初めての方が迷う手順を減らす案です。']],
4:[['土のしるし','ロゴ・VI','紋章・名刺','器の断面を円と線に置き換え、焼印でも輪郭が潰れない太さを探りました。'],['窯びらきの案内','サイン','のれん・立て看板','展示と販売の入口を布の色で区別。風で揺れても印が分断されない配置にしています。'],['うつわの贈り箱','パッケージ','スリーブ・箱の設計','器の高台を模した輪を帯に刷り、箱を重ねても窯印が読める位置にそろえました。']],
5:[['島の果物市場','Web','ECサイト設計','みかんの断面を大きく見せ、品種ごとの色や形を一覧で比べられるようにしました。'],['柑橘のおすそわけ','包装','箱・掛け紙','二種類の果実を色で分け、箱を重ねたときも品種が見えるように帯を回しました。']],
6:[['素材を選ぶ。','製品カタログ','情報設計・版面設計','用途を決めたあと候補を比べられるよう、異なる素材の仕様を同じ軸で並べました。'],['建材ライブラリー','Web','検索画面・プロトタイプ','特徴と用途の二つの切り口を用意し、サンプル請求までの動線を短くしました。']]}
function worksOf(id){
 return nationalPresets[originals[id]]?.works||localPieces[id].map(([work,genre,role,desc],j)=>({work,genre,role,desc,year:2026-j,tools:designers[id][7]}))
}
const workSheets=[[3,4],[null,5,6],[7,8],[0,1],[0,1,2],[2,3],[4,5],[6,7],[8,9]]
function caseArt(id,j){
 const w=worksOf(id)[j]
 if(w.peach)return '<div class="peachWork" role="img" aria-label="清水白桃ギフトボックス"></div>'
 const first=[0,1,2,4].includes(id), n=workSheets[id][j],cols=first?3:2, rows=first?3:5
 return `<div class="printPiece sheet${first?'A':'B'}" role="img" aria-label="${w.work}" style="background-position:${n%cols*100/(cols-1)}% ${Math.floor(n/cols)*100/(rows-1)}%"></div>`
}
let picks={}
try{picks=JSON.parse(localStorage.getItem('okayama.favorites')||'{}')||{}}catch{}
function fave(id){
 const name=designers[id][0]
 return `<button type="button" class="fav" aria-label="${name}を保存" aria-pressed="${!!picks[name]}" onclick="toggleFav(${id},this)">${picks[name]?'♥ 保存済み':'♡ 保存'}</button>`
}
function toggleFav(id,el){
 const name=designers[id][0]
 picks[name]=!picks[name]
 try{localStorage.setItem('okayama.favorites',JSON.stringify(picks))}catch{}
 if(consult.onlySaved&&location.hash==='#care-list')updateShelf()
 else el.outerHTML=fave(id)
}
function identity(id){
 const [name,area]=designers[id],preset=originals[id]
 const icon=preset!=null?`<div class="artistIcon face${preset}"></div>`:`<div class="artistIcon newFace faceN${[0,2,3,4,5,6].indexOf(id)}"></div>`
 return `<div class="artistName">${icon}<div><small>${id===7?'デザイン系学生':'プロデザイナー'}　／　${area}</small><h3>${name}</h3></div></div>`
}

// Each entry describes the actual piece, its transferable technique and applicable settings.
const lenses=[
[[0,'路地 中庭 通り 入口 建物 外観 観光客','店名と小さな印を一組にして、離れた二地点で同じものを探せるようにする'],[0,'来る前 地図 観光客 宿泊 分岐','距離の数字より先に、曲がる場所と到着点を図で示す']],
[[1,'贈答 農業 食品 包装','箱を開いた写真と外装を並べ、贈る前に中身を想像できるようにする'],[1,'商品 値段 売場','ラベルの主役と補足を分け、棚の距離から読める言葉を一つに絞る'],[2,'町家 包装 店名 飲食 書体','小さく印刷しても残る形を選び、店頭と持ち帰り品で繰り返す']],
[[3,'工業 製造 技術 加工 工程','図の該当箇所のすぐ横に条件を置き、説明文との往復を減らす'],[4,'児島 繊維 工程 製造 採用','工程を一本の線でつなぎ、どこで誰が関わるかを見せる']],
[[4,'採用 建設 福祉 仕事','一日の流れを三場面に切り分け、仕事内容を具体的に見せる'],[5,'面接 予約 採用 ウェブ','選べる日時と次の操作を同じ画面に置く']],
[[2,'備前 工芸 印象 店名 外観','特徴的な輪郭を一つ抽出し、小さくしても見分けられるか試す'],[0,'入口 建物 通り 展示 外観','用途ごとに布の色を変え、文字を読む前に行き先を区別できるようにする'],[1,'備前 工芸 包装','箱を重ねた状態でも目印が隠れない位置に帯を通す']],
[[5,'ウェブ SNS 商品 選べない','一覧の写真の大きさをそろえ、選ぶ基準になる違いだけを強調する'],[1,'商品 包装 選べない','種類ごとに帯の色を分け、正面と側面のどちらでも区別できるようにする']],
[[3,'資料 工業 建設 技術','比較したい仕様を同じ順序で並べて読み比べやすくする'],[5,'建設 ウェブ 法人','用途から絞り込み、その場で問い合わせに進めるようにする']],
[[1,'季節 紙 おすすめ 値段','季節の一品を紙面の主役にして、品名と購入条件を近づける'],[0,'地図 観光 通り','歩く順に目印を並べ、現在地と次の目的地を一緒に見せる']],
[[5,'飲食 予約 SNS','商品を選んだ直後に受け取り方法を確認できるようにする'],[5,'農業 贈答 ウェブ','産地の説明と商品選択を近づけ、選んだ理由を注文時にも確認できるようにする']]]
function affinity(id,j){
 const [skill,tags]=lenses[id][j],c=consult
 const stage=c.scene.split(' ／ ').at(-1)
 const specific=id===0&&c.skill===0&&(/来る前/.test(stage)?j===1:/入口|通り|建物/.test(stage)&&j===0)?10:0
 const precedent=([ [0,0],[4,0],[0,0],[0,0],[4,0],[0,1],[4,1],[0,1],[1,2],[5,0],[4,1] ])[c.precedent]
 const local=precedent&&precedent[0]===id&&precedent[1]===j?4:0
 return local+specific+(skill===c.skill?12:0)+Math.min(9,tags.split(' ').filter(t=>c.context.includes(t)).length*3)
}
function orderFor(id){
 return worksOf(id).map((_,j)=>j).sort((a,b)=>affinity(id,b)-affinity(id,a))
}
function tagsForPiece(id,j){
 const tags=lenses[id][j][1].split(' ').filter(t=>consult.context.includes(t))
 return tags.length?'問診との共通点　'+tags.join('・'):'応用先　'+consult.scene
}
function bridge(id,j,full=false){
 const c=consult,[skill,,idea]=lenses[id][j],w=worksOf(id)[j]
 return `<div class="reason"><small>${skill===c.skill?'今回の課題に近い作品':'別分野からのヒント'}　／　${w.work}</small><div>${idea}。</div><p>${tagsForPiece(id,j)}</p>${full?`<strong>今回の試作</strong><p>${c.focus}</p><p>${c.localHint}</p><b>確かめ方</b>　${c.metric}を変更前後で比較。`:''}</div>`
}
function pickArtist(id,j){
 const c=consult
 if(c.selected!==id){c.withPhoto=c.withReport=false;c.mode=0}
 if(!c.customQuestion)c.fields[10]='「'+worksOf(id)[j].work+'」のように、'+lenses[id][j][2]+'方法は今回も使えますか？ まず費用の目安を教えてください。'
 if(c.completed)c.sent=null
 c.selected=id;c.piece=j;c.completed=false
 if(id>=6)c.mode=2
 location.hash='care-sheet'
}
function budgetPanel(){
 const c=consult
 return `<div class="reason"><small>問診の予算　／　${c.initialBudget}</small>
 ${c.low?'<p>少額で始める場合は、まず自分で試せます。本格制作は2万円から。地域枠は外来日ごとの料金です。</p>'+careNav('self','自分で試す') : ''}
 <button class="link" onclick="clinicBegin()">県内優先の相談・一点改善 →</button><div class="topics">${['作品を見るだけ','制作費 3万円以内','上限なし'].map((label,i)=>`<button aria-pressed="${c.limit===i}" onclick="consult.limit=${i};render()">${label}</button>`).join('')}</div>
 ${c.limit===0?'<p>参考作品のみ表示中です。制作候補を探す場合は上の金額を選んでください。</p>':''}</div>`
}
function workLink(id,j){return 'care-work'+id+'-'+j}
function folioCard(id){
 const [name,city,tags,,price]=designers[id],works=worksOf(id),order=orderFor(id)
 const j=consult.covers?.[id]??order[0]
 return `<article class="card talent">
 <div class="workCover"><button aria-label="${works[j].work}を拡大" onclick="location.hash='${workLink(id,j)}'">${caseArt(id,j)}</button><span>＋</span></div>
 <div class="coverLabel"><strong>${works[j].work}</strong><small>${order.indexOf(j)+1} / ${works.length}</small></div>
 <div class="film">${order.map(k=>`<button aria-pressed="${k===j}" aria-label="${works[k].work}を表示" onclick="changeCover(${id},${k},this)">${caseArt(id,k)}</button>`).join('')}${fave(id)}</div>
 ${identity(id)}<div class="artTags">${tags.slice().sort((a,b)=>Number(b===consult.skill)-Number(a===consult.skill)).slice(0,2).map(t=>`<b>${specialties[t]}</b>`).join('')}</div>
 ${bridge(id,j)}${appointmentPreview(id)}<small>${fit(id).why}</small>
 <div class="priceTag">${id<6?'県内対面・オンライン':'オンライン'}　／　${price}万円〜${consult.limit===1&&price>3?'<br>制作は希望額を超えます':''}</div>
 ${careNav('person'+id,'プロフィールを見る →')}</article>`
}
function changeCover(id,k,el){
 consult.covers??={};consult.covers[id]=k
 const card=el.closest('.talent'),next=card.parentElement,idx=[...next.children].indexOf(card)
 card.outerHTML=folioCard(id);next.children[idx].querySelector('.film [aria-pressed=true]').focus({preventScroll:true})
}
function shelf(){
 const c=consult,wide=c.scope==='wide',term=(c.term||'').trim().toLowerCase()
 const rank=designers.map((d,id)=>fit(id)).sort((a,b)=>b.score-a.score).filter(({id})=>{
 const d=designers[id]
 return (c.limit!==1||d[4]<=3)&&(!c.onlySaved||picks[d[0]])&&(c.field==null||c.field<0||d[2].includes(c.field))&&[d[0],d[1],d[5],...d[2].map(t=>specialties[t]),...worksOf(id).map(x=>x.work+x.genre)].some(x=>[String(x),toChinese(String(x))].some(t=>t.toLowerCase().includes(term)))
 })
 const local=rank.filter(x=>x.id<6),far=rank.filter(x=>x.id>=6)
 const cards=list=>`<div class="matches">${list.map(({id})=>folioCard(id)).join('')}</div>`
 const all=c.all||c.onlySaved||term||c.field>=0
 return `<div class="shelfHead"><h2>岡山県内の${c.limit===0?'参考作品':all?'候補':'おすすめ'}</h2><small role="status">${all?local.length:Math.min(local.length,3)}人を表示</small></div>
 ${local.length?cards(all?local:local.slice(0,3)):'<p>条件に合う県内の候補がありません。</p>'}
 ${local.length>3&&!all?`<button class="outline" onclick="consult.all=true;updateShelf()">県内の候補を全員見る（${local.length}人）</button>`:''}
 ${wide?'<div class="shelfHead"><h2>県外の候補</h2><small>オンライン相談</small></div>'+(far.length?cards(far):'<p>該当する候補がありません。</p>'):'<button class="link" onclick="consult.scope=\'wide\';render();main.querySelectorAll(\'.shelfHead\')[1]?.scrollIntoView()">県外の候補も見る ↓</button>'}
 <div class="action">${link(c.origin,'← 診断結果へ','outline')}<button class="link" onclick="Object.assign(consult,{onlySaved:false,field:-1,term:'',all:false});render()">絞り込みを解除</button></div>`
}
function updateShelf(){document.querySelector('#shelf').innerHTML=shelf()}
function designerList(){
 const c=consult,wide=c.scope==='wide'
 return `<div class="compareTop">${dogArt(1,'iconDog')}<h1>作品から、相談相手を探す。</h1><p>${c.goal}　／　${c.scene}</p></div><div class="lead"><b>${c.focus}</b><p>${c.localHint}</p>${c.precedent!=null?`<p><b>美観地区の参考例　${db[c.precedent].name}</b><br>${notes[c.precedent]} ${c.precedent===3?link('sample','診断例を見る','link'):`<a class="link" href="${db[c.precedent].url}" target="_blank" rel="noopener">参考記事 ↗</a>`}</p>`:""}<small>相談分野・作品の内容・業種・活動地域を照合。作品を開くと試作と確認方法が読めます。</small></div>
 ${budgetPanel()}
 ${c.limit===0&&!c.browse?`<div class="action">${link(c.origin,"診断結果に戻る","outline")}<button class="btn" onclick="consult.browse=true;render()">参考作品を見る →</button></div>`:`
 ${wide?`<button class="link" onclick="consult.scope='local';render()">岡山県内のみ表示</button>`:''}
 <div class="artFilter"><input type="search" aria-label="名前・作品名・地域" placeholder="名前・作品名・地域を検索" value="${escapeHTML(c.term)}" oninput="consult.term=this.value;updateShelf()"><select aria-label="専門分野" onchange="consult.field=Number(this.value);updateShelf()"><option value="-1">すべての分野</option>${specialties.map((t,i)=>`<option value="${i}" ${i===c.field?'selected':''}>${t}</option>`).join('')}</select><label><input type="checkbox" ${c.onlySaved?'checked':''} onchange="consult.onlySaved=this.checked;updateShelf()"> 保存済みのみ</label></div>
 <div id="shelf">${shelf()}</div>`}`
}
function contactButton(id,j=consult.covers?.[id]??orderFor(id)[0]){
 return `<button class="btn" onclick="pickArtist(${id},${j})">${designers[id][0]} さんに制作相談 →</button>`
}
function artistProfile(id){
 const [name,city,tags,industries,price,desc,career,tools]=designers[id],v=nationalPresets[originals[id]],works=worksOf(id)
 return `<div class="folioHead">${careNav('list','← 候補一覧に戻る','link')}${fave(id)}</div>
 <div class="identityBox">${identity(id)}<p>${desc}</p><div class="artTags">${tags.map(t=>`<b>${specialties[t]}</b>`).join('')}</div>
 ${bridge(id,consult.covers?.[id]??orderFor(id)[0],true)}${appointmentPreview(id)}<p>主な担当　${deptList(tags)}。${specialties.filter((_,i)=>!tags.includes(i)).join("・")}は専門外のため、対応範囲を事前に確認してください。</p>
 <div class="action"><strong>制作目安　${price}万円〜　／　見積もり後に判断</strong>${contactButton(id)}</div></div>
 <div class="shelfHead"><h2>制作作品　${works.length}件</h2><small>クリックで制作過程を見る</small></div>
 <div class="grid workGrid">${orderFor(id).map(j=>`<a href="#${workLink(id,j)}"><div class="workCover">${caseArt(id,j)}<span>＋</span></div><small>${works[j].genre}　／　${works[j].year}</small><h3>${works[j].work} ↗</h3>${works[j].desc.split('\n')[0]}</a>`).join('')}</div>
 ${appointmentChoices(id)}${id<6?`<details class="artistCalendar"><summary>出診カレンダーで外来を予約</summary>${scheduleCalendar(clinicRead(),tags.includes(consult.skill)?consult.skill:tags[0],id,true)}</details>`:departmentProfile(id)}${publicWork(id)}<h2>活動と経歴</h2><dl><dt>活動拠点</dt><dd>${city}　／　${id<6?'対面・オンライン':'オンライン'}</dd><dt>専門分野</dt><dd>${v?[categoriesFor(v.category),v.focus].join(' ／ '):tags.map(t=>specialties[t]).join(' ／ ')}</dd><dt>主な業種</dt><dd>${industries.map(i=>sectors[i][0]).join('・')}</dd><dt>使用ツール</dt><dd>${tools}</dd><dt>略歴</dt><dd>${career}</dd></dl>
 <div class="action">${careNav('list','ほかの候補も見る')}${contactButton(id)}</div>`
}
function categoriesFor(i){return ['ブランディング','グラフィック','パッケージ','Web','UI/UX','広告・PR','イラスト'][i]}
function workDetail(id,j){
 const w=worksOf(id)[j]
 if(!w)return artistProfile(id)
 consult.covers??={};consult.covers[id]=j
 return `<div class="folioHead">${careNav('list','← 候補一覧へ','link')}${careNav('person'+id,'プロフィールへ','link')}</div>
 <h1>${w.work}</h1><div class="workBig">${caseArt(id,j)}</div><small>${w.peach?'全国版の作品画像':'制作内容をもとに作成した参考イメージ'}　／　${designers[id][0]}</small>
 ${bridge(id,j,true)}<h2>課題から制作へ</h2><p>今回の課題　／　${eh(consult.fields[3])}</p><h3>考え方とデザイン</h3><p style="white-space:pre-line">${w.desc}</p><dl><dt>制作年</dt><dd>${w.year}</dd><dt>ジャンル</dt><dd>${w.genre}</dd><dt>担当範囲</dt><dd>${w.role}</dd><dt>ツール</dt><dd>${w.tools}</dd></dl>
 <div class="lead"><b>期待する変化と検証</b><p>${consult.focus}　${consult.metric}を比べて効果を確かめます。実績値ではありません。</p></div><div class="action">${careNav('work'+id+'-'+((j+1)%worksOf(id).length),'次の作品 →')}${contactButton(id,j)}</div>`
}
