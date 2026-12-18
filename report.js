// Each pair is a zero-based question and option index.
const fields=[
 ['パッケージデザイン','商品の第一印象やギフトとしての魅力を高めます。まずは売り場での見え方を比べてみましょう。',0,[[0,0],[3,0],[3,3],[4,2]]],
 ['ブランディング','ロゴや色、言葉のトーンをそろえ、お店や商品らしい世界観をつくります。',0,[[0,1],[1,4],[3,2],[4,1],[4,4]]],
 ['Webデザイン','スマホで見やすい構成に整え、購入や問い合わせまでの流れを短くします。',1,[[0,2],[1,3],[3,4],[4,3]]],
 ['広告・PR','お客様がよく見る場所を調べ、SNSやチラシで伝える内容を決めましょう。',2,[[0,3],[0,4],[3,1],[3,5]]]]
function scoreFields(){
 const fit=[[1,3],[0,1],[2,4],[0,3,4]]
 const score=(f,k)=>f[3].reduce((s,[i,j])=>s+(answers[i].has(j)?[5,1,1,3,4][i]:0),0)+Number(fit[k].some(j=>answers[2].has(j)))
 const sorted=fields.map((f,i)=>[f,score(f,i)]).sort((a,b)=>b[1]-a[1])
 return sorted
}
function recommend(){
 const sorted=scoreFields()
 const result=sorted.map(pair=>pair[0])
 if(sorted[0][1]<=1)result.unshift(['初回相談','まだ方向が決まっていない場合は、今のお悩みを一緒に整理しましょう。',2])
 return result
}
function report(){
 const ranked=recommend(),ids=[...new Set(ranked.map(f=>f[2]))].slice(0,2)
 const block=(title,body)=>card('<em>'+title+'</em>'+body)
 const box=(t,p)=>'<div class="gray"><strong>'+t+'</strong><p>'+p+'</p></div>'
 return `<div class="pink"><section class="report">
 ${card('<img src="22.png" alt="診断レポートを届けるマスコット"><h2>デザインカルテ｜'+ranked[0][0]+'</h2><p>選択した項目から考えられる方向性です。自由記述は相談用のメモとして表示しています。</p>')}
 ${grid([block('01. 現在の課題','<h3>お悩みの整理</h3><p>'+escapeText(labels(0))+'</p>現在の状況<br>'+escapeText(labels(1))),block('02. 課題の分析','<h3>背景にあるポイント</h3>届けたい相手<br>'+escapeText(labels(2))+'<p>目標<br>'+escapeText(labels(3))+'</p>')],2)}
 ${chart()}
 ${block('03. おすすめのデザイン分野','<h3>お悩みに合わせたデザインの提案</h3>'+grid(ranked.slice(0,3).map(f=>box(f[0],f[1])),3))}
 ${block('04. おすすめの次のステップ','<h3>相談前にできる3つのこと</h3>'+grid([box('現状の写真やメモを集める','今の商品やお店の写真を集め、気になる部分に印をつけてみましょう。'),box('誰に届けたいか1人思い浮かべる','その人がどこで商品を知り、何を見て選ぶか考えてみましょう。'),box('相談内容を整理する','希望するサポート「'+escapeText(labels(4))+'」をデザイナーに伝えましょう。')],3))}
 <em>05. おすすめのデザイナー</em><h3>あなたのお悩みに合いそうなデザイナー</h3>${profiles(ids)}
 <section class="actions" aria-label="カルテの保存と相談">
 <img class="resultDog" src="result.png" alt="">
 <div class="saveBody"><h3>今日のカルテをお手元に。</h3>
 <p role="status" id="saveHint"></p>
 <div class="saveButtons"><button class="btn saveBtn" onclick="saveReport(this)"></button>
 <a class="outline" href="#profile${ids[0]}">デザイナーに相談する →</a></div>
 <div class="utilities"><button onclick="print()"><svg viewBox="0 0 24 24"><path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1"/></svg>印刷する</button><a href="#q1" onclick="resetQuiz()"><svg viewBox="0 0 24 24"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg>もう一度診断する</a></div></div></section></section></div>`
}
function updateSave(failed=false){
 const saved=get('dc-report')===snapshot(),el=$('.saveBtn')
 el.disabled=saved
 el.innerHTML=saved?'✓　保存しました':mark('clip')+'カルテを保存する'
 $('#saveHint').textContent=failed?'保存できませんでした。印刷からPDFに保存できます。':saved?'このブラウザの「マイページ」で見返せます。':get('dc-report')?'保存すると、前回のカルテが上書きされます。':'保存すると、このブラウザの「マイページ」で見返せます。'
}
