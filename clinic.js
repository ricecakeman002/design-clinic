const marks={
 heart:'M24 41C19 36 3 27 4 15C5 3 19 4 24 14C30 3 44 4 44 16C44 26 30 37 24 41Z',
 star:'M24 2Q26 22 46 24Q26 26 24 46Q22 26 2 24Q22 22 24 2Z',
 box:'M5 14L24 5L43 14V35L24 44L5 35ZM5 14L24 23L43 14M24 23V44M14 10L33 19V27',
 pen:'M6 42L10 28L32 6Q35 3 38 6L43 11Q45 14 42 17L20 39ZM10 28L20 39M28 10L38 21M7 41L12 40',
 web:'M8 7H40Q44 7 44 11V36Q44 40 40 40H8Q4 40 4 36V11Q4 7 8 7ZM4 17H44M11 12H12M18 12H19M16 31Q24 38 32 31M17 25V26M31 25V26',
 sound:'M5 21L15 19L34 8V37L15 30L5 29ZM15 19V30L19 42H12L9 30M40 18L44 15M41 24H46M40 30L44 33',
 clip:'M16 9H9V43H39V9H32M16 6H21Q24 0 27 6H32V13H16ZM16 23H31M16 31H26',
 user:'M16 16A8 8 0 1 1 32 16A8 8 0 1 1 16 16M8 41Q9 28 24 28Q39 28 40 41Z'
}
function mark(key){return `<svg viewBox="0 0 48 48" class="mark ${key}" aria-hidden="true"><path d="${marks[key]}"/></svg>`}
function welcome(){
 const pending=answers.some(s=>s.size),next=answers.findIndex((_,i)=>!valid(i))
 return `<div class="hero"><section>
 <div class="welcome"><span class="eyebrow">${mark('heart')} 地域のお店とデザイナーをつなぐ相談室</span>
 <h1>デザインの悩み、<br><span>診察</span>します<span class="period">。</span></h1>
 <p>デザインの相談がはじめてでも大丈夫。<br>まずは、いまのお悩みを聞かせてください。</p>
 <div class="entry">${pending?btn('q1','前回の問診を開く'):start}
 ${pending?'<small>保存済みの回答を確認できます</small>':'<small>全5問 ・ 約3分<br>アカウント登録不要</small>'}</div></div>
 <div class="scene" aria-hidden="true"><div class="sun"></div>
 <div class="ring"></div><div class="shade"></div><img class="friend" src="hero.png" alt="">
 <span class="speech">ようこそ！</span>${mark('heart')}${mark('star')}${mark('star')}
 <svg class="loop" viewBox="0 0 120 70"><path d="M5 53 C40 76 90 2 53 10 C15 20 92 75 116 19"/></svg></div></section>
 <svg class="wave" viewBox="0 0 1440 85" preserveAspectRatio="none" aria-hidden="true"><path fill="#ffdfcd" d="M0 52Q200 100 490 52T955 32T1440 20V85H0Z"/><path fill="#fff" d="M0 62Q200 110 490 62T955 42T1440 30V85H0Z"/></svg></div>`
}
function progress(i){
 return '<div class="trail" aria-label="問診の進み具合">'+questions.map((q,j)=>`<span class="${i===j?'now':i>j?'done':''}">${i>j?'✓':j+1}</span>`).join('')+'</div>'
}
function respond(i){
 const el=$('.reaction')
 if(!el)return
 el.textContent=answers[i].size?answers[i].size+'件選択中 ・ '+['ほかにも気になることはありますか？','今の状況が見えてきましたね。','どんな人か、想像してみましょう。','あと少しです！','準備ができたらカルテを見てみましょう。'][i]:''
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('.guide img').animate([{transform:'none'},{transform:'translateY(-8px) rotate(-5deg)'},{transform:'none'}],{duration:360})
}
function decorate(hash){
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+hash)a.setAttribute('aria-current','page')})
 const dog=$('.friend')
 if(dog)dog.parentElement.onpointermove=e=>{
 if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const rect=dog.parentElement.getBoundingClientRect()
 dog.style.rotate=((e.clientX-rect.left)/rect.width-.5)*8+'deg'
 }
 if(dog)dog.parentElement.onpointerleave=()=>dog.style.rotate='0deg'
 const list=$('.listing')
 if(list)list.prepend(list.querySelector('.dog'))
 const gridEl=$('#flow .grid')
 if(gridEl)gridEl.querySelectorAll('.card').forEach((el,j)=>el.insertAdjacentHTML('afterbegin','<img alt="" src="'+[7,14,10,13][j]+'.png">'))
}
function peachCover(){
 return `<img class="peach-box" src="peach-box.png" alt="岡山県産 清水白桃のギフト箱と中の白桃四玉">`
}
function peachReference(compact=false){
 return `<figure class="gift${compact?' compact':''}"><img src="peach-box.png" alt="桃のイラストをあしらった清水白桃のギフト箱">${compact?'':'<figcaption><small>PACKAGE REFERENCE</small><strong>贈答用パッケージの参考</strong>和紙のような質感の箱に、大きな桃のイラストと縦書きの商品名。<br>箱を開ける前に、白桃の香りや季節感をどう伝えられるでしょうか。</figcaption>'}</figure>`
}
