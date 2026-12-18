const {p,d,a,b,u}=copy
const people=[13,18,23].map(j=>d.slice(j,j+3))
const categories=['ブランディング','グラフィック','パッケージ','Web','UI/UX','広告・PR','イラスト']
const groups=[[2,0,5],[3,4],[2,1]],skills=[[2,0,1],[3,4],[1,5,6]]
const projects=[15,22,29].map(j=>[p[j],p[j+1],p[j-1]])
const btn=(url,t,cls='btn')=>`<a class="${cls}" href="#${url}">${t} →</a>`
const tags=arr=>arr.map(k=>'<b>'+categories[k]+'</b>').join(' ')
const title=(t,url,label)=>`<div class="row"><h2>${t}</h2>${btn(url,label,'link')}</div>`
function designerInfo(i){
 const v=i===3?artist():null
 const [name,special,bio]=v?[v.name,categories[+v.category]+' ／ '+v.area,v.pr||v.works[0]?.work||v.focus||v.area]:people[i]
 return {v,name:escapeText(name),initial:escapeText([...name][0]),special:escapeText(special),bio:escapeText(bio),kind:v?'デザイナー':i===2?'デザイン系学生':'プロデザイナー'}
}
function person(i){
 const {v,name,initial,special,bio,kind}=designerInfo(i)
 return card(`<div class="person">${face(v||{preset:i},initial)}<div><b>${kind}</b><h3>${name}</h3></div></div><em>${special}</em><p>${bio}</p><hr>${btn('profile'+i,'プロフィールを見る','link')}`)
}
const profiles=ids=>grid(ids.map(person),ids.length)
function project(i,showFirm=true){
 const [name,desc,place]=allJobs()[i].map(escapeText)
 const model=modelBriefs[i],x=model||postings()[i-3]
 const art=model?modelCover(i):'<div class="art art0">'+jobPhoto(x)+'</div>'
 return card(art+'<div class="jobIntro"><b>'+(liveJob(i)?'募集中':'募集終了')+'</b>　'+place+(model?'　<small>架空の募集例</small>':'')+'<h3>'+name+'</h3><em>'+escapeText(x.budget||'予算未記入')+'</em><p>'+desc+'</p>'+tags(jobTags(i))+'</div><hr>'+(showFirm?firmLink(i,true):'')+btn('detail'+i,'詳細を見る','link'))
}
function listing(pro){
 const w=pro?d:p
 return `<section class="listing"><em>${pro?'DESIGNER':'PROJECT'}</em><h2>${pro?w[0]:'プロジェクトを探す'}</h2><p>${w[1]}</p>
 <div class="card filters"><div class="row"><label>${w[2]}<input type="search" id="word" placeholder="${w[3]}" oninput="filterList(${pro})"></label>${pro?'':'<label>地域<select id="region" onchange="filterList(false)"><option value="">すべての地域</option>'+areas().map(x=>'<option value="'+escapeText(x)+'">'+escapeText(x)+'</option>').join('')+'</select></label>'}</div>
 <div class="chips">${['すべて',...categories].map((s,i)=>`<button data-k="${i-1}" aria-pressed="${!i}" onclick="filterList(${pro},this)">${s}</button>`).join('')}</div></div>
 <p id="count" role="status"></p><div id="matches"></div><img class="dog" src="search.png" alt=""></section>`
}
function filterList(pro,el){
 if(el)document.querySelectorAll('.chips button').forEach(x=>x.setAttribute('aria-pressed',x===el))
 const k=+$('.chips [aria-pressed=true]').dataset.k
 const term=$('#word').value.trim().toLowerCase(),area=$('#region')?.value||''
 const records=pro?people:allJobs()
 const ids=(pro?people.map((_,i)=>i):jobIds()).filter(i=>{
 if(!pro&&!liveJob(i))return false
 const cats=pro?skills[i]:jobTags(i),data=records[i]
 return (k<0||cats.includes(k))&&(!area||pref(data[2])===area)&&[...data,pro?'':(modelBriefs[i]||postings()[i-3])?.company,...cats.map(j=>categories[j]),pro&&!i?'岡山':''].some(value=>matchesLanguage(value,term))
 })
 if(!pro)ids.sort((a,b)=>displayOrder.indexOf(a)-displayOrder.indexOf(b))
 const folio=pro&&artist()
 const visible=folio.name&&(k<0||k===+folio.category)&&[folio.name,folio.area,folio.focus,folio.pr,folio.tools,folio.career,...folio.works.flatMap(w=>[w.work,w.desc,w.genre,w.year,w.role,w.tools]),categories[+folio.category]].some(value=>matchesLanguage(value,term))
 if(visible)ids.unshift(3)
 const count=ids.length
 $('#count').textContent=count?count+'件':'該当する結果がありません。条件を変えてみてください。'
 $('#matches').innerHTML=grid(ids.map(pro?person:renderProject),3)
}
function memo(key,text,label){
 return `<div class="card" id="memo"><h3>${label}</h3>このデモでは下書きを端末に保存できます。相手には送信されません。
 <textarea maxlength="2000" aria-label="${label}" rows="5">${escapeText(get(key)??text)}</textarea><button class="btn" onclick="saveNote('${key}',this)">下書きを保存</button></div>`
}
function saveNote(key,el){
 const text=$('#memo textarea').value.trim()
 el.textContent=put(key,text)?(text?'保存しました':'下書きを削除しました'):'保存できませんでした'
}
function profile(i){return publicArtist(false,i)}
function favorite(i,el){
 const key='fav'+i,value=get(key)?'':'1'
 el.textContent=put(key,value)?(value?'保存を解除':'デザイナーを保存'):'保存できませんでした'
}
function about(){
 return `<section class="inner"><em>ABOUT</em><h2>${u[0]}</h2><p>${u[1]}</p>${start}
 <h2>${u[3]}</h2>${grid([4,7].map(j=>card('<h3>'+u[j]+'</h3>'+u[j+1]+'<p>'+u[j+2]+'</p>')),2)}
 <h2>${u[10]}</h2>${grid([11,14,17,20].map(j=>card('<b>'+u[j]+'</b><h3>'+u[j+1]+'</h3>'+u[j+2])))}
 <h2 id="faq">${u[23]}</h2>${[24,26].map(j=>'<details class="card"><summary>'+u[j]+'</summary><p>'+u[j+1]+'</p></details>').join('')}
 <h3 id="contact">${u[28]}</h3>${memo('feedback','','ご意見メモ')}<h3 id="privacy">${u[30]}</h3>回答や保存したメモは、このブラウザ内にのみ保存されます。外部には送信されません。</section>`
}

