// Keep the guide independent of saved quiz answers and form drafts.
const tour={asked:new Set(),active:false,route:'',part:0,frame:0}
function clearTour(){
 cancelAnimationFrame(tour.frame)
 tour.observer?.disconnect()
 document.querySelectorAll('.tourLayer').forEach(el=>{if(el.open)el.close();el.remove()})
 document.body.classList.remove('onTour')
}
function guideStop(){
 tour.active=false
 phoneMenu(false)
 clearTour()
}
function askTour(){
 guideStop()
 tour.asked.add(creative)
 const modal=document.createElement('dialog')
 modal.className='tourLayer invitation'
 modal.setAttribute('aria-labelledby','tourTitle')
 const names=creative?['プロフィール','作品登録','仕事探し','応募']:['問診','カルテ','募集','応募確認']
 modal.innerHTML=`<div class="inviteArt">${dogArt(creative?8:0)}</div><em>WELCOME　/　${creative?'DESIGNER':'BUSINESS'}</em><h2 id="tourTitle">一緒に使い方を<br>試してみませんか？</h2><p>${creative?'作品を紹介して、地域の仕事に応募する':'お悩みを整理して、デザイナーを募集する'}ところまで、僕がご案内します。</p><div class="questNames">${names.map((n,i)=>'<span><strong>0'+(i+1)+'</strong>'+n+'</span>').join('')}</div><button class="btn" onclick="guideStart()">ガイドを始める　→</button><button class="decline" onclick="guideStop()">今は自分で見てみる</button><small>あとから「使い方ガイド」で始められます。</small>`
 document.body.append(modal)
 modal.oncancel=guideStop
 modal.showModal()
}
function guideStart(){
 tour.active=true
 tour.designer=creative
 tour.part=0
 tour.asked.add(creative)
 playTour()
}
function guide(hash){
 clearTour()
 if(hash==='welcome'||tour.designer!==creative)tour.active=false
 tour.route=hash
 tour.part=0
 if(tour.active)playTour()
 else if((hash==='studio'||hash==='home')&&!tour.asked.has(creative))askTour()
}
function mission(){
 const h=tour.route,p=tour.part
 if(h==='demoReport')return [2,'.tourExample','カルテの見方','これは説明用の見本です。5問に答えると、自分の回答に合わせたグラフが表示されます。','募集へ進む']
 if(!creative){
 if(h==='home')return [1,'.entry a','まずは問診へ！','光っているボタンから、今のお悩みを教えてください。']
 if(h==='resume')return [1,'.pauseScreen button','前の回答を見つけたよ','続きから始めるか、最初からやり直すかを選べます。']
 if(/^q[1-5]$/.test(h)){
 const i=+h[1]-1
 return valid(i)?[1,'.formBody .row .btn','回答できました！　'+(i+1)+' / 5',i===4?'最後の回答です。カルテを受け取りましょう。':'回答は自動で保存されます。次の質問に進みましょう。']:[1,'.formBody .grid','問診　'+(i+1)+' / 5',[ '気になるものを選んでね。複数でも大丈夫！','今あるデザインや素材を教えてください。','実際に商品を使ってほしい人を思い浮かべてね。','半年後に実現したいことは何ですか？','どこまで手伝ってほしいか選んでね。'][i]]
 }
 if(h==='result')return [
 [2,'.chart','カルテが完成！','長い棒ほど回答に関連した分野です。まずは一番高い項目をチェック。','次へ'],
 [2,'.saveButtons','カルテを手元に残そう','保存するとマイページから見返せます。ここから直接デザイナーに相談することもできます。','募集へ進む'],
 [3,'nav a[href="#publish"]','募集を作ってみよう','「プロジェクトを掲載する」を開きましょう。']][p]
 if(h==='publish')return [
 [3,'.dcForm .card:nth-child(1)','依頼内容を決めよう','プロジェクト名、分野、困っていること、納品物を入力。写真は任意です。','条件へ'],
 [3,'.dcForm .card:nth-child(2)','予算と日程を伝えよう','予算・納期・打ち合わせ方法を入力します。未定なら「応相談」でも大丈夫。','担当者へ'],
 [3,'.dcForm .card:nth-child(3)','連絡先を確認しよう','企業名、地域、担当者名、メールを入力。体験版では架空の情報を使ってね。','最終確認'],
 [3,'.dcForm [type=submit]','準備ができたら掲載！','ボタンを押すと、このブラウザのデザイナー側にも募集が表示されます。']][p]
 if(h==='my'&&!postings().length)return [4,'.hub .row','募集の管理場所','掲載した案件や届いた応募は、あとからここで確認できます。','完了']
 if(h==='my'&&postings().length)return [4,'.hub .row','募集を管理しよう','掲載内容はここから編集・取り消しできます。届いた応募は下の「届いた応募」で確認しましょう。','完了']
 return [1,'nav a[href="#q1"]','問診から始めよう','「デザイン問診」から、相談したい内容を整理しましょう。']
 }
 if(h==='studio')return [1,'nav a[href="#work"]','まずは自己紹介！','「マイページ」を開いて、自分のプロフィールを作りましょう。']
 if(h==='work'&&!artist().name)return [1,'main a[href="#artist"]','自分らしいアイコンを選ぼう','「プロフィールを編集」からスタート。']
 if(h==='artist')return [
 [1,'.artistForm .card:first-child','アイコンと名前を決めよう','好きな犬を選ぶか、画像をアップロード。名前と活動拠点を入力してね。','得意分野へ'],
 [1,'.artistForm .card:nth-child(2)','あなたの得意なことは？','専門分野はおすすめ案件に反映されます。作品づくりで大切にしていることも書いてみよう。','連絡先へ'],
 [1,'.artistForm .card:nth-child(3)','連絡先は任意です','企業に表示されるのはマッチング成立後です。体験版では架空の情報を使ってね。','確認へ'],
 [1,'.artistForm .btn','プロフィールを保存！','保存したら、次は作品を紹介しましょう。']][p]
 if(h==='work')return [2,'main a[href="#portfolio"]','次はポートフォリオ！','「作品を管理」を開いて、企業に見せる作品を選びましょう。']
 if(h==='portfolio'&&!artist().works.length)return [2,'main a[href="#addArt"]','最初の作品を飾ろう','「作品を追加」を選んでね。']
 if(h==='addArt'||h.startsWith('revise'))return p===0?[2,'.dcForm .card','作品を紹介しよう','作品名とコンセプトを入力します。写真や制作時の工夫もあると伝わりやすいよ。','保存へ']:[2,'.dcForm .btn','作品を保存しよう','プロフィールに作品が表示されます。']
 if(h==='portfolio'||h==='preview')return [3,'nav a[href="#project"]','作品の準備ができました！','「プロジェクトを探す」から、地域の仕事を見てみよう。']
 if(h==='project'||/^area\d+$/.test(h))return p===0?[3,'.filters','条件を絞ってみよう','キーワード、地域、分野で絞れます。何も選ばずに進んでもOK。','案件を見る']:$('#matches .card')?[3,'#matches','気になる案件を選ぼう','カードの「詳細を見る」を押してみてね。']:[3,'.filters','条件を変えてみよう','該当する募集がありません。条件を減らしてみましょう。','もう一度探す']
 if(h.startsWith('detail')&&$('#memo'))return p===0?[4,'#memo','提案を伝えよう','この仕事で活かせる経験をひとこと書いてね。下書き保存もできます。','応募へ']:[4,'button[onclick^="applyDC"]','応募の最終確認','このボタンで応募が記録されます。体験版では実際の送信はありません。']
 if(h==='entries'&&!readDC('entries').length)return [4,'.hubTitle','応募管理の場所','応募した後は、この画面でメッセージの編集や応募の取り消しができます。','完了']
 if(h==='entries'&&readDC('entries').length)return [4,'.changeEntry','応募を確認できたね！','ここから応募文を変更できます。取り消しはその下の削除ボタンから行えます。','完了']
 if(h.startsWith('detail')&&$('main a[href="#entries"]'))return [4,'main a[href="#entries"]','応募済みの仕事です','応募状況を見に行こう。']
 return [3,'nav a[href="#project"]','地域の仕事を探そう','プロジェクト一覧で、興味のある募集を見つけましょう。']
}
function skipTour(){
 const [step,,,,action]=mission()
 const h=tour.route
 if(action==='完了'){guideStop();return}
 if(tour.route==='demoReport'){location.hash='publish';return}
 if(action&&action!=='もう一度探す'&&h!=='addArt'&&!h.startsWith('revise')&&!h.startsWith('detail')){
 tour.part++;playTour();return
 }
 if(!creative&&step===1&&!complete()){location.hash='demoReport';return}
 const dest=(creative?['portfolio','project','entries','entries']:['result','publish','my','my'])[step-1]
 const form=$('main .dcForm')
 if((form?.dataset.dirty||$('#memo textarea')?.value.trim())&&!localeConfirm('このページで保存していない入力は残りません。次のガイドに進みますか？'))return
 if(location.hash==='#'+dest)guideStop()
 else location.hash=dest
}
document.addEventListener('input',e=>{if(e.target.closest('.dcForm'))e.target.closest('.dcForm').dataset.dirty='yes'})
function advanceTour(){
 if(tour.route==='demoReport'){skipTour();return}
 const [,sel,,,action]=mission()
 if(action==='完了'){
 clearTour()
 tour.active=false
 const dlg=document.createElement('dialog')
 dlg.className='tourLayer invitation'
 dlg.innerHTML='<div class="inviteArt">'+dogArt(creative?7:3)+'</div><em>★　MISSION COMPLETE　★</em><h2>ガイド完了！</h2><p>'+(creative?'応募状況は「応募管理」からいつでも確認できます。':'これから届く応募は「マイページ」で確認できます。')+'</p><button class="btn" onclick="guideStop()">自由に使ってみる →</button>'
 document.body.append(dlg);dlg.oncancel=guideStop;dlg.showModal();return
 }
 const target=$(sel)
 for(const input of target?.querySelectorAll('input,textarea,select')||[]){
 if(!input.reportValidity())return
 if((input.required||sel==='#memo')&&!input.value.trim()){input.focus();input.setCustomValidity(localize('内容を入力してください。'));input.reportValidity();input.setCustomValidity('');return}
 }
 if(action!=='もう一度探す')tour.part++
 playTour()
}
function playTour(){
 clearTour()
 if(tour.route==='writing')return
 const [step,selector,title,hint,next]=mission()

 const el=$(selector)
 if(matchMedia('(max-width: 960px)').matches)phoneMenu(!!el?.closest('nav'))
 const wrap=document.createElement('div')
 wrap.className='tourLayer coach'
 wrap.innerHTML=`<div class="beam" aria-hidden="true"></div><aside class="walk" aria-label="使い方ガイド"><button class="foldCoach" aria-expanded="true" onclick="foldCoach(this)">たたむ</button><button class="quit" aria-label="ガイドを終了" onclick="guideStop()">終了 ×</button>${dogArt((creative?[8,5,6,7]:[0,3,2,1])[step-1])}<div class="tourText"><div class="questStatus">MISSION　0${step} / 04　${[1,2,3,4].map(i=>'<i class="'+(i<=step?'filled':'')+'"></i>').join('')}</div><div aria-live="polite"><strong>${title}</strong><p>${hint}</p></div><div class="tourNav">${next==="完了"?"":'<button class="skipTour" onclick="skipTour()">この手順をスキップ</button>'}${tour.part?'<button onclick="tour.part--;playTour()">← 戻る</button>':''}${next?'<button class="goNext" onclick="advanceTour()">'+next+' →</button>':'<button onclick="locateTour()">操作する場所へ ↑</button>'}</div></div></aside>`
 document.body.append(wrap)
 document.body.classList.add('onTour')
 tour.selector=selector
 tour.target=el
 tour.observer=new ResizeObserver(()=>{if(tour.active)placeTour()})
 if(el)tour.observer.observe(el)
 tour.observer.observe($('.walk'))
 locateTour()
}
function foldCoach(button){
 const folded=button.closest('.walk').classList.toggle('folded')
 button.textContent=folded?'ひらく':'たたむ'
 button.setAttribute('aria-expanded',String(!folded))
}
function locateTour(){
 const el=tour.target
 if(!el||!$('.walk'))return
 if(el.matches('.formBody .grid')&&matchMedia('(max-width:600px)').matches)$('.tourText strong').textContent='問診 '+tour.route[1]+' / 5　'+questions[+tour.route[1]-1][2]
 const room=innerHeight-$('.walk').offsetHeight-50
 if(el.closest('nav')){phoneMenu(true)}
 if(el.closest('nav'))el.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'})
 const rect=el.getBoundingClientRect()
 if(rect.top<16||rect.bottom>room+22)window.scrollBy({top:rect.top-Math.max(20,(room-rect.height)/2),behavior:'instant'})
 placeTour()
}
function placeTour(){
 cancelAnimationFrame(tour.frame)
 const box=$('.beam'),wrap=$('.coach')
 if(!box)return
 let last=''
 function sync(){
 if(!tour.active||!box.isConnected)return
 const el=tour.target?.isConnected?tour.target:$(tour.selector)
 tour.target=el
 if(el){
 const r=el.getBoundingClientRect(),origin=wrap.getBoundingClientRect(),pad=6
 const key=[r.x,r.y,r.width,r.height,origin.x,origin.y,innerWidth,innerHeight].join(',')
 if(last!==key){
 last=key
 const left=Math.max(3,r.left-pad),right=Math.min(innerWidth-3,r.right+pad)
 box.hidden=!r.width||!r.height||r.bottom<0||r.top>innerHeight||right<=left
 Object.assign(box.style,{left:left-origin.left+'px',top:r.top-origin.top-pad+'px',width:right-left+'px',height:r.height+2*pad+'px'})
 }
 }else{box.hidden=true;last=''}
 tour.frame=requestAnimationFrame(sync)
 }
 sync()
}
window.addEventListener('resize',()=>{if(tour.active)locateTour()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tour.active)guideStop()})
document.addEventListener('click',e=>{
 if(!tour.active||!/^q[1-5]$/.test(tour.route)||!e.target.closest('.choice'))return
 const ok=valid(+tour.route[1]-1)
 if(!!ok!==tour.target?.matches('.btn'))playTour()
})
document.addEventListener('change',e=>{if(tour.active&&e.target.id==='extra'&&e.target.value.trim())playTour()})

function demoReport(){
 return '<section class="inner sampleReport"><em>DESIGN CLINIC　/　SAMPLE</em><h2>診断カルテの見本</h2><p>問診をスキップしたため、架空の回答例を表示しています。実際の診断結果には保存されません。</p><div class="card tourExample"><b>回答例　／　贈り物の魅力を伝えたい</b><h3>デザインの優先度</h3><p>パッケージ　8 pt</p><i></i><p>広告・PR　4 pt</p><i></i></div><p>この例では、広告を出す前に、箱の見た目や売り場での伝わり方を見直すことをおすすめします。</p>'+btn('publish','プロジェクトを掲載する')+'　'+btn('q1','問診に戻る','link')+'</section>'
}
