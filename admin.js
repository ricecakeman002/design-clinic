function storedKeys(){return Object.keys(localStorage)}
function clinicKeys(){
 return storedKeys().filter(k=>/^(?:clinic-progress|dc-(?:lang|company|posts|folio|entries|report|still|role)|feedback|(?:fav|memo|proposal)\d+)$/.test(k))
}
function openAdmin(){
 const box=document.createElement('dialog')
 box.className='adminDesk'
 box.setAttribute('aria-labelledby','adminTitle')
 $('main').append(box)
 box.onclose=()=>box.remove()
 function draw(title,content){
  box.innerHTML='<em>DESIGN CLINIC　/　ADMIN</em><h2 id="adminTitle">'+title+'</h2>'+content+'<p role="alert"></p>'
 }
 draw('管理者ログイン',dogArt(2)+'<form><label>パスワード<input type="password" name="pin" autofocus required inputmode="numeric" autocomplete="off"></label><button class="btn">ログイン →</button> <button type="button" class="outline">戻る</button></form>')
 box.querySelector('.outline').onclick=()=>box.close()
 box.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  const pin=e.target.elements.pin
  if(pin.value!=='1234'){
   pin.value='';pin.focus()
   box.querySelector('[role=alert]').textContent='パスワードが違います。'
   return
  }
  desk()
 }
 function desk(){
  const totals=['posts','entries','folio'].map(k=>{try{const v=readDC(k);return k==='folio'?artist().works.length:v.length}catch{return '—'}})
  draw('管理画面','<button class="leaveAdmin">ログアウト</button><div class="adminStats">'+['掲載案件','応募','作品'].map((s,i)=>'<span>'+s+'<strong>'+totals[i]+'</strong></span>').join('')+'</div><h3>データの初期化</h3><p>このブラウザに保存した企業・デザイナーのプロフィール、画像、作品、掲載案件、応募・マッチング、問診・カルテ、お気に入り、下書き、表示設定を削除します。</p><p>サンプルの企業・案件・デザイナーと成功事例は残ります。</p><button class="btn resetAdmin">データをリセット…</button>')
  box.querySelector('.leaveAdmin').onclick=()=>box.close()
  box.querySelector('.resetAdmin').onclick=confirmReset
  box.querySelector('.leaveAdmin').focus()
 }
 function confirmReset(){
  draw('本当に初期化しますか？','<p>企業側とデザイナー側の保存データがすべて消えます。この操作は取り消せません。</p><button class="outline">キャンセル</button> <button class="btn eraseAdmin">削除して初期化する</button>')
  const cancel=box.querySelector('.outline')
  cancel.onclick=desk
  cancel.focus()
  box.querySelector('.eraseAdmin').onclick=()=>{
   try{
    for(const key of clinicKeys())if(!put(key,''))throw Error()
    if(clinicKeys().length)throw Error()
   }catch{
    box.querySelector('[role=alert]').textContent='初期化が完了しませんでした。ブラウザの保存設定をご確認ください。'
    return
   }
   answers=questions.map(()=>new Set())
   notes=questions.map(()=>'')
   seedChoice=undefined;priorQuiz=false;creative=false
   tour.asked.clear();
   document.body.classList.remove('stillCovers','creative')
   draw('初期化が完了しました',dogArt(3)+'<p>デモを最初から体験できます。</p><button class="btn">ログアウトして入口に戻る</button>')
   box.querySelector('button').onclick=()=>box.close()
   box.querySelector('button').focus()
  }
 }
 box.showModal()
}
