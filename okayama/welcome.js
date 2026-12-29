const visits=[
['入口が伝わらない',3,3,'看板から入口まで、視線はつながる？','カップの印は格子に、通路は右に。印の横に小さな矢印を添えてみます。','初めて見る人が、迷わず右の通路を指せるか確認しましょう。'],
['おすすめが埋もれる',6,14,'通りから、何のお店か伝わる？','野の花の旗には大きく「茶」の一文字。図では茶葉の絵で表しています。まず何を売っているかが分かり、近づくと店名を読める構成です。','店頭の写真を小さく表示し、いちばん伝えたい言葉が読めるか試しましょう。'],
['個性を出したい',1,1,'店名を隠しても思い出せる？','壁を覆う緑の中に赤いひさし。大きな看板を足さずに、入口の形と色が目印になっています。','自店の写真から、道案内に使える色や形を一つ探しましょう。'],
['統一感がほしい',8,11,'店先と売場をつなぐ、小さな印。','のれんと売場の台に、同じ桃の図柄。違う大きさでもひと目でつながりを感じられます。','店頭と持ち帰り袋に、同じ印を一つずつ置いて見比べましょう。']]
let topic=0
function visitPanel(){
const [,id,photoID,title,desc,tip]=visits[topic]
return `<div><div class="frame">${pic(photoID,topic===0)}</div><small>${db[id].name}　／　倉敷市${db[id].addr}　<a target="_blank" rel="noopener" href="${db[id].url}">解説イラスト・参考記事 ↗</a></small></div><div><strong>倉敷の観察ノート　0${topic+1}</strong><h3>${title}</h3><p>${desc}</p><div class="try">お店で試すなら<br>${tip}</div><button class="btn" onclick="startTopic()">この悩みで問診する →</button></div>`
}
function selectTopic(i){
topic=i
document.querySelectorAll('.topics button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
document.querySelector('#visit').innerHTML=visitPanel()
}
function startTopic(){consult=null;clinicDraft=null;visualPick=null;business=false;a=Array(4).fill(null);a[3]=topic;photo=null;active=null;location.hash='q1'}
function welcome(){
return `<div class="town hero"><section><div class="welcome">
<div class="eyebrow"><svg width="18" height="20" viewBox="0 0 20 24" fill="currentColor"><path fill-rule="evenodd" d="M10 23S1 13 1 10a9 9 0 1 1 18 0c0 4-9 13-9 13M10 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8"/></svg>岡山院 <i></i> 中小企業・個人事業主向け</div>
<h1>デザインの<br>お悩み、<br><span>診察</span>します<span class="period">。</span></h1>
<p>農園のギフト箱、工場の技術提案、採用案内。<br>岡山での仕事のこと、聞かせてください。</p>
<div class="entry frontlinks">${link('start','無料で問診を始める　→')}${link('model1','診断例を見る ↗','example')}</div><small>全9問　・　写真は任意　・　登録不要</small></div>
<img class="branchScene" src="peach-town.png" alt="倉敷川沿いで看板を診るクリニックの犬"></section><svg class="wave" viewBox="0 0 1440 85" preserveAspectRatio="none" aria-hidden="true"><path fill="#ffdfcd" d="M0 52Q200 100 490 52T955 32T1440 20V85H0Z"/><path fill="#fff" d="M0 62Q200 110 490 62T955 42T1440 30V85H0Z"/></svg></div>
<div class="branchNote"><strong>地域デザイン外来</strong><span>岡山の事業者に、相談時間を先に確保。小さな改善は一つから、調査費は地域で分担。</span>${link('regional','地域枠と共同募集を見る →','link')}</div>${localHighlights()}<section class="okpage field"><div class="kicker">OKAYAMA　／　事業のカルテ</div><h2>あなたの仕事に近い相談例</h2><p>実際の問診を体験できる、架空の診断例です。</p><div class="bizCards">${[0,1,6].map(bizCard).join("")}</div>${link("cases","全9業種の診断例を見る　→","outline")}<details class="studyPanel"><summary>倉敷の事例から試し方を探す</summary><div class="kicker kur">地域研究　／　倉敷美観地区</div><h2>倉敷のお店なら、どうしてる？</h2><div class="topics">${visits.map(([name],i)=>`<button aria-pressed="${i===topic}" onclick="selectTopic(${i})">${name}</button>`).join('')}</div><div id="visit" aria-live="polite">${visitPanel()}</div>
<div class="allshops">${link('shops','倉敷の11店舗をすべて見る　→','outline')}</div></details></section>${faqArea()}`
}
