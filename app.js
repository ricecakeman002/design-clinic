const $=s=>document.querySelector(s)
const questions=[
["悩みを選ぶ","ようこそ！ 5つの質問で、いっしょにお悩みを整理しましょう。まずは気になることからどうぞ。","どんなことでお困りですか？","商品の魅力が伝わらない|ブランドのイメージがない|Webサイトを改善したい|新しい顧客を増やしたい|宣伝・PRの方法がわからない|まだよくわからない",11],
["現状を知る","お店の看板や商品の箱、いつものチラシを思い浮かべてみてくださいね。","いまのデザインはどんな状況ですか？","まだ何も作っていない|ロゴや基本的なデザインはある|すでにWebサイトやパッケージがある|デザインはあるが、古く感じる|全体的に見直したい",7],
["届けたい相手を知る","いつものお客さまでも、これから出会いたい人でも大丈夫ですよ。","商品やサービスを誰に届けたいですか？","若い世代|家族・一般消費者|企業・ビジネス関係者|観光客・海外の人|地域の人|まだ決まっていない",10],
["目標を考える","あと2問です。半年後、お客さまからどんな言葉を聞けたらうれしいですか？","デザインを通して、何を実現したいですか？","商品の魅力をもっと伝えたい|新しいお客様を増やしたい|ブランドの認知度を高めたい|売上・購入につなげたい|サービスをもっと使いやすくしたい|新しい市場に進出したい",13],
["希望するサポートを選ぶ","最後の質問です。まずは話を聞いてほしい、という方は『アドバイス』を選んでくださいね。","どのようなサポートを希望しますか？","デザインについてアドバイスがほしい|デザインの方向性を一緒に考えてほしい|ロゴやパッケージなどを制作してほしい|Webサイトやサービスを改善してほしい|ブランド全体を見直してほしい|継続的にデザインをサポートしてほしい",14]]
const brand='<a class="brand" href="#home"><img src="24.png" alt=""><span>デザインクリニック<small>デザインの総合相談室</small></span></a>'
const nav='<nav><a href="#about">はじめての方へ</a><a href="#project">案件を探す</a><a href="#designer">デザイナーを探す</a><a class="account" href="#my">マイページ</a></nav>'
const grid=(items,n=4)=>'<div class="grid" style="--n:'+n+'">'+items.join('')+'</div>'
const card=s=>'<div class="card">'+s+'</div>'
const start='<a href="#q1" class="btn">無料でデザイン問診を始める →</a>'
const home=()=>`
${welcome()}
<div class="gray worries"><section><div class="row"><h2>こんなお悩みはありませんか？</h2><p>当てはまるカードをひとつ選ぶだけで、<br>そのお悩みが選択された状態で問診をスタートできます。</p></div>
${grid(['商品の魅力が伝わらない','ブランドの印象を整えたい','Webサイトを改善したい','もっと多くの人に知ってほしい'].map((t,i)=>'<a class="card" href="#q1" onclick="seedChoice=('+[0,1,2,4][i]+')"><b class="icon">'+mark(['box','pen','web','sound'][i])+'</b><h3>'+t+'</h3><p>'+['こだわりはあるのに、パッケージや店頭での見せ方で損をしている気がする。','お店や商品のロゴ、世界観を統一して、記憶に残るブランドにしたい。','ホームページが古くなったり、スマホで見づらくて問い合わせにつながらない。','チラシ、SNS、紹介カードなど。効果的な宣伝・PRの方法がわからない。'][i]+'</p><span class="link">この悩みで相談する →</span></a>'))}</section></div>
<section id="flow"><h2>ご相談の流れ</h2>
${grid(['問診','診断','マッチング','解決'].map((t,i)=>card('<b>STEP 0'+(i+1)+'</b><h3>'+t+'</h3><p>'+['専門用語は不要です。5つのステップに沿って、今の状況やお悩みをそのまま教えてください。','回答から課題を整理し、おすすめのデザイン分野と次のステップをお伝えします。','課題に合った得意分野や経験を持つデザイナーをご紹介します。','デザイナーと二人三脚でものづくりを開始。小さな相談から始められます。'][i]+'</p>')))}</section>
${branchIntro('business')}
<div class="pink" id="project"><section>${title('デザインで変わった、地域の贈り物。','project','プロジェクト一覧を見る')}
<div class="project card">${peachCover()}<div><b>岡山県</b><h3>清水白桃の魅力を、もっと伝えるには？</h3><p>問診で贈答用の箱に注目し、農家とデザイナーが一緒にふたや帯をデザインしました。完成したギフト箱をご覧ください。</p>
<b>パッケージデザイン</b> <b>ブランディング</b> <b>広告・PR</b><hr><button class="btn rust" onclick="location.hash='#cases'">完成したデザインを見る →</button></div></div></section></div>
<section id="designer">${title('一緒に考えるデザイナーたち。','designer','デザイナー一覧を見る')}${profiles([0,1,2])}</section>
<div class="pink center"><section><img class="cta" src="cta.png" alt=""><h2>まずは、デザイン問診から。</h2><p>登録なしで、5つの質問に約3分で答えられます。</p>${start}</section></div>`
let answers
function quiz(i){
 const [title,msg,q,opts,dog]=questions[i]
 return `<section class="quiz"><aside class="guide"><img src="${dog}.png" alt=""><div class="intro card"><div><em>STEP 0${i+1} — ${title}</em>「${msg}」</div></div></aside><div class="formBody">${progress(i)}
 <h2>${q}</h2>当てはまるものを選んでください（複数選択可）。
 ${grid([...opts.split('|'),'その他'].map((s,j)=>'<button class="choice card" aria-pressed="'+answers[i].has(j)+'" onclick="toggle(this,'+i+','+j+')">'+s+'</button>'),2)}
 <input id="extra" aria-label="その他の内容" maxlength="160" placeholder="具体的に教えてください" value="${escapeText(notes[i])}" ${answers[i].has(other(i))?"":"hidden"} oninput="notes[${i}]=this.value;persist()"><div class="reaction" aria-live="polite"></div><hr><div class="row"><button class="outline" ${i?'':'disabled'} onclick="location.hash='q${i}'">← 戻る</button>
 <span id="warning" role="status"></span><button class="btn" onclick="nextStep(${i})">${i===4?'カルテを受け取る':'次へ進む'} →</button></div></div></section>`
}
