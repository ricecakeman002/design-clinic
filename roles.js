const businessLinks={home:'ホーム',q1:'デザイン問診',result:'診断結果',designer:'デザイナーを探す',publish:'プロジェクトを掲載する',cases:'成功事例',my:'マイページ'}
const creativeLinks={studio:'ホーム',project:'プロジェクトを探す',areas:'地域から探す',picks:'おすすめ',entries:'応募管理',portfolio:'ポートフォリオ',work:'マイページ'}
let creative=false
const dogArt=(n)=>`<span aria-hidden="true" class="pup pup${n}"></span>`
function gateway(){
 return `<div class="gate">${languageButton()}<button class="adminEntry" onclick="openAdmin()">管理者ログイン</button><div class="gateLogo">${brand.replace('href="#home"','')}</div>${['企業の方へ','デザイナーの方へ'].map((label,j)=>`<a class="door" href="#${j?'studio':'home'}"><small>${j?'FOR DESIGNERS':'FOR BUSINESS'}</small><h2>${label}</h2><p>${j?'あなたのデザインで、地域を元気に。':'デザインのお悩み、ありませんか？'}</p>${dogArt(j?8:0)}<strong>${j?'プロジェクトを探す':'デザインの相談をする'}　→</strong></a>`).join('')}</div>`
}
function phoneMenu(show){
 const toggle=$('.mobileToggle')
 if(!toggle)return
 const open=show??toggle.getAttribute('aria-expanded')!=='true'
 toggle.setAttribute('aria-expanded',String(open))
 toggle.textContent=open?'閉じる':'メニュー'
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')phoneMenu(false)})
document.addEventListener('click',e=>{if(e.target.isConnected&&(!e.target.closest('.roleBar,.tourLayer')||e.target.closest('#mobileLinks a')))phoneMenu(false)})
function roleBar(i){
 const links=creative?creativeLinks:businessLinks
 return '<div class="roleBar">'+brand.replace('#home',creative?'#studio':'#home')+`${i>=0?'<a class="quizExit" href="#home">閉じる</a>':''}${languageButton()}<button class="mobileToggle" aria-expanded="false" aria-controls="mobileLinks" onclick="phoneMenu()">メニュー</button><div id="mobileLinks"><button class="guideAgain" onclick="phoneMenu(false);guideStart()">使い方ガイド</button><a class="switchRole" href="#welcome">⇄　${creative?'企業':'デザイナー'}の方へ</a>`+(i>=0?`<span>STEP 0${i+1} / 05　<a href="#home">閉じる</a></span>`:'<nav>'+Object.entries(links).map(([k,v])=>`<a href="#${k}">${v}</a>`).join('')+branchLink()+'</nav>')+'</div></div>'
}
const readDC=(k,def=[])=>JSON.parse(get('dc-'+k)||'null')||def
const localNotice='<p class="localNotice">体験版のため、登録・応募・マッチングはこのブラウザ内でのみ確認できます。</p>'
const pageBox=(heading,body,n)=>`<section class="inner hub"><div class="hubTitle"><h2>${heading}</h2>${dogArt(n)}</div>${body}</section>`
const postings=()=>readDC('posts')
const allJobs=()=>{
 const jobs={...projects}
 postings().forEach((x,j)=>jobs[j+3]=[x.name,x.desc,x.area])
 for(const id of briefIds){const x=modelBriefs[id];jobs[id]=[x.name,x.desc,x.area]}
 return jobs
}
const jobIds=()=>[1,2,...briefIds,...postings().map((_,j)=>j+3)]
const jobTags=i=>groups[i]||modelBriefs[i]?.fields||[+postings()[i-3].category]
function suggested(){
 const skill=artist().category
 const ids=jobIds().filter(liveJob).reverse().sort((x,y)=>Number(jobTags(y).includes(+skill))-Number(jobTags(x).includes(+skill)))
 return grid(ids.slice(0,3).map(renderProject),3)
}
function studioHome(){
 return `<div class="studioHero"><section><div><em>DESIGN CLINIC　/　DESIGNERS</em><h1>あなたのデザインで、<br>地域を元気に。</h1><p>岡山の白桃から、瀬戸内の島の特産品まで。<br>あなたの得意なことを、地域の力にしませんか？</p>${btn('project','プロジェクトを探す')}${btn('areas','地域から探す','link')}</div>${dogArt(4)}</section></div><section>${title('おすすめのプロジェクト','picks','おすすめを見る')}${suggested()}</section>${branchIntro('designer')}<div class="pink"><section>${grid([['areas','地域から探す',6],['portfolio','作品を登録する',5],['entries','応募状況を見る',7]].map(([k,v,n])=>`<a class="card shortcut" href="#${k}">${dogArt(n)}${v} →</a>`),3)}</section></div>`
}
function areas(){
 const jobs=allJobs()
 return [...new Set([...jobIds().filter(liveJob).map(i=>pref(jobs[i][2])),'海外'])]
}
function commitDC(key,value,to){
 if(!put('dc-'+key,JSON.stringify(value)))return localeAlert('保存できませんでした。ブラウザの空き容量と保存設定を確認してください。画像が大きい場合は、小さくして再度お試しください。')
 if(location.hash==='#'+to)render()
 else location.hash=to
}
function showFolio(v){
 return v?card(`<b>${categories[+v.category]}</b>　${escapeText(v.area)}<h3>${escapeText(v.name)} ／ ${escapeText(v.work)}</h3><p>${escapeText(v.desc)}</p>${/^https:\/\//.test(v.url)?'<a class="link" target="_blank" rel="noopener" href="'+escapeText(v.url)+'">作品を見る ↗</a>':''}`):''
}
function applyPanel(i){
 if(!creative)return btn('publish','プロジェクトを掲載する')
 if(readDC('entries').some(x=>x.i===i))return btn('entries','応募状況を見る')
 return memo('proposal'+i,'','応募メッセージ')+localNotice+'<button class="btn" onclick="applyDC('+i+')">この内容で応募する →</button>'
}
function applyDC(i){
 if(!liveJob(i))return render()
 const note=$('#memo textarea').value.trim()
 if(!note)return localeAlert('応募メッセージを入力してください。')
 const rows=readDC('entries')
 if(!rows.some(x=>x.i===i))rows.push({i,note,linked:!!artist().name,matched:false})
 commitDC('entries',rows,'entries')
}
function matchDC(j){
 const rows=readDC('entries')
 if(!liveJob(rows[j].i))return render()
 rows[j].matched=true
 commitDC('entries',rows,'my')
}
function entryList(company){
 const jobs=allJobs()
 return localNotice+(readDC('entries').map((x,j)=>card(`<b>${x.matched?'マッチング成立':liveJob(x.i)?'応募中':'募集終了'}</b><h3>${escapeText(jobs[x.i][0])}</h3><p>${escapeText(x.note)}</p>${company?applicant(x):entryTools(x,j)}${company&&!x.matched&&liveJob(x.i)?`<button class="btn" onclick="matchDC(${j})">この人に依頼する →</button>`:btn('detail'+x.i,'詳細を見る','link')}`)).join('')||'<p>まだ応募はありません。</p>')
}
const rolePages={ branches:branchDirectory,'branches-studio':branchDirectory,
 resume:quizGate,writing:waiting,company:()=>businessForm(-2),detail0:peachCase,
 welcome:gateway,studio:studioHome,areas:areaView,picks:()=>pageBox('おすすめのプロジェクト','<p>登録した得意分野に合う案件を優先し、新着順に紹介します。</p>'+suggested(),7),
 publish:()=>businessForm(),portfolio,artist:artistEditor,addArt:()=>pieceEditor(-1),preview:()=>publicArtist(true),map:()=>areaView(true),entries:()=>pageBox('応募管理',entryList(false)+btn('project','プロジェクトを探す'),7),
 work:artistHome,
 my:()=>companyPanel()+dashboard(false),
 cases:peachCase
}

function roleFooter(){return creative?footer.replaceAll("#home","#studio").replaceAll("#my","#work"):footer}
