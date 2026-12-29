let creative=false
const $=sel=>document.querySelector(sel)
function dogArt(n,extra=''){
 const col=[0,1,1,2,0,1,0,2,0][n]??0
 return `<span aria-hidden="true" class="pup okMascot ${creative?'denimGuide':'peachGuide'} ${extra}" style="background-position:${col*50}% ${creative?100:0}%"></span>`
}
function phoneMenu(show){
 const toggle=$('.mobileToggle')
 if(!toggle)return
 const open=show??toggle.getAttribute('aria-expanded')!=='true'
 toggle.setAttribute('aria-expanded',String(open))
 toggle.textContent=open?'閉じる':'メニュー'
}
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
 const names=creative?['所属科','出診日','受診依頼']:['総合問診','カルテ','専門科と相談']
 modal.innerHTML=`<div class="inviteArt">${dogArt(creative?8:0)}</div><em>WELCOME　/　${creative?'DESIGNER':'BUSINESS'}</em><h2 id="tourTitle">一緒に使い方を<br>試してみませんか？</h2><p>${creative?'専門科を確認して、外来日を公開する':'お悩みを整理して、岡山のデザイナーに相談する'}ところまで、僕がご案内します。</p><div class="questNames">${names.map((n,i)=>'<span><strong>0'+(i+1)+'</strong>'+n+'</span>').join('')}</div><button class="btn" onclick="guideStart()">ガイドを始める　→</button><button class="decline" onclick="guideStop()">今は自分で見てみる</button><small>あとから「使い方ガイド」で始められます。</small>`
 document.body.append(modal)
 modal.oncancel=guideStop
 modal.showModal()
}
function guideStart(){
 tour.active=true
 tour.designer=creative
 tour.route=location.hash.slice(1)||'home';tour.part=0
 tour.asked.add(creative)
 playTour()
}
function showGuide(){
 const h=location.hash.slice(1)||'home'
 document.body.classList.toggle("workspace",h!=="home"&&h!=="studio")
 document.body.classList.toggle('creative',creative)
 const step=/^q[1-9]$/.test(h)
 clearTour()
 phoneMenu(false)
 for(const a of document.querySelectorAll('#mobileLinks nav a')){if(a.hash==='#'+h)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 const head=$('header')
 head.classList.toggle('step',step)
 $('.quizExit').hidden=!step
 $('#mobileLinks nav').hidden=step
 $('#mobileLinks>span').hidden=!step
 if(step)$('#mobileLinks>span').innerHTML='STEP 0'+h[1]+' / 09　<a href="#home">閉じる</a>'
 tour.route=h;tour.part=0
 if(tour.active)playTour()
 else if((h==='home'||h==='studio')&&!guideLevel(creative)&&!tour.asked.has(creative))askTour()
}
function mission(){
 const h=tour.route,p=tour.part
 if(h==='studio')return [1,'.deskWelcome','所属科を確認','担当できる科を確認し、外来日をつくりましょう。','日程を選ぶ']
 if(h==='regional-new')return [
 [2,'.plannerMonth','外来日を選択','色のついた日には予定があります。空いている日を選びましょう。','時間へ'],
 [2,'.planSide','開始時刻と繰り返し','日付と時間を確認します。初めてなら「今回のみ」がおすすめです。','担当科へ'],
 [2,'.deptChecks','担当科を選択','一つ以上選んでください。複数の科を選んでも定員は共通です。','料金へ'],
 [2,'.deptChecks + .grid','料金と定員','サービスと一社あたりの料金を設定します。最少催行数は詳細設定で変更できます。','公開の確認へ'],
 [2,'.planSubmit','公開する前に','公開ボタンでこの端末の出診表に追加します。保存せずに見本の出診表へ進むこともできます。','保存せず出診表へ']][Math.min(p,4)]
 if(h==='studio-requests')return [3,$('.caseEntry')?'.caseEntry > em':$('[onclick="installExamples()"]')?'[onclick="installExamples()"]':'.regional .flowTabs','受診依頼を確認',$('.caseEntry')?'内容を読み、受理するか資料を追加で依頼します。制作相談は受理後に見積もりを提示します。':$('[onclick="installExamples()"]')?'見本の依頼を追加すると、受理までの流れを試せます。':'新しい依頼はここに届きます。状態ごとに絞り込めます。','完了']
 if(h==='studio-hours')return [2,$('.dayPanel article')?'.dayPanel article h3':'.okSchedule .dayPanel','出診日を確認','「受診依頼」で企業の相談内容を見てみましょう。','依頼へ']
 if(h.startsWith('studio-'))return [3,'.regional .hubTitle','デザイナー室','出診表と依頼の状況を確認できます。','完了']
 if(h.startsWith('refer')||h.startsWith('department'))return [3,'.hubTitle','専門科と出診表','担当科と時間を選ぶと相談を申し込めます。','完了']
 if(h==='home')return [1,'.frontlinks .btn','まずは問診へ！','光っているボタンから、今のお悩みを教えてください。']
 if(h==='start')return [1,'.okpage .grid','どんなお悩みですか？','一番近い目的を選んでね。途中でも変更できます。']
 if(/^q[1-9]$/.test(h)){
 const i=+h[1]-1
 return a[i]!=null?[1,'#next','回答できました！　'+(i+1)+' / 9',i===8?'最後の回答です。次は写真の追加を選べます。':'次の質問に進みましょう。']:[1,'.formBody .grid','問診　'+(i+1)+' / 9','いちばん近いものを一つ選んでね。選び直しても大丈夫！']
 }
 if(h==='photo')return p?[1,'.action .btn','カルテを受け取ろう','写真がなくても大丈夫。このボタンから結果を見てね。']:[1,'.upload','写真を追加してみる？','色の割合や白黒の見え方を確認できます。追加は任意です。','診断へ']
 if($('.diagnosis'))return [
 [2,'.reportCover','カルテが完成！','まずは今日の課題と、最初に試すことを見てみよう。','グラフへ'],
 [2,'.chart','どこから見直す？','棒が長い項目ほど回答と関係が深いよ。項目を押すと確かめ方が読めます。','処方箋へ'],
 [2,'.rx','一度に変えるのは一つだけ','今の案を残しておくと、変更後の反応を比べられます。','次へ'],
 [2,'.referral','専門科をご案内します','推奨受診科と理由を確認し、出診表に進んでね。']][p]
 if(h==='regional-menu')return [3,'.clinicTabs','診療内容を選ぶ','専門科の出診時間と予算を比べましょう。']
 if(h==='regional-manage')return [3,'.deskHero','外来日と依頼の管理','実働時間を入力すると、完了案件の時給を確認できます。']
 if(h.startsWith('regional'))return h==='regional-mine'?[4,'.regional .hubTitle','体験できました！','予約控えから改善の記録も残せます。','完了']:[3,'.regional .hubTitle','地域デザイン外来','県内の枠と共同募集を選べます。予約はこの端末だけの体験です。']
 if(h==='care-list')return p===0?[3,'.care .reason','予算を確認しよう','制作費の目安を選んでね。まずは参考作品だけを見ることもできます。','作品へ']:
 $('.talent')?[3,'.talent .workCover','気になる作品を開こう','作品を押すと、今回の課題に応用できる点が読めます。']:$('.care .action .btn')?[3,'.care .action .btn','作品を見てみよう','ここから参考作品を開けます。']:[3,'.artFilter','条件を変えてみよう','検索条件を減らして候補を探してね。']
 if(/^care-(work|person)/.test(h))return p?[3,'.care .action .btn','この人に相談してみる？','相談相手を決めると、回答と作品から下書きができます。']:[3,'.care .reason','作品とお悩みの接点','自分の仕事に取り入れたいところを見つけてね。','相談へ']
 if(h==='care-sheet')return p?[4,'.brief .action','内容を確認しよう','添付は任意です。確認画面で共有する範囲をもう一度見られます。']:[4,'.brief textarea','相談シートができたよ！','必要なところだけ書き直してね。','確認へ']
 if(h==='care-review')return [4,'.care form','最後に確認しよう','宛先と共有内容を確認したらチェックを入れてね。実際の送信はありません。']
 if(h==='care-finish')return [4,'.care .lead','相談の流れを体験できました！','申込・納品で担当者からの返答を確認できます。','完了']
 if(h==='care-self'||h==='history')return [4,'.okpage h1','改善を記録しよう','保存したカルテから、変更前後の反応を比べられます。','完了']
 return [1,'.brand','岡山院へようこそ','ロゴからホームへ戻って、問診を試してみよう。']
}
function skipTour(){
 const [step,,,,action]=mission()
 if(creative&&tour.route==='regional-new'){location.hash='studio-hours';return}
 if(action){advanceTour();return}
 if(creative){location.hash='studio-requests';return}
 if(tour.route.startsWith('refer')||tour.route.startsWith('department')){guideStop();return}
 if(step===1){location.hash='sample';return}
 if(step===2){openCare('referral');return}
 if(tour.route.startsWith('regional')){guideStop();return}
 if(step===3){
 if(tour.route==='care-list'){if(!$('.talent')){guideStop();return}$('.talent .workCover button').click();return}
 const id=/^care-(?:person|work)(\d)/.exec(tour.route)?.[1]??0
 pickArtist(+id,tour.route.startsWith('care-work')?+tour.route[6]:orderFor(+id)[0]);return
 }
 guideStop()
}
function advanceTour(){

 const [,sel,,,action]=mission()
 if(action==='日程を選ぶ'){location.hash='regional-new';return}
 if(action==='保存せず出診表へ'){location.hash='studio-hours';return}
 if(action==='依頼へ'){location.hash='studio-requests';return}
 if(action==='完了'){
 guideMark(3)
 clearTour()
 tour.active=false
 const dlg=document.createElement('dialog')
 dlg.className='tourLayer invitation'
 dlg.innerHTML='<div class="inviteArt">'+dogArt(3)+'</div><em>★　MISSION COMPLETE　★</em><h2>ガイド完了！</h2><p>'+(creative?'依頼の状況は「受診依頼」から確認できます。':'改善の記録は「マイカルテ」から確認できます。')+'</p><button class="btn" onclick="guideStop()">自由に使ってみる →</button>'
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

 const [step,selector,title,hint,next]=mission()

 guideMark(Math.min(2,step-1))
 const el=$(selector)||main.querySelector("h1")
 revealGroup(el)
 if(matchMedia('(max-width: 960px)').matches)phoneMenu(!!el?.closest('nav'))
 const wrap=document.createElement('div')
 wrap.className='tourLayer coach'
 wrap.innerHTML=`<div class="beam" aria-hidden="true"></div><aside class="walk" aria-label="使い方ガイド"><button class="foldCoach" aria-expanded="true" onclick="foldCoach(this)">たたむ</button><button class="quit" aria-label="ガイドを終了" onclick="guideStop()">終了 ×</button>${dogArt((creative?[8,5,6,7]:[1,3,0,3])[step-1])}<div class="tourText"><div class="questStatus">MISSION　0${Math.min(step,3)} / 03　${[1,2,3].map(i=>'<i class="'+(i<=step?'filled':'')+'"></i>').join('')}</div><div aria-live="polite"><strong>${title}</strong><p>${hint}</p></div><div class="tourNav">${next==="完了"||creative&&(tour.route!=="regional-new"||tour.part===4)?"":'<button class="skipTour" onclick="skipTour()">'+(creative?'日程をスキップ':'この手順をスキップ')+'</button>'}${tour.part?'<button onclick="tour.part--;playTour()">← 戻る</button>':''}${next?'<button class="goNext" onclick="advanceTour()">'+next+' →</button>':'<button onclick="locateTour()">操作する場所へ ↑</button>'}</div></div></aside>`
 document.body.append(wrap)
 document.body.classList.add('onTour')
 tour.selector=selector
 tour.target=el
 tour.observer=new ResizeObserver(()=>{if(tour.active)placeTour()})
 if(el)tour.observer.observe(el)
 tour.observer.observe($('.walk'))
 locateTour()
 requestAnimationFrame(()=>{if(wrap.isConnected)locateTour()})
}
function foldCoach(button){
 const folded=button.closest('.walk').classList.toggle('folded')
 button.textContent=folded?'ひらく':'たたむ'
 button.setAttribute('aria-expanded',String(!folded))
}
function locateTour(){
 const el=tour.target
 if(!el||!$('.walk'))return
 if(el.matches('.formBody .grid')&&matchMedia('(max-width:600px)').matches)$('.tourText strong').textContent='問診 '+tour.route[1]+' / 9'
 const room=innerHeight-$('.walk').offsetHeight-50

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

document.addEventListener('click',e=>{if(tour.active&&e.target.closest('.choice'))playTour()})
