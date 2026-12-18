let priorQuiz=false,seedChoice,reportTimer
function quizGate(){
 const n=questions.filter((_,i)=>valid(i)).length
 return `<section class="pauseScreen">${dogArt(0)}<em>DESIGN CLINIC　/　問診</em><h2>前回の回答が残っています。</h2><p>5問中 ${n} 問に回答済みです。続きから始めますか？</p><div class="dots5">${questions.map((q,i)=>'<span class="'+(valid(i)?'done':'')+'">'+(i+1)+'</span>').join('')}</div><button class="btn" onclick="enterQuiz(false)">${complete()?'回答を見直す':'続きから始める'} →</button> <button class="outline" onclick="enterQuiz(true)">最初からやり直す</button><p>やり直すと現在の回答は消えます。保存したカルテは残ります。</p>${complete()?btn('result','前回の診断結果を見る','link'):''}</section>`
}
function enterQuiz(reset){
 if(reset)resetQuiz(seedChoice)
 seedChoice=undefined
 const step=Math.max(0,questions.findIndex((_,i)=>!valid(i)))
 history.replaceState(null,'','#q'+(step+1))
 priorQuiz=true
 render()
}
function waiting(){
 return `<section class="pauseScreen writing"><div class="scribe">${dogArt(0)}${dogArt(2)}${dogArt(3)}</div><em>DESIGN CLINIC　/　REPORT</em><h2 aria-live="polite">回答を整理しています…</h2><div class="track"><span></span></div><a class="link" href="#result">すぐに結果を見る →</a></section>`
}
function runReport(){
 let step=0
 reportTimer=setInterval(()=>{
 if(location.hash!=='#writing'||!$('.writing'))return clearInterval(reportTimer)
 if(++step===3){clearInterval(reportTimer);location.replace('#result');return}
 $('.writing h2').textContent=step===1?'カルテを書いています…':'カルテができました！'
 $('.scribe').dataset.step=step
 },850)
}
function chart(){
 const sorted=scoreFields(),max=Math.max(1,sorted[0][1])
 return `<div class="card chart"><em>DESIGN MATCH</em><h3>回答から見る、デザインの優先度</h3><p>回答した5問で選んだ項目は合計 ${answers.reduce((n,x)=>n+x.size,0)} 件です。</p>${sorted.map(([field,value],i)=>`<div class="meter"><strong>${field[0]}</strong><div><i style="width:${value/max*100}%"></i></div><span>${value} pt</span></div>`).join('')}<details><summary>点数の見方</summary><p>各分野に関連する回答を集計しました。悩みは1項目5点、現状は1点、目標は3点、希望するサポートは4点。届けたい相手が合えば分野ごとに1点を加えます。自由記述は集計に含めません。棒の長さは最高点を基準にした比較で、成功率を示すものではありません。</p></details></div>`
}
const company=()=>readDC('company',{})
function liveJob(i){
 if(!i)return false
 if(modelBriefs[i])return true
 const x=postings()[i-3]
 return !!x&&!x.closed&&!expired(x)
}
const infoFields=[['company','企業・屋号','例：岡山果樹園'],['area','所在地・活動地域','岡山県岡山市 ／ 海外・中国'],['person','担当者名','お名前'],['email','連絡先メール','info@example.jp','email'],['phone','電話番号（任意）','086-000-0000','tel']]
function businessForm(id=-1){
 const personal=id===-2,editing=id>=0
 const v=editing?postings()[id]:company()
 if(!v)return companyPanel()
 const input=([key,label,hint,type='text'])=>`<label>${label}<input type="${type}" name="${key}" maxlength="120" placeholder="${hint}" value="${escapeText(v[key]||'')}" ${label.includes('任意')?'':'required'}></label>`
 const area=(key,label,hint)=>`<label>${label}<textarea name="${key}" rows="5" placeholder="${hint}" maxlength="1600" required>${escapeText(v[key]||'')}</textarea></label>`
 const contact=infoFields.map(input).join('')+'<label class="international"><input type="checkbox" name="overseas" '+(v.area?.startsWith('海外')?'checked':'')+'> 海外の地域として掲載</label>'
 return pageBox(personal?'個人・企業情報の編集':editing?'プロジェクトの編集':'プロジェクトを掲載する',`<form class="dcForm business" onsubmit="saveBusiness(event,${id})">
 ${personal?firmEditor(v):card('<em>01　PROJECT</em><h3>どんな仕事を依頼しますか？</h3>'+input(['name','プロジェクト名','例：白桃のギフト箱をリニューアルしたい'])+'<label>募集分野<select name="category">'+categories.map((x,i)=>'<option value="'+i+'" '+(+v.category===i?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'+area('desc','背景・解決したい課題','現在の悩みや、届けたい相手について教えてください。')+input(['deliver','依頼内容・納品物','例：箱のデザインと入稿用データ'])+'<label>メイン写真（任意）<input type="file" accept="image/jpeg,image/png,image/webp" onchange="preparePhoto(this)"></label><img class="uploadView" alt="掲載写真" '+(v.photo?'src="'+escapeText(v.photo)+'"':'hidden')+'><button type="button" class="link removePic" '+(v.photo?'':'hidden')+' onclick="clearPhoto(this.form)">写真を外す</button><p role="status" class="photoError"></p>')+
 card('<em>02　CONDITIONS</em><h3>予算とスケジュール</h3><div class="pairs">'+[['budget','予算（税込）','例：30〜50万円、応相談'],['due','希望納期','例：来年6月末、応相談'],['deadline','応募締切（任意）','','date'],['mode','打ち合わせ方法','例：オンライン、現地訪問あり']].map(input).join('')+'</div>')}
 ${card('<em>'+(personal?'PROFILE':'03　CONTACT')+'</em><h3>企業と担当者について</h3><p>企業名と地域は公開されます。担当者名と連絡先はマッチング後に相手に表示されます。</p><div class="pairs">'+contact+'</div>'+(personal?'<p>新しい募集に自動入力されます。掲載中の案件は個別に編集できます。</p>':''))}
 ${localNotice}<button class="btn" type="submit">${personal?'変更を保存':editing?'更新する':'掲載する'} →</button>　<a href="#my">キャンセル</a></form>`,personal?0:2)
}
function clearPhoto(form){
 form.querySelector('.photoError').textContent=''
 const pic=form.querySelector('.uploadView')
 pic.hidden=true;pic.removeAttribute('src');form.querySelector('.removePic').hidden=true;form.querySelector('[type=file]').value=''
}
async function preparePhoto(el){
 const f=el.form,file=el.files[0],submit=f.querySelector('button[type=submit],button:not([type]),input[type=submit]'),error=f.querySelector('.photoError')
 if(!file)return
 const controls=[submit,el,...f.querySelectorAll('.removePic,.presets input,.markPicker input')].filter(x=>x&&!x.disabled)
 controls.forEach(x=>x.disabled=true)
 f.dataset.reading='true'
 error.textContent='読み込み中…'
 try{
 if(file.size>15000000)throw Error()
 const img=await createImageBitmap(file),canvas=document.createElement('canvas'),ratio=Math.min(1,(f.classList.contains('artistForm')||f.querySelector('[name=industry]')?320:1100)/Math.max(img.width,img.height))
 canvas.width=Math.max(1,img.width*ratio);canvas.height=Math.max(1,img.height*ratio)
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);img.close()
 const chosen=f.querySelector('.markPicker input:checked,.presets input:checked');if(chosen)chosen.checked=false
 const pic=f.querySelector('.uploadView');pic.src=canvas.toDataURL('image/jpeg',.82);pic.hidden=f.querySelector('.removePic').hidden=false;error.textContent='画像を読み込みました。保存すると反映されます。'
 }catch{error.textContent='15MB以内のJPEG・PNG・WebP画像を選んでください。';el.value=''}
 finally{delete f.dataset.reading;controls.forEach(x=>x.disabled=false)}
}
function saveBusiness(e,id){
 e.preventDefault()
 const f=e.target,data=Object.fromEntries(new FormData(f))
 for(const k in data)if(!(data[k]=data[k].trim())&&f.elements[k].required)return localeAlert('空白以外の文字を入力してください。')
 if(data.overseas&&!data.area.startsWith('海外'))data.area='海外・'+data.area
 if(!data.overseas)data.area=data.area.replace(/^海外・/,'')
 delete data.overseas
 data.photo=f.querySelector('.uploadView').getAttribute('src')||''
 if(id===-2){data.mark=data.mark&&!data.photo?Number(data.mark):null;return commitDC('company',data,'my')}
 const rows=postings()
 if(id<0)rows.push(data)
 else rows[id]={...rows[id],...data}
 commitDC('posts',rows,'my')
}
function closeJob(j){
 const rows=postings()
 if(!rows[j].closed&&!localeConfirm('この募集を取り下げますか？ 応募履歴は残り、あとから再掲載できます。'))return
 rows[j].closed=!rows[j].closed
 commitDC('posts',rows,'my')
}
function companyPanel(){
 const c=company()
 return pageBox('マイページ',card((c.company?firmLink(0):'')+'<em>PROFILE</em><h3>'+escapeText(c.company||'個人・企業情報')+'</h3><p>'+[c.area,c.person,c.email,c.phone].filter(Boolean).map(escapeText).join('　')+'</p>'+btn('company','個人・企業情報を編集','outline'))+
 title('掲載プロジェクト','publish','新しく掲載する')+(postings().map((x,j)=>card(`<b>${x.closed?'掲載停止中':expired(x)?'募集終了':'募集中'}</b><h3>${btn('detail'+(j+3),escapeText(x.name),'link')}</h3><p>${escapeText(x.area)}　${escapeText(x.budget||'')}</p>${btn('edit'+j,'編集','outline')}　<button class="link" onclick="closeJob(${j})">${x.closed?'再掲載する':'掲載を取り消す'}</button>`)).join('')||'<p>まだ掲載したプロジェクトはありません。</p>')+'<h2>届いた応募</h2>'+entryList(true),3)
}
function jobPhoto(x){
 return x.photo?'<img class="jobPhoto" src="'+escapeText(x.photo)+'" alt="プロジェクト写真">':dogArt(1)
}
function peachCase(){
 return `<section class="caseStudy"><em>SUCCESS STORY　/　01　　岡山県</em><h2>箱を開ける前から、<br>清水白桃の魅力を届ける。</h2><b>制作完了</b>　パッケージデザイン　／　ブランディング<p>岡山県産の清水白桃を題材にした架空の導入事例です。デザインは本企画のために制作したイメージです。</p>
 ${peachCover()}
 <div class="story"><div><em>01　問診</em><h3>贈り物を選ぶ人に、何が見えている？</h3><p>農家の相談は「白桃の魅力が伝わらない」。問診で、届けたい相手は県外の人に贈り物を選ぶお客様だと分かりました。売り場でまず目に入るのは、桃よりも箱のふたです。</p></div>${dogArt(0)}</div>
 <div class="story">${dogArt(5)}<div><em>02　診断とマッチング</em><h3>「宣伝したい」から「箱を見直す」へ。</h3><p>カルテをもとに、産地と品種を一目で伝えることを依頼文にまとめました。募集に応募したデザイナーの作品と提案を比べ、食品のパッケージを得意とする人に依頼しました。</p></div></div>
 <em>03　完成したデザイン</em><h3>ふたと帯で、ひとつの贈り物に。</h3>
 ${grid(['大きな桃と縦書きの「清水白桃」。小さな売り場でも、何の贈り物かが伝わるようにしました。','箱を開けても桃の絵が残るよう、帯にも同じモチーフを使いました。淡い桃色の内箱に白い果実が映えます。'].map((s,j)=>card('<div class="crop crop'+j+'">'+peachCover()+'</div><h3>'+(j?'内箱と帯':'箱のふた')+'</h3>'+s)),2)}
 <div class="story"><div><h3>あなたの商品も、一緒に考えませんか？</h3>${creative?btn('project','募集中の案件を探す'):start}</div>${dogArt(1)}</div></section>`
}
