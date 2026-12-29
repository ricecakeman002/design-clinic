// Offline demo only. The PIN mirrors the national preview and is not access control.
function openAdmin(){
 const box=document.createElement('dialog')
 box.className='adminDesk okAdmin'
 box.setAttribute('aria-labelledby','adminTitle')
 document.body.append(box)
 let erased=false
 const keys=[key,clinicKey,'okayama.favorites','ok.guide.0','ok.guide.1','okayama-lang']
 const draw=(title,body)=>{
  box.innerHTML='<em>OKAYAMA　/　ADMIN</em><h2 id="adminTitle">'+title+'</h2>'+body+'<p role="alert"></p>'
  if(chinese)translateTree(box)
 }
 const error=msg=>box.querySelector('[role=alert]').textContent=localize(msg)
 const leave=()=>box.close()
 box.onclose=()=>{window.removeEventListener("hashchange",leave);box.remove();if(erased)location.reload()}
 window.addEventListener('hashchange',leave,{once:true})
 function desk(){
  let totals
  try{
   const db=JSON.parse(localStorage.getItem(clinicKey)||'{}')
   totals=[JSON.parse(localStorage.getItem(key)||'[]').length,db.items?.length||0,db.days?.filter(s=>!s.demo).length||0,Object.values(JSON.parse(localStorage.getItem('okayama.favorites')||'{}')).filter(Boolean).length]
  }catch{totals=['—','—','—','—']}
  draw('管理画面','<button class="leaveAdmin">ログアウト</button><div class="adminStats">'+['保存カルテ','相談・申込','追加した日程','お気に入り'].map((s,i)=>'<span>'+s+'<strong>'+totals[i]+'</strong></span>').join('')+'</div><h3>岡山院のデータを初期化</h3><p>このブラウザの岡山院だけが対象です。全国版や他の端末には影響しません。</p><button class="btn resetAdmin">保存データを削除</button>')
  box.querySelector('.leaveAdmin').onclick=()=>box.close()
  box.querySelector('.resetAdmin').onclick=confirmReset
  box.querySelector('.leaveAdmin').focus()
 }
 function confirmReset(){
  draw('保存データを削除しますか？','<p>企業とデザイナーのカルテ、写真、予約、相談、納品、日程、共同企画、お気に入り、ガイドの進捗、言語設定を削除します。入力中の内容も失われます。</p><p>この操作は取り消せません。見本の日程は次回の利用時に再作成されます。</p><div class="action"><button class="outline">キャンセル</button><button class="btn eraseAdmin">削除して初期化する</button></div>')
  const cancel=box.querySelector('.outline')
  cancel.onclick=desk;cancel.focus()
  box.querySelector('.eraseAdmin').onclick=()=>{
   try{
    for(const k of keys)localStorage.removeItem(k)
    if(keys.some(k=>localStorage.getItem(k)!==null))throw Error()
   }catch{return error('初期化が完了しませんでした。ブラウザの保存設定をご確認ください。')}
   erased=true
   draw('初期化が完了しました','<p>入口に戻ると日本語で再開します。</p><button class="btn">ログアウトして入口に戻る</button>')
   box.querySelector('button').onclick=()=>box.close()
   box.querySelector('button').focus()
  }
 }
 draw('管理者ログイン',dogArt(2)+'<form><label>パスワード<input type="password" name="pin" autofocus required inputmode="numeric" autocomplete="off"></label><button class="btn">ログイン →</button> <button type="button" class="outline">閉じる</button></form>')
 box.querySelector('.outline').onclick=()=>box.close()
 box.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  const pin=e.target.elements.pin
  if(pin.value!=='1234'){pin.value='';pin.focus();error('パスワードが違います。');return}
  desk()
 }
 box.showModal()
}
