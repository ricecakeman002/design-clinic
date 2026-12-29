const main=document.querySelector('main'), key='okayama.v1'
let business=true,a=[],photo=null,records=[],active=null,busy=false
try{records=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
const notes=[
'木の横看板と足元のメニュー。離れて見る人と、立ち止まる人で情報を分ける例です。',
'緑の壁に赤いひさし。建物の色と入口の色の差に注目してみましょう。',
'白いアーチの内側に丸い看板。入口と店の目印が同じ視野に入ります。',
'木格子のカップと右手の通路。お店の目印と入口が離れている例です。',
'白いのれんに濃い丸印。文字を読む前に形で覚えられるか試せます。',
'路地をまたぐのれん。曲がるかどうかを決める位置に目印があります。',
'白い提灯と緑の旗。通りでは形、近くでは大きな「茶」の文字が手がかりになります。',
'路地を抜けた先に淡い色の旗。曲がる前と後で見える情報が変わります。',
'のれんと売場に同じ桃の図柄。別の場所で同じ印を繰り返す方法です。',
'上部の店名と下部の商品写真。最初に伝えたい情報はどちらでしょうか。',
'柱の間に分けて掛けた白いのれん。建物のリズムに沿って店名を見せています。']
function pic(i,mark=false){
const j=[0,1,2,3,3,11,4,5,6,7,7,8,9,10,6][i],x=j%4*384+3,y=Math.floor(j/4)*341+4
return `<svg class="pic" viewBox="${x} ${y} 378 333" role="img" aria-label="デザイン解説用の創作イラスト"><image href="examples.png" width="1536" height="1024"/>${mark?'<path d="M1190 137V105H1460l-15 -15m15 15-15 15" fill="none" stroke="#ffe271" stroke-width="6"/>':''}</svg>`
}
const link=(hash,label,cls='btn')=>`<a class="${cls}" href="#${hash}">${label}</a>`
function cases(ids){return '<div class="grid">'+ids.map(i=>`<div class="card">${pic([0,1,2,3,6,7,8,10,11,12,13][i])}<small>解説イラスト　／　倉敷市 ${db[i].addr}</small><h3>${db[i].name}</h3><p>${notes[i]}</p>${i===3?link('sample','診断例を見る','link'):`<a class="link" target="_blank" rel="noopener" href="${db[i].url}">参考記事 ↗</a>`}</div>`).join('')+'</div>'}
const branches=[
['どこで道を聞かれますか？',['お店に来る前、電話やSNSで','通りから建物を探すとき','建物に着いてから入口まで','入口を通った後、店に着くまで']],
['どんな反応がありますか？',['何を扱う店か聞かれる','商品が多くて選べないと言われる','値段と内容を何度も聞かれる','説明すると初めて良さが伝わる']],
['どんな場面で間違われますか？',['店名を伝えるとき','外観を頼りに探すとき','商品を見比べるとき','SNSで検索するとき']],
['特に違いが気になるのは？',['店頭とSNS','店内の掲示とメニュー','包装とショップカード','スタッフごとの投稿']],
['いちばん知りたいことは？',['何の店に見えるか','見つけやすいか','どの商品に目が行くか','何を覚えて帰るか']]]
const clues=[
[['地図の到着点と実際の入口にずれがあるかもしれません。','地図のピンから入口までの最後の曲がり角を一枚で案内する。'],['正面の表示が横からは細く見える可能性があります。','左右の来店方向から見た写真に、最初に見える目印を記す。'],['店名の位置と進む方向が離れ、別の情報に視線が移る可能性があります。','案内図の店名の隣に矢印と短い行き先を添える。'],['最初の目印が曲がり角で途切れているかもしれません。','迷う分岐に同じ印と「この先」の紙見本を置く。']],
[['店名が先に立ち、扱うものが伝わりにくい可能性があります。','代表商品を一つ、写真と短い品名で見せる。'],['同じ強さの選択肢が並ぶと、比較の起点がなくなります。','選ぶ基準を「初めての方へ」など一つに絞り、代表例の周囲を空ける。'],['内容と価格を視線で結び直す負担がありそうです。','一品ごとに名称・量・価格を近づけ、次の品との間だけ広げる。'],['写真だけでは使う場面や違いが読み取りにくいかもしれません。','普段口頭で伝える一番の違いを一行にして、該当する写真に添える。']],
[['略称や表記の揺れで検索先が分かれそうです。','店名、読み方、地区名の順を地図と店頭で統一する。'],['周囲と似た素材の中で、自店だけの形が見つけにくいのかもしれません。','入口の輪郭や既存の印を一つ選び、道案内にも同じ形を使う。'],['包装を離れて見ると、隣の商品との違いが小さいかもしれません。','棚の写真で自店だけの印を探し、包装正面の同じ位置にそろえる。'],['小さな丸い表示では細い文字が消える可能性があります。','アイコンを実際の表示サイズで並べ、輪郭だけでも違う案を試す。']],
[['来店前に見た目印が入口では見つからない可能性があります。','プロフィールに店頭と同じ目印を使う。'],['見出しの書体や強調色の意味が場所ごとに違うかもしれません。','商品名と価格の文字の強弱を一組だけ決めて両方に使う。'],['持ち帰った後に購入先を思い出す手がかりが少ないかもしれません。','包装とカードの一角に同じ印を同じ配色で配置する。'],['その都度選ぶ色や余白がばらつきの原因かもしれません。','余白、見出し位置、強調色だけ決めた投稿ひな型を共有する。']],
[['お店の第一印象と実際の業種を照合します。','店名以外の説明をせず、何の店に見えるか聞く。'],['案内に必要な手がかりがどこで消えるか探します。','駅側から歩いてもらい、立ち止まった位置を記す。'],['店主のおすすめと最初に目に入る商品を照合します。','写真を一度だけ見せ、最初に気づいた商品を聞く。'],['お客様が持ち帰る記憶の手がかりを探します。','写真を伏せてから、色・形・名前の何が残ったか尋ねる。']]]
const settings=[
['通りに面した路面店','向かい側と店のすぐ前で見える範囲が変わります。遠くからは一つの目印、近くでは詳しい説明を試しましょう。'],
['路地の奥・中庭','通り、曲がり角、店先の順に、同じ目印が見えなくなる地点を探しましょう。'],
['複数店舗が入る建物','共用の案内と自店の表示をセットで確認。共有部分に手を加える前に管理者と相談しましょう。'],
['オンライン・出店中心','一覧の小さな画像から商品詳細まで、同じ印をたどれるか見比べてください。']]
const keep=[
['今のロゴや書体','字形を残し、まず周囲の余白だけ変える。'],['町並みになじむ静かな雰囲気','看板を増やす前に既存の枠で明暗差を試す。'],['常連さんが覚えている色','色を変えず、見出しの大きさと配置を試す。'],['まだ決まっていない','覚えている特徴をお客様に一つ聞き、それを残す。']]

function questions(v){
const thing=['看板やメニュー','商品や値札','施術や料金の案内','商品やサービス'][v[1]]||'お店'
return [
['お店はどのエリアにありますか？',['倉敷美観地区・周辺','倉敷市のその他の地域','岡山市','岡山県内のその他の地域']],
['どんなお仕事ですか？',['カフェ・飲食店','小売・お土産店','美容・サロン','その他の事業']],
['いちばん届けたい相手は？',['初めて訪れる観光客','近所にお住まいの方','海外からのお客様','いつものお客様']],
[(v[0]===0?'美観地区で、':'')+thing+'について、気になることは？',['お店の場所をよく聞かれる',v[1]===0?'おすすめのメニューが伝わらない':'商品やサービスの違いが伝わらない','近くのお店と間違えられる','写真や印刷物の雰囲気がばらばら','どこから直すか分からない']],
['どのくらいの予算で始めたいですか？',['まずはお金をかけずに','1万円以内で試したい','専門家への相談も考えたい','まだ決めていない']],
['お客様と出会う場所に近いのは？',settings.map(x=>x[0])],
[...(branches[v[3]]||branches[0]).slice(0,1),[...(branches[v[3]]||branches[0])[1],'まだ分からない']],
['ここ一か月、気になる場面はどのくらいありましたか？',['週に何度も','月に数回','ほとんどない','まだ記録していない']],
['見直すときも、大切にしたいものは？',keep.map(x=>x[0])]]}
function quiz(n){
 const [title,opts,hint]=(business?intake(a):questions(a))[n]
 const stages=business?['活動地域','事業内容','今回の目標','届けたい相手','お悩み','見直すもの','確認状況','残したいもの','ご予算']:['お店の場所','お仕事','お客様','お悩み','ご予算','お店の環境','具体的な場面','頻度','残したいもの']
 const note=hint||['お店がある地域を教えてね。','いちばん近いお仕事を選んでね。','どんな方に来てほしいですか？','最近、お店で気になったことはありますか？','お金をかけずに試す方法もあります。','お客様が最初にお店を見る場所を想像してね。','この場面に合わせて、最初に試すことを考えます。','分からないときは、まず記録から始めましょう。','最後の質問です。これからも守りたいものは何ですか？'][n]
 const dog=dogArt([0,1,0,1,3,1,0,1,3][n],'quizDog')
 return `<section class="quiz"><aside class="guide">${dog}<div class="intro card"><div><em>STEP 0${n+1} — ${stages[n]}</em>「${note}」</div></div></aside><div class="formBody">
 <div class="trail" aria-label="問診の進み具合">${stages.map((_,i)=>`<span class="${n===i?'now':n>i?'done':''}">${n>i?'✓':i+1}</span>`).join('')}</div>
 <small>全9問　／　残り約${Math.ceil((9-n)*15/60)}分（目安）</small><h2>${title}</h2>当てはまるものを一つ選んでください。
 <div class="grid" style="--n:2">${opts.map((s,i)=>`<button class="choice card" aria-pressed="${a[n]===i}" onclick="choose(${n},${i},this)">${s}</button>`).join('')}</div>
 <div class="reaction" aria-live="polite">${a[n]!=null?'選択中　・　'+opts[a[n]]:''}</div>${n===0?outsideChoice():''}${n===5?styleChoices():''}<hr><div class="row">${link(n?'q'+n:'start','← 戻る','outline')}<button id="next" class="btn" ${a[n]==null?'disabled':''} onclick="location.hash='${n===8?'photo':'q'+(n+2)}'">${n===8?'問診を終える':'次へ'}　→</button></div></div></section>`
}
function choose(n,i,el){if(a[n]!==i)consult=null;if(business&&n===2&&a[n]!==i){a[3]=null;a[4]=null}if(!business&&n===3&&a[n]!==i)a[6]=null;a[n]=i;main.querySelectorAll('.choice').forEach(b=>b.setAttribute('aria-pressed',b===el));document.querySelector('#next').disabled=false;$('.reaction').textContent='選択中　・　'+el.textContent}
async function readPhoto(f){
 if(!f||busy)return
 busy=true;let msg=document.querySelector('#msg');msg.textContent='写真を読み込んでいます…'
 try{
 const img=await createImageBitmap(f),c=document.createElement('canvas'),scale=Math.min(1,720/Math.max(img.width,img.height))
 c.width=Math.max(1,img.width*scale);c.height=Math.max(1,img.height*scale)
 const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);img.close()
 let d=ctx.getImageData(0,0,c.width,c.height).data,m={}
 for(let i=0;i<d.length;i+=4){let k=(d[i]>>5)*64+(d[i+1]>>5)*8+(d[i+2]>>5),p=m[k]??=[0,0,0,0];p[0]++;for(let j=0;j<3;j++)p[j+1]+=d[i+j]}
 const groups=Object.values(m).sort((x,y)=>y[0]-x[0]).slice(0,5),shares=groups.map(row=>row[0]/(d.length/4))
 let colors=groups.map(p=>'#'+p.slice(1).map(x=>Math.round(x/p[0]).toString(16).padStart(2,'0')).join(''))
 if(msg.isConnected){photo={src:c.toDataURL('image/jpeg',.72),colors,shares};render()}
 }catch{msg.textContent='画像を読み込めません。JPEG・PNGでお試しください。'}finally{busy=false}}