const modelBriefs={
 1:{company:'倉敷こむぎ堂',person:'小麦 みのり',email:'bread@example.com',
 challenge:'焼き上がりの時間に取り置きの電話が集中し、接客中に対応できないことがあります。商品と受け取り時間をスマホから選べるようにしたいです。',
 deliver:'商品一覧・取り置き予約・予約完了の3画面。スマホ版のデザインと、操作を確認できるFigmaのプロトタイプをお願いします。実装は対象外です。',
 budget:'25〜35万円',due:'契約から約2か月',deadline:'依頼先が決まり次第終了',mode:'初回は倉敷市内の店舗で打ち合わせ。以降はオンライン（月2回）。'},
 2:{company:'島の果実工房',person:'瀬戸 みかん',email:'olive@example.com',
 challenge:'小豆島で育った素材の魅力が売り場で伝わりにくく、ほかの商品に埋もれてしまいます。柑橘の香りとオリーブの産地がひと目でわかるデザインを目指しています。',
 deliver:'ボトルラベル2種と、ギフトに同封するA5二つ折りリーフレット。印刷用PDFと編集用のIllustratorデータを希望します。',
 budget:'30〜45万円（印刷費を除く）',due:'契約から約10週間',deadline:'依頼先が決まり次第終了',mode:'オンラインで隔週1回。試作品は郵送します。'}
}
function detail(i){
 if(i===0)return peachCase()
 const sample=modelBriefs[i]
 const [name,desc,area]=allJobs()[i]
 const x=sample||postings()[i-3]
 const matched=readDC('entries').some(r=>r.i===i&&r.matched)
 const open=liveJob(i),visible=!creative||matched
 const row=(label,value)=>'<div><dt>'+escapeText(label)+'</dt><dd>'+(value?escapeText(value):'<span class="missing">未記入</span>')+'</dd></div>'
 const status=matched?'マッチング成立':open?'募集中':expired(x)?'募集終了':'掲載停止中'
 const action=creative?(open||matched?applyPanel(i):btn('project','ほかの仕事を見る')):sample?btn('publish','プロジェクトを掲載する'):btn('edit'+(i-3),'掲載内容を編集')
 return `<section class="inner brief">
 <a href="#${!creative&&!sample?'my':'project'}">← ${!creative&&!sample?'マイページ':'プロジェクト一覧'}</a>
 <div class="briefHead"><div><em>PROJECT　/　${status}</em>${sample?'　<b>架空の募集例</b>':''}<h2>${escapeText(name)}</h2>
 <p>${escapeText(area||'地域未記入')}</p><div aria-label="募集分野">${tags(jobTags(i))}</div></div>${x.photo?'':dogArt(creative?6:1)}</div>
 ${firmLink(i)}
 ${x.photo?'<figure class="briefPhoto">'+jobPhoto(x)+'</figure>':sample?'<figure class="briefPhoto">'+modelCover(i)+'</figure>':''}
 <dl class="facts briefFacts">
 <div class="card"><dt><em>01　PROJECT</em><h3>依頼内容</h3></dt><dd>
 <dl>${row('募集分野',jobTags(i).map(k=>categories[k]).join(' ／ '))}${row('背景・解決したい課題',[desc,x.challenge].filter(Boolean).join('\n\n'))}${row('依頼内容・納品物',x.deliver)}</dl></dd></div>
 <div class="card"><dt><em>02　CONDITIONS</em><h3>予算とスケジュール</h3></dt><dd>
 <dl>${row('予算（税込）',x.budget)}${row('希望納期',x.due)}${row('応募締切',x.deadline)}${row('打ち合わせ方法',x.mode)}</dl></dd></div>
 <div class="card"><dt><em>03　CONTACT</em><h3>企業と担当者</h3></dt><dd>
 <dl>${row('企業・屋号',x.company)}${row('所在地・活動地域',area)}${visible?row('担当者名',x.person)+row('連絡先メール',x.email)+row('電話番号',x.phone):row('担当者名・連絡先','マッチング成立後に、担当者名・メールアドレス・電話番号を確認できます。')}</dl></dd></div>
 </dl>
 ${!open?'<p>この募集の掲載は終了しました。</p>':''}${action}</section>`
}
