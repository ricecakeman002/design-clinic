function get(k){try{return localStorage.getItem(k)}catch{return null}}
function put(k,v){try{if(v)localStorage.setItem(k,v);else localStorage.removeItem(k);return true}catch{return false}}
function escapeText(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
const other=i=>questions[i][3].split('|').length
const exclusive=[5,0,5,-1,-1]
let notes=[]
function snapshot(){return JSON.stringify({answers:answers.map(a=>[...a]),notes})}
function persist(){put('clinic-progress',snapshot())}
function restore(key){
 try{
 const data=JSON.parse(get(key)),rows=Array.isArray(data)?data:data.answers
 if(rows.length!==5||!rows.every((r,i)=>Array.isArray(r)&&r.every(j=>Number.isInteger(j)&&j>=0&&j<=other(i))))return false
 answers=rows.map(r=>new Set(r));notes=questions.map((_,i)=>String(data.notes?.[i]||''));return true
 }catch{return false}
}
function resetQuiz(i){answers=questions.map(()=>new Set());notes=questions.map(()=>'');if(i!==undefined)answers[0].add(i);persist()}
function valid(i){return answers[i].size&&(!answers[i].has(other(i))||notes[i].trim())}
function complete(){return questions.every((_,i)=>valid(i))}
function toggle(el,i,j){
 const a=answers[i]
 if(a.has(j))a.delete(j)
 else{if(j===exclusive[i])a.clear();else a.delete(exclusive[i]);a.add(j)}
 document.querySelectorAll('.choice').forEach((x,k)=>x.setAttribute('aria-pressed',a.has(k)))
 $('#extra').hidden=!a.has(other(i));if(j===other(i)&&a.has(j))$('#extra').focus()
 $('#warning').textContent='';persist();respond(i)
}
function nextStep(i){
 if(!valid(i)){$('#warning').textContent=answers[i].size?'その他の内容を入力してください。':'1つ以上選んでください。';return}
 location.hash=i===4?'writing':'q'+(i+2)
}
function labels(i){return [...answers[i]].map(j=>questions[i][3].split('|')[j]||'その他：'+notes[i]).join('、')}
function saveReport(){updateSave(!put('dc-report',snapshot()))}
function reopen(){if(restore('dc-report')){persist();location.hash='result'}else localeAlert('保存したカルテを読み込めませんでした。')}
function dashboard(pro){
 const ids=!pro&&artist().name?[0,1,2,3]:[0,1,2],saved=ids.filter(i=>get('fav'+i)),drafts=ids.filter(i=>get((pro?'proposal':'memo')+i))
 return `<section class="inner"><em>MY PAGE</em><h2>問診と保存した情報</h2><p>この端末の記録です。ログインや実際の送信はありません。</p>
 <div class="chips">${btn('my','相談者',pro?'outline':'btn')}${btn('work','デザイナー',pro?'btn':'outline')}</div>
 ${pro?card('<h3>地域のプロジェクト</h3>'+btn('project','募集中の案件を探す')):card('<h3>問診・診断カルテ</h3>'+(get('dc-report')?'<button class="outline" onclick="reopen()">保存したカルテを見る</button> ':'')+(answers.some(x=>x.size)?btn(complete()?'result':'q'+(answers.findIndex((_,i)=>!valid(i))+1),'現在の問診を開く','outline'):'')+' '+start)}
 ${pro?'':'<h3>保存したデザイナー</h3>'+(saved.length?profiles(saved):btn('designer','デザイナーを探す','link'))}
 <h3>${pro?'応募':'相談'}の下書き</h3>${drafts.map(i=>card(btn((pro?'detail':'profile')+i,pro?projects[i][0]:designerInfo(i).name,'link'))).join('')||'下書きはありません。'}</section>`
}
const footer=`<div><div class="row"><div>${brand}<p>「デザインの悩み、診察します。」<br>地域とクリエイターをつなぐデザイン相談プラットフォーム。</p></div>
 <div class="footlinks"><a href="#about">ABOUT</a><a href="#q1">CONSULTATION</a><a href="#project">PROJECT</a><a href="#designer">DESIGNER</a><a href="#contact">CONTACT</a><a href="#faq">FAQ</a><a href="#privacy">Privacy Policy</a></div></div><hr>© 2026 DESIGN CLINIC. Conceptual Design Project.</div>`
function render(){
 let hash=location.hash.slice(1)||'welcome',i=/^q[1-5]$/.test(hash)?Number(hash[1])-1:-1
 if(hash==='branches'||hash==='demoReport'||hash==='company'||/^edit[0-9]+$/.test(hash)||Object.hasOwn(businessLinks,hash)||i>=0||hash.startsWith('profile'))creative=false
 if(['branches-studio','studio','artist','addArt','preview','map','work','entries','areas','picks','portfolio'].includes(hash)||/^(piece|revise|sample|area)[0-9]+$/.test(hash))creative=true
 document.body.classList.toggle('workspace',!['home','welcome','studio'].includes(hash))
 document.body.classList.toggle('creative',creative)
 document.body.classList.toggle('choosing',hash==='welcome')
 if(hash==='profile3'&&!artist().name)hash='designer'
 clearInterval(reportTimer)
 const missing=answers.findIndex((_,j)=>!valid(j))
 if(missing>=0&&(hash==='result'||hash==='writing'||i>missing)){
 i=missing;hash='q'+(i+1);history.replaceState(null,'','#'+hash)
 }
 if(i>=0&&!priorQuiz){
 if(answers.some(x=>x.size)||notes.some(Boolean)){hash='resume';i=-1}
 else if(seedChoice!==undefined){resetQuiz(seedChoice);seedChoice=undefined}
 }
 if(i<0&&hash!=='resume')seedChoice=undefined
 priorQuiz=i>=0
 const head=$('header')
 head.className=i>=0?'step':''
 head.style.setProperty('--progress',(i+1)*20+'%')
 head.innerHTML=hash==='welcome'?'':roleBar(i)
 const pages={demoReport,project:()=>listing(false),designer:()=>listing(true),about,faq:about,contact:about,privacy:about,my:()=>dashboard(false),work:()=>dashboard(true),result:report}
 const areaIndex=/^area[0-9]+$/.test(hash)?Number(hash.slice(4)):-1
 const job=/^detail[0-9]+$/.test(hash)?Number(hash.slice(6)):-1
 const artRoute=/^(piece|revise|view|sample)([0-9]+)$/.exec(hash)
 const firmRoute=/^(firm|past)([0-9]+)$/.exec(hash)
 const modelArt=/^show([0-2])-(\d+)$/.exec(hash)
 const page=modelArt?pieceView(+modelArt[2],false,+modelArt[1]):firmRoute?(firmRoute[1]==='firm'?firmPage(+firmRoute[2]):pastPage(+firmRoute[2])):artRoute?(artRoute[1]==='revise'?pieceEditor(+artRoute[2]):pieceView(+artRoute[2],artRoute[1]==='piece')):/^edit[0-9]+$/.test(hash)?businessForm(Number(hash.slice(4))):Object.hasOwn(rolePages,hash)?rolePages[hash]():areaIndex>=0?listing(false):job>0&&allJobs()[job]?detail(job):i>=0?quiz(i):(/^profile[0-2]$/.test(hash)||hash==='profile3'&&artist().name)?profile(+hash.at(-1)):Object.hasOwn(pages,hash)?pages[hash]():home()
 $('main').innerHTML=page
 $('footer').innerHTML=i>=0||hash==='welcome'?'':roleFooter()
 if(areaIndex>=0 && areas()[areaIndex])$('#region').value=areas()[areaIndex]
 if($('#matches'))filterList(hash==='designer')
 if($('.saveBtn'))updateSave()
 if(hash==='writing')runReport()
 for(const file of document.querySelectorAll('.dcForm input[type=file]')){
 const holder=document.createElement('span')
 holder.className='uploadZone'
 holder.textContent='＋　画像を選ぶ　／　JPEG・PNG・WebP'
 file.before(holder);holder.append(file)
 }

 decorate(hash)
 initCovers()
 window.scrollTo(0,0)
 guide(hash)
 translateScreen()
 if(['faq','contact','privacy'].includes(hash))document.getElementById(hash).scrollIntoView()
}
// Keep public entry points shared by the regional clinic, including after reload.
if(location.hash&&!/^#(?:welcome|home|studio|branches(?:-studio)?|designer|q1|project|portfolio|profile\d+|publish)$/.test(location.hash)){
 history.replaceState(null,'',location.href.split('#')[0])
}
window.addEventListener('pageshow',e=>{if(e.persisted)render()})
if(!restore('clinic-progress'))resetQuiz()
chinese=get('dc-lang')==='zh'
window.onhashchange=render
render()