function viewPhoto(p){return `<div class="card"><h3>写真の色を見てみましょう</h3><img class="snap" src="${p.src}" alt="選択した写真"><button class="outline" onclick="this.previousElementSibling.classList.toggle('mono')">カラー／白黒を切り替える</button>${colorShare(p)}<div class="swatches">${p.colors.map((c,i)=>`<span><i style="background:${c}"></i>${c}${p.shares?"　"+(100*p.shares[i]).toFixed(1)+"%":""}</span>`).join('')}</div><small>写真全体の近い色をまとめ、面積順に最大5色を表示。背景や光も含みます。</small><p>白黒にしても、伝えたい文字や輪郭が背景から浮かんで見えますか？ 見えにくければ明暗差を広げてみましょう。</p></div>`}
function upload(){return `<div class="label">問診完了　✓　／　追加検査は任意です</div><h1>写真も一緒に見てみますか？</h1><p>写真がなくても診断と改善案をお届けします。写真を加えると色の抽出と白黒比較ができます。</p><label class="upload">写真・営業資料・デザイン案などの画像を1枚<br><input type="file" accept="image/png,image/jpeg,image/webp" onchange="readPhoto(this.files[0])"><div id="msg" role="status">この端末で処理します</div></label>${photo?viewPhoto(photo)+'<button class="link" onclick="photo=null;render()">写真を外す</button>':''}<div class="action">${link('q9','← 問診に戻る','outline')}${link('report',photo?'写真と一緒に診断する →':'写真なしで診断する →')}</div>`}
const plans=[
['入口までの道順を、目印でつなぎましょう','看板を見たあと、次に進む方向が伝わりにくい可能性があります。','通りから入口まで歩いて、迷いそうな分かれ道を写真に撮る。','写真に矢印と店名を添え、元の写真と比べる。','初めての人が最初に入口を指せた人数',[5,2]],
['いちばん伝えたいものを、ひとつ大きく','見出しや写真が同じ大きさだと、選ぶ手がかりが埋もれることがあります。','おすすめを一つ選び、写真と名前と価格を近くにまとめる。','周りに余白を作り、見出しだけを一段階大きくする。','最初におすすめを言い当てた人数',[6,9]],
['店名を隠しても残る目印を育てましょう','近くのお店と、色や形の印象が似ているかもしれません。','自店と近くの店の写真を並べ、共通の色や形を探す。','自店らしい形を一つ決め、看板と手渡すものに繰り返す。','店名を隠しても自店を選べた人数',[4,8]],
['色と文字の使い方をそろえましょう','媒体ごとに見た目が変わると、同じお店だと気づきにくくなります。','店頭、SNS、印刷物の写真を横に並べる。','共通の色と見出しの書体を決め、次の投稿に使う。','別の媒体でも同じ店だと判断した人数',[8,10]],
['お客様の第一印象から始めましょう','まず、届けたい印象と実際に伝わる印象の差を調べましょう。','お店を表す言葉を一つ書いておく。','写真を初めて見る人に3秒見せ、何のお店に見えたか聞く。','期待した印象と答えが近かった人数',[0,1]]]
const tests=[
[['地図から最後の曲がり角を選べた','地図を見て、最後はどこで曲がりますか？'],['通りから建物を見つけた','どの建物を目指しますか？'],['正しい入口を最初に指せた','どこから入りますか？'],['分岐を迷わず進めた','この先はどちらへ進みますか？']],
[['業種を言い当てた','何のお店だと思いますか？'],['おすすめを一つ選べた','最初に試すなら、どれにしますか？'],['商品と価格を正しく結びつけた','この内容だと、いくらになりますか？'],['説明なしで特徴を言えた','ほかと何が違うと感じますか？']],
[['店名を正しく検索できた','店名を聞いて地図で探せますか？'],['外観を見分けた','この店は並んだ建物のどれですか？'],['棚から自店の商品を選べた','同じお店の商品はどれですか？'],['公式アカウントを選べた','どのアイコンがお店のものですか？']],
[['投稿から店頭を特定した','この投稿はどの店のものですか？'],['同じ商品の案内を選べた','このメニューに対応する掲示はどれですか？'],['包装とカードを組み合わせた','この包みに付くカードはどれですか？'],['同じ店の投稿を選べた','同じお店の投稿をまとめられますか？']],
[['業種を言い当てた','何の店に見えましたか？'],['一度で入口を指せた','どこから入りますか？'],['おすすめを最初に選んだ','最初に目に入った商品は？'],['意図した特徴を覚えていた','何が印象に残っていますか？']]]
function shopMetric(v){const t=tests[v[3]][v[6]];return t?t[0]+"人数":plans[v[3]][4]}
function report(v,p,sample=false,saved=null){
const [r,t,u,i,b,s,m,f,k]=v
const [title,why,first,second,metric,ids]=plans[i]
const answer=questions(v).map(([q,opts],idx)=>[q,opts[v[idx]]??'未回答'])
const what=answer[3][1],moment=answer[6][1],place=settings[s],guard=keep[k]||keep[3],hint=clues[i][m]||[why,first]
const item=['季節の一品と価格','主力商品の包装と値札','施術名・所要時間・料金','代表的なサービスと料金'][t]
const person=['道を知らない観光客に、説明なしで試してもらいましょう。','近くに住む方に、普段の通り道で変化に気づくか聞きましょう。','日本語に頼らず、写真や記号を頼りに選べるか試しましょう。','常連の方がいつも頼りにしている目印を一つ聞きましょう。'][u]
const priority=f===0?'まず一か所、今週試しましょう':f===1?'次の営業日に、同じ場面を観察しましょう':'まず観察。制作の判断はその後で'
const focus=i===0&&m===2?5:i===4?[1,5,9,4][m]??0:ids[0]
const other=i===0&&m===2?2:[0,5,3,8][s]??ids[1]
const examples=[...new Set([focus,other,...ids])].slice(0,2)
const test=tests[i][m],assess=test?test[0]+'人数':metric
const axes=[
['視認性',s===3?'一覧の縮小画像で輪郭が残るか。':'初めて来る方向から、立ち止まらずに店の目印が見えるか。'],
['情報の順序',['店名から次の行き先へ目が移るか。',item+'を一つのまとまりとして追えるか。','他店との違いが小さな説明より先に目に入るか。','媒体を替えても同じ位置に店名があるか。','最初に目に入るものと伝えたいことが一致するか。'][i]],
['色彩','白黒でも主役と背景を区別できるか。色だけで区別していたら縁や余白も試す。'],
['文字',u===2?'読み慣れない言葉でも、写真と文字の対応が分かるか。':'店名の個性を残しながら、案内の小さな文字を読み取れるか。'],
['周囲との調和',s===3?'ほかの出店者と並べても、自店の区画が分かるか。':'柱や格子を隠さずに、既存の面の中で伝えられるか。'],
['独自性','名前を伏せても、形や色から別の場面で同じ店を選べるか。']]
const top=[[0,1],[1,3],[5,2],[2,5],[[1,3],[0,4],[1,2],[5,2]][m]||[0,1]][i]
return `<div class="diagnosis"><div class="reportHead"><div class="label">${sample?'診断例　／　倉敷の町家カフェ（仮想事例）　・　仮の回答':saved?'マイカルテ　／　'+saved.date:'岡山院　／　問診レポート'}</div>
<h1>${i===0&&m===0?"地図から店先まで、最後の曲がり角を案内しましょう":title}</h1></div><div class="introGrid"><div class="lead"><b>${priority}</b><h3>${m==null||m===4?what:moment}</h3>${hint[0]}<p><strong>最初の一手</strong>　${hint[1]}</p><small>回答から立てた仮説です。写真や売上から効果を判定したものではありません。</small></div>${overview(axes,top,sceneMap[i],m,answer[2][1],place?.[0]||"来店",saved?.trial,v)}</div>
<details><summary>判断のもとになった回答を確認</summary>${answer.map(([q,val])=>`<p>${q}<br><strong>${val}</strong></p>`).join('')}</details>
<h2>01　${["どこで迷っているか","選びにくさの原因を探る","他店と混同する場面","印象が変わる場所","最初の印象を確かめる"][i]}</h2>
<p>ご相談は「${what}」。${m!=null&&m!==4?'「'+moment+'」という場面に絞ります。':''}${f===2?'最近はほとんど起きていないため、大きく変える必要があるかを先に確かめましょう。':f===0?'繰り返し起きているので、混雑や天気でも変わるかを記録しましょう。':f===1?'時々起きるなら、起きなかった日との違いも手がかりになります。':'頻度が分かるまで、気づいた場面を一週間メモしましょう。'}</p>
<div class="grid"><div class="card"><b>${place?.[0]||'来店の流れ'}</b><p>${place?.[1]||why}</p></div><div class="card"><b>${answer[2][1]}</b><p>${person}</p></div></div>
<h3>別の可能性も確認</h3><p>${['入口が分かっていても地図のピンが裏口なら迷います。地図だけを直して解消するなら、看板はそのままで十分です。','説明が読めても迷うなら、価格帯や選択肢の数も聞いてください。','名前そのものが似ているなら、配色の変更より先に地区名を添えて伝えてみましょう。','用途による違いは自然です。お客様が同じ店だと分かれば、すべてを同じにする必要はありません。','困る場面が再現できないなら、今の見せ方を記録して次回の基準にしましょう。'][i]}</p>
${sample?`<div class="grid"><div>${pic(3,true)}案内板と通路を一緒に見る</div><div>${pic(5)}通路の黒板と奥の明るさを比べる</div></div><p>通路の黒板にも同じカップを描くと、奥へ進んでよいことが伝わるか試してみましょう。</p><small>AI生成画像と仮の回答を使った診断例です。</small>`:''}
<h2>02　六つの視点で自己チェック</h2><p>今回の優先項目は「${axes[top[0]][0]}」と「${axes[top[1]][0]}」。実際の見え方はお店で確かめてください。</p>
${[...top,...axes.map((_,j)=>j).filter(j=>!top.includes(j))].map((j,n)=>`<div class="axis ${n<2?'priorityAxis':''}" data-lens="${j}"><strong>${n<2?'★ ':''}${axes[j][0]}</strong><span>${axes[j][1]}</span></div>`).join('')}

<h2>03　倉敷の二つの実例から</h2><p>${r===0?'美観地区では、格子や白壁もお店の目印になります。'+(s!==3?'屋外の表示は設置前に<a class="link" href="https://www.city.kurashiki.okayama.jp/cityinfo/city-plan/1006441/1006452/1013330.html">倉敷市の景観基準</a>を確認してください。':''):'現在の研究対象は倉敷美観地区周辺です。'+answer[0][1]+'の平均との比較ではありません。'} 順に、悩みに近い例と、別の見せ方を比べます。</p>${cases(examples)}
<h2>04　お店のデザイン処方箋</h2>
<div class="lead"><b>残したいもの　／　${guard[0]}</b><p>${guard[1]}</p><strong>予算　／　${answer[4][1]}</strong><p>${['紙とスマホだけで試します。印刷や看板の発注は保留です。','まず原寸の見本を1枚だけ。費用を確認し、予算内で効果を見てから増刷しましょう。','現状と試作の写真、迷った場面を持参し、まず一か所の修正費を相談しましょう。','試作までは手元の道具を使い、反応を見て予算を決めましょう。'][b]}</p></div>
<ol class="rx"><li><strong>今日　現状を記録</strong><p>${first} 比較用に、${item}が今どう見えているかも残しましょう。</p></li><li><strong>次の営業日　一つだけ変更</strong><p>${hint[1]} 他の条件は変えずに比較します。</p></li><li><strong>一週間後　反応を再確認</strong><p>反応が変わらなければ元に戻し、次の候補を一つ試します。例：${second}</p></li></ol>
<h2>05　再診で比べること</h2><div class="card"><b>記録する指標</b><h3>${assess}</h3><p>そのまま使える質問　<strong>「${test?.[1]||"最初に何に気づきましたか？"}」</strong></p><p>変更前と後で、別の方に同じ条件で試してもらいます。少人数の結果は改善の手がかりとして使いましょう。</p><div class="review">変更前　____ 人 ／ ____ 人　　変更後　____ 人 ／ ____ 人</div><p>変化があれば別の時間帯でも確認。変わらなければ、正解を伝える前に「何が気になりましたか？」と聞いてみましょう。</p></div>
<div class="action">${sample?link('start','自分のお店を診断する'):saved?link('history','カルテ一覧へ','outline'):link('photo',p?'写真を変更':'写真を追加','outline')}<button class="outline" onclick="window.print()">印刷・PDF保存</button>${sample?'':saved?`<button class="btn" onclick="revisit(${saved.id})">再診する →</button>`:'<button class="btn" onclick="save()">カルテに保存</button>'}</div><small role="status" id="status">${sample?'事例研究に基づく模擬診断です。':'保存先はこのブラウザのみです。写真は縮小して保存します。'}</small></div>`}
function save(){
if(consult?.origin==="report"&&consult.record&&records.some(x=>x.id===consult.record&&x.business===business&&String(x.v)===String(a)&&consult.visualPick===visualPick&&consult.image===photo)){location.hash="saved"+consult.record;return}
const list=[{business,visualPick,id:Date.now(),date:new Date().toLocaleDateString('ja-JP'),v:a.slice(),p:photo,prev:active},...records]
try{localStorage.setItem(key,JSON.stringify(list));records=list;if(consult?.origin==="report")consult.record=list[0].id;location.hash='history'}catch{document.querySelector('#status').textContent='保存できませんでした。空き容量やブラウザの設定をご確認ください。'}}
function revisit(id){consult=null;clinicDraft=null;let old=records.find(x=>x.id===id);visualPick=old.visualPick??null;business=!!old.business;a=old.v.slice();photo=null;active=id;location.hash='q1'}
function outcome(x){
 const log=x.trial||{}
 const metric=x.metric||(x.business?objectives[x.v[2]][5]+'人数':shopMetric(x.v))
 const delta=log.after-log.before
 return `<details class="trial"><summary>改善の記録　${log.total?log.before+' → '+log.after+'人 / '+log.total+'人':'変更前と変更後を比べる'}</summary>
 ${log.total?trialChart(log):""}<form onsubmit="event.preventDefault();recordTrial(this,${x.key?"&quot;"+x.key+"&quot;":x.id})">
 <p>${escapeHTML(metric)}を記録します。変更前後で同じ人数に、同じ条件で試しましょう。</p>
 <label>試したこと<input name="note" required maxlength="180" value="${escapeHTML(log.note)}"></label>
 ${['total','before','after'].map((k,i)=>`<label>${['各回の人数','変更前にできた人数','変更後にできた人数'][i]}<input name="${k}" type="number" required min="${i?0:1}" max="99999" value="${log[k]??''}"></label>`).join('')}
 <button class="outline">記録を保存</button><p role="status">${log.total?log.date+'　'+(delta>0?'＋'+delta+'人。別の日にも確認しましょう。':delta===0?'変化なし。次は一か所だけ変えて試しましょう。':delta+'人。迷った場所を聞き、元の案と見比べましょう。'):''}</p></form></details>`
}
function recordTrial(form,id){
 const data=new FormData(form), trial={date:new Date().toLocaleDateString('ja-JP'),note:data.get('note'),total:+data.get('total'),before:+data.get('before'),after:+data.get('after')}
 const msg=form.querySelector('[role=status]')
 if(Math.max(trial.before,trial.after)>trial.total){msg.textContent='各回の人数を超えています。';return}
 const db=clinicRead(),entry=db.items.find(x=>x.key===id)
 const rid=entry?entry.record:id
 const list=records.map(x=>x.id===rid?{...x,trial}:x)
 for(const x of db.items)if(x===entry||rid&&x.record===rid)x.trial=trial
 try{localStorage.setItem(key,JSON.stringify(list));records=list}catch{msg.textContent='保存できませんでした。';return}
 if(!clinicWrite(db))return
 const parent=form.closest('details'),box=parent.closest('article')?.querySelector('.repeatBox')
 parent.outerHTML=outcome(entry||list.find(x=>x.id===rid)).replace('<details ','<details open ')
 if(box)box.innerHTML=repeatActions(entry)
}
function historyView(){return guideProgress(false)+dogArt(3,'iconDog')+'<h1>マイカルテ</h1><div class="localNav"><a class="link" href="#regional-mine">外来予約・制作相談・納品 →</a><a class="link" href="#regional-results">改善の記録一覧 →</a></div><p>このブラウザに保存した診断です。再診すると前回の回答から始められます。</p>'+records.map(x=>{
let old=records.find(o=>o.id===x.prev)
return `<div class="card"><small>${x.date}　${x.business?sectors[x.v[1]][0]:questions(x.v)[1][1][x.v[1]]}</small><h3>${x.business?objectives[x.v[2]][1]:plans[x.v[3]][0]}</h3>${caseTrail(x.id)}${outcome(x)}${old?`<details><summary>前回との比較</summary>${old.trial?`<p>前回の試作　${escapeHTML(old.trial.note)}　${old.trial.before} → ${old.trial.after}人 / ${old.trial.total}人</p>`:""}<div class="grid">${[old,x].map(y=>`<div>${y===old?'前回':'今回'}　${y.business?intake(y.v)[4][1][y.v[4]]:questions(y.v)[3][1][y.v[3]]}${y.p?viewPhoto(y.p):'<p>写真なし</p>'}</div>`).join('')}</div></details>`:''}<div class="action">${link('saved'+x.id,'結果を開く','outline')}<button onclick="revisit(${x.id})">再診する</button><button class="link" onclick="removeRecord(${x.id})">削除</button></div></div>`}).join('')+(records.length?'':'<p>まだ保存した診断はありません。</p>')+'<a href="#start" class="btn">新しく問診を始める</a>'}
function removeRecord(id){if(confirm(localize('このカルテを削除しますか？'))){const list=records.filter(x=>x.id!==id);localStorage.setItem(key,JSON.stringify(list));records=list;render()}}
function render(){
let h=location.hash.slice(1),saved=records.find(x=>'saved'+x.id===h),q=/^q[1-9]$/.test(h),n=Number(h[1])-1
roleShell(h)
 if(!h||h==='welcome'){main.innerHTML=gatePage();window.scrollTo(0,0);return}
 loadProjects(clinicRead())
 if(h==='studio'||h.startsWith('studio-')){main.innerHTML=studioPage(h);window.scrollTo(0,0);showGuide();afterRoute(h);return}
 let missing=(business?intake(a):questions(a)).findIndex((_,i)=>a[i]==null);if(missing>=0&&((q&&n>missing)||(['photo','report'].includes(h) ))){location.replace('#q'+(missing+1));return}
let body=/^(departments|department[0-5]|referral|refer[0-5])$/.test(h)?'<div class="regional hub">'+departmentsPage(/[0-5]$/.test(h)?+h.at(-1):null,h.startsWith('refer'))+'</div>':/^regional(?:-|$)/.test(h)?regionalPage(h):h.startsWith("care-")?'<div class="care">'+carePage(h.slice(5))+'</div>':h==='start'?optionBox():/^model[0-8]$/.test(h)?businessReport(example(+h[5]),null,true):h==='cases'?library():q?quiz(n):h==='about'?about():h==='photo'?upload():h==='report'?(business?businessReport:report)(a,photo):h==='sample'?report([0,0,0,0,0,2,2,0,0],null,true):saved?(saved.business?businessReport:report)(saved.v,saved.p,false,saved):h==='history'?historyView():h==='shops'?'<div class="label">倉敷美観地区とその周辺</div><h1>地域のデザイン事例</h1><p>10店舗と仮想のカフェ1件の事例から、看板や入口の工夫を見てみましょう。各図は特徴を説明するための創作イラストです。実際の店構えとは異なります。</p>'+cases(db.map((_,i)=>i)):null
if(saved||h==="report"||h==="sample"||/^model[0-8]$/.test(h))body=body.replace("</h1>",'</h1><button class="link noprint jumpCare" onclick="document.querySelector(&quot;.nextCare&quot;).scrollIntoView()">診断後の相談先を見る ↓</button>')+nextOptions()
const result=body?.startsWith('<div class="diagnosis">')
main.innerHTML=q?body:result?'<div class="pink"><section class="report">'+body+'</section></div>':body?'<section class="okpage">'+body+'</section>':welcome()
if(result){if(consult&&consult.origin!==h)consult=null;if(h==='report'||saved)openCare('prepare');formatReport();$('.reportPair').insertAdjacentHTML('afterend',referralCard(openCare('preview')));reportLayers(saved?saved.p:h==="report"?photo:h==='sample'?cafePhoto:null)} const planner=main.querySelector(".projection");if(planner)projection(planner.closest("form"));window.scrollTo(0,0);showGuide();afterRoute(h)
}
main.addEventListener("click",e=>{if(busy&&e.target.closest("a,button"))e.preventDefault()});window.onhashchange=render;render()
