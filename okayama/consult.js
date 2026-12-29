// An in-memory offline consultation. No network calls or persistent copies of shared files.
let consult=null
const specialties=['店舗サイン・導線','包装・販売促進','ブランド設計','営業資料・図解','採用広報','ウェブ・SNS']
const labels=['所在地','業種','届けたい相手','困っていること','相談の目的','残したいもの','希望する成果物','予算・進め方','地域や制作上の条件','希望時期','追加の質問']
const escapeHTML=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
function openCare(scope){
 const origin=location.hash.slice(1), saved=records.find(x=>'saved'+x.id===origin)
 const model=/^model[0-8]$/.test(origin),sample=model||origin==='sample'
 const biz=saved?!!saved.business:sample?model:business
 const v=saved?saved.v:model?example(+origin[5]):sample?[0,0,0,0,0,2,2,0,0]:a
 const ans=(biz?intake(v):questions(v)).map((q,j)=>q[1][v[j]]||'未定')
 const skill=triage(biz,v).dept
 const visual=saved?saved.visualPick:sample?null:visualPick
 const focus=(biz?moves[v[2]][v[4]]:clues[v[3]][v[6]]?.[1]||plans[v[3]][2])+(styleTip(visual)?'　見た目の自己評価から：'+styleTip(visual):'')
 const metric=biz?objectives[v[2]][5]+'人数':shopMetric(v)
 const goal=biz?ans[2]:plans[v[3]][0]
 const request=biz?['販売用の比較案','法人向けの提案書','採用案内','ブランドの基本ルール','新サービスの紹介案','事業紹介のラフ案'][v[2]]+'（'+ans[5]+'）':['入口サインと案内図','おすすめの案内・価格表','識別マークの試作','配色と書体の見本','第一印象のチェック'][v[3]]
 const budget=ans[biz?8:4]
 const fields=[ans[0],ans[1],ans[biz?3:2],biz?ans[4]:[ans[3],ans[6]].filter(x=>x!=='未定').join(' ／ '),goal,ans[biz?7:8],request,budget,biz?areas[v[0]][1]:(v[0]===0?'景観基準と施設の表示ルールを確認。':'')+ans[5],'未定','まずは改善の優先順位と、費用の目安を相談したいです。']
 const scene=biz?ans[5]:ans[5]+' ／ '+ans[6]
 const localHint=biz?areas[v[0]][1]:(v[0]===0?'美観地区では、外観を変える前に既存の目印を生かし、掲出条件を確認しましょう。':'')+settings[v[5]][1]
 const precedent=!biz&&v[0]===0?[([0,5,3,7][v[5]]??2),9,4,8,6][v[3]]:null
 const context=[ans[0],ans[1],ans[2],ans[3],biz?ans[4]:'',ans[5],biz?'':ans[6]].join(' ')
 if(scope==='preview')return {biz,answers:v,trial:saved?.trial,cap:v[biz?8:4]===0?0:v[biz?8:4]===1?10000:Infinity,fields,focus}
 const sig=JSON.stringify([origin,biz,v,visual,saved?.trial])
 const image=sample?null:saved?saved.p:photo
 if(!consult||consult.sig!==sig||consult.image!==image||consult.completed){
 const same=consult?.sig===sig&&consult.image===image
 consult={visualPick:visual,record:saved?.id??(same?consult.record:undefined),biz,answers:v.slice(),sample,trial:saved?.trial,cap:v[biz?8:4]===0?0:v[biz?8:4]===1?10000:Infinity,origin,precedent,scene,goal,localHint,context,low:v[biz?8:4]<2,initialBudget:budget,sig,fields,skill,focus,metric,image,summary:[goal,focus,'再診で比べること：'+metric].join('\n'),sector:biz?v[1]:[4,4,7,9][v[1]],city:biz?['岡山','倉敷','児島','備前','津山','笠岡',''][v[0]]:['倉敷','倉敷','岡山',''][v[0]],limit:v[biz?8:4]<2?0:2,selected:null,withPhoto:false,withReport:false,mode:0}
 }
 if(scope==='prepare')return
 consult.skill=skill;consult.slotHint=null
 if(scope==='referral'){location.hash='referral';return}
 consult.scope=scope==='wide'?'wide':'local'
 if(scope==='region'||scope==='team')return clinicBegin(-1,scope==='team'?4:saved?.trial?3:0)
 location.hash=scope==='self'?'care-self':'care-list'
}
function fit(id){
 const d=designers[id],c=consult,reasons=[]
 let score=affinity(id,orderFor(id)[0])
 if(d[2].includes(c.skill)){score+=d[2][0]===c.skill?10:7;reasons.push(specialties[c.skill]+'が得意')}
 if(d[3].includes(c.sector)){score+=3;reasons.push('近い業種の制作経験')}
 if(c.city&&d[1]!=="岡山県"&&d[1].includes(c.city)){score+=2;reasons.push('同じ地域で活動')}

 if(c.limit===1&&d[4]<=3){score+=6;reasons.push('少額の制作案あり')}
 return {id,score,why:reasons.join(' ／ ')||specialties[d[2][0]]+'から別の視点で提案'}
}
const steps=['候補を比較','作品・プロフィール','相談シート','共有確認','受付控え']
const careNav=(route,label,cls='outline')=>link('care-'+route,label,cls)
function shared(){
 const c=consult
 return `<div class="card"><h3>相談シート</h3><p>参考作品　${worksOf(c.selected)[c.piece].work}<br>${deptName(c.skill)}　／　${c.mode===1?'対面希望':c.mode===2?'オンライン希望':'相談方法はおまかせ'}</p><dl>${labels.map((l,i)=>c.fields[i]?`<dt>${l}</dt><dd>${escapeHTML(c.fields[i])}</dd>`:'').join('')}</dl></div>
 ${c.withReport?`<div class="card"><h3>診断の要約</h3><p style="white-space:pre-wrap">${escapeHTML(c.summary)}</p></div>`:''}
 ${c.withPhoto&&c.image?`<div class="card"><h3>添付する画像</h3><img class="snap" src="${c.image.src}" alt="共有する画像"></div>`:''}`
}
function carePage(route){
 const c=consult
 if(!c)return '<h2>診断結果から相談を始めてください</h2><p>相談中の内容は画面を再読み込みすると消えます。</p>'+link('history','マイカルテ')+' '+link('start','問診する','outline')
 const back=link(c.origin,'← 診断結果へ','link')
 if(route==='self')return `<h1>まずは自分で試してみる</h1><div class="lead"><h3>今日の一歩</h3>${c.focus}</div><h2>一週間後に比べること</h2><p>${c.metric}を、変更前後の同じ条件で記録しましょう。費用をかける前に、迷いが減ったかを確認します。</p><p>結果を保存すると、マイカルテの「改善の記録」に変更前後の人数を残し、再診できます。</p><div class="action">${back}${c.origin==="report"?`<button class="btn" onclick="save()">保存して改善を記録</button><small id="status"></small>`:c.origin.startsWith("saved")?link("history","改善を記録する"):""}<button class="outline" onclick="print()">印刷する</button>${careNav('list','岡山の作品を見る')}</div>`
 const selected=/^person[0-8]$/.test(route)?Number(route.at(-1)):c.selected
 const n=route==='sheet'?2:route==='list'?0:/^(person|work)/.test(route)?1:route==='review'?3:4
 if(n>1&&selected==null)return designerList()
 if(n===4&&!c.completed)return designerList()
 const banner=`<div class="label">岡山院　／　デザイナー相談</div><div class="careSteps noprint">${steps.map((s,j)=>`<span class="${j===n?'here':''}">${j+1}　${s}</span>`).join('')}</div>
 <p class="notice">デモ体験版　｜　人物・作品例・金額は架空です。入力内容は送信されず、契約や料金も発生しません。</p>`
 if(/^work[0-8]-[0-2]$/.test(route))return banner+workDetail(+route[4],+route[6])
 if(n===2){
 const work=worksOf(selected)[c.piece]
 const select=(prop,title,opts)=>`<label>${title}<select onchange="consult.${prop}=+this.value;consult.completed=false">${opts.map((s,i)=>`<option value="${i}" ${c[prop]===i?'selected':''}>${s}</option>`).join('')}</select></label>`
 return banner+`<h1>${designers[selected][0]} さんへの相談</h1><div class="lead">参考作品　${work.work}　／　制作目安 ${designers[selected][4]}万円〜<p>${c.limit===0||c.low?"まずは費用の確認から。制作を依頼する必要はありません。":""}</p></div><p>回答から下書きを作りました。伝えたくない項目は消せます。シートは再読み込みで消えます。必要なら印刷してお持ちください。</p>
 <form class="brief" onsubmit="event.preventDefault();consult.completed=false;location.hash='care-review'">
 <div class="card"><h3>相談したいこと</h3>${select('skill','相談分野',specialties)}
 ${[3,4,6,7,10,0,1,2,5,8,9].map(i=>`${i===0?'<details><summary>地域・業種などの共有内容を確認・編集（6項目）</summary>':''}<label>${labels[i]}${[3,4,6].includes(i)?'（必須）':''}<textarea data-prefill maxlength="650" rows="${[3,4,8,10].includes(i)?3:2}" ${[3,4,6].includes(i)?'required':''} oninput="if(${i}===10)consult.customQuestion=true;consult.fields[${i}]=this.value;consult.completed=false;this.setCustomValidity(this.required&&!this.value.trim()?localize('内容を入力してください'):'')">${escapeHTML(c.fields[i])}</textarea></label>`).join('')}</details></div>
 <div class="card"><h3>相談方法</h3>${selected>=6?'オンラインのみ':select('mode','希望',['おまかせ','対面希望','オンライン希望'])}</div>
 <div class="card"><h3>添付するもの（任意）</h3><p>問診の全回答は共有しません。シートに加える資料だけを選んでください。</p>
 <label><input type="checkbox" ${c.withReport?'checked':''} onchange="consult.withReport=this.checked;consult.completed=false"> 診断の要約を添える</label><small style="white-space:pre-line">${escapeHTML(c.summary)}</small>
 ${c.image?`<label><input type="checkbox" ${c.withPhoto?'checked':''} onchange="consult.withPhoto=this.checked;consult.completed=false"> 診断に使用した画像を添える</label><img class="snap" src="${c.image.src}" alt="添付候補">`:'<p>画像なしで相談できます。</p>'}</div>
 <div class="action">${careNav('person'+selected,'← プロフィール')}<button class="btn">共有内容を確認 →</button></div></form>`
 }
 if(n===0)return banner+designerList()
 const d=designers[selected]
 if(n===1)return banner+artistProfile(selected)
 if(n===3)return banner+`<h1>共有内容を確認</h1><div class="lead">${clients[customer]}　／　相談先　<strong>${d[0]}</strong>　／　${d[1]}<p>添付　${c.withReport?'診断の要約':'要約なし'}　・　${c.withPhoto?'画像1枚':'画像なし'}</p>${selected>=6&&c.mode===1?'<strong>県外の候補はオンラインのみです。対面希望の場合は候補を選び直してください。</strong>':''}</div>
 ${shared()}<div class="action noprint">${careNav('sheet','シートを編集')}${careNav('person'+selected,'プロフィールへ')}<button class="outline" onclick="print()">印刷・PDF保存</button></div>
 <form onsubmit="event.preventDefault();submitProduction()"><label><input type="checkbox" required> 上記の内容で相談の流れを体験します（送信なし）</label><button class="btn">${selected<6?'岡山院で制作相談を申し込む':'全国版への引き継ぎ控えを保存'} →</button></form>`
 return banner+productionReceipt(c)
}
