function overview(axis,pair,flow,chosen,who,where,trial,v){
 const biz=chosen===null
 const ties=biz?[[5,0,1,5,1,3][v[2]],[0,2,1,0,1][v[5]],[0,1,3,5][v[7]]]:
 [[0,1,5,2,0][v[3]],[0,4,4,2][v[5]],[3,4,3,5][v[2]]]
 const ranks=axis.map(([name],i)=>({i,name,score:(pair[0]===i?5:pair[1]===i?4:0)+ties.filter(x=>x===i).length})).sort((a,b)=>b.score-a.score)
 return `<div class="card chart"><em>DESIGN MATCH</em><h3>回答から見る、デザインの優先度</h3>
 <p>${who}に向けて、まず「${axis[pair[0]][0]}」と「${axis[pair[1]][0]}」を確認しましょう。</p>
 ${ranks.map(({name,score,i})=>`<div class="meter"><strong><button onclick="jumpReport('.axis[data-lens=&quot;${i}&quot;]')">${name} ↗</button></strong><div><i style="width:${100*score/ranks[0].score}%"></i></div><span>${score} pt</span></div>`).join('')}
 <details><summary>点数の見方</summary>問診から選んだ優先項目に順に5点、4点を割り当て、${biz?'目標・媒体・残すもの':'悩み・環境・お客様'}に関連する項目に各1点を加えます。棒の長さは最高点を基準にした比較です。デザインの良し悪しや地域平均を表す点数ではありません。</details></div>
 <div class="card routeDiagram"><em>${biz?'READING ORDER':'CUSTOMER JOURNEY'}</em><h3>${biz?'見せる順番':'気になる場面'}　／　${where}</h3><ol>${flow.map((s,i)=>`<li class="${i===chosen?'flag':''}">${s}</li>`).join('')}</ol></div>
 ${trial?trialChart(trial):''}`
}
function formatReport(){
 const page=$('.diagnosis')
 const head=page.querySelector('.reportHead'),brief=page.querySelector('.introGrid>.lead'),chart=page.querySelector('.chart'),flow=page.querySelector('.routeDiagram')
 const proof=page.querySelector(':scope>details'),actions=page.querySelector(':scope>.action')
 const block=(label,html)=>`<div class="card"><em>${label}</em>${html}</div>`
 const name=head.querySelector('h1').innerHTML
 const cover=`<div class="card reportCover"><div class="peachReport">${dogArt(3)}</div><em>${head.querySelector('.label').textContent}</em><h2>デザインカルテ｜${name}</h2>${head.querySelector('button').outerHTML}</div>`
 const nodes=[...page.querySelectorAll(':scope>h2')]
 const parts=nodes.map((node,i)=>{
 let html='',el=node.nextElementSibling
 while(el&&el!==nodes[i+1]&&el!==actions){html+=el.outerHTML;el=el.nextElementSibling}
 return block(node.textContent.trim().replace('　','. '),html)
 })
 const info=`<div class="grid reportPair" style="--n:2">${block('お悩みの整理',brief.querySelector('h3').outerHTML+escapeHTML(brief.querySelector('h3').nextSibling.textContent)+proof.outerHTML)}${block('最初の一歩','<h3>'+brief.querySelector('b').textContent+'</h3>'+brief.querySelector('p').innerHTML+'<p>'+brief.querySelector('small').outerHTML+'</p>')}</div>`
 page.innerHTML=cover+info+chart.outerHTML+parts[0]+flow.outerHTML+parts.slice(1).join('')+(page.querySelector('.chartBox')?.outerHTML||'')+actions.outerHTML+page.querySelector('#status').outerHTML
}
function jumpReport(sel,i=0){
 const el=main.querySelectorAll(sel)[i]
 if(!el)return
 revealGroup(el)
 el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:'center'})
 el.animate?.([{backgroundColor:'#ffdf9f'},{}],{duration:1400})
}
function trialChart(t){
 return `<div class="chartBox"><strong>改善の記録　／　${escapeHTML(t.note)}</strong>${[t.before,t.after].map((v,i)=>`<div class="measure"><span>${i?'変更後':'変更前'}</span><div><i style="width:${100*v/t.total}%"></i></div><b>${v} / ${t.total}人</b></div>`).join('')}<small>${t.date}　同じ人数で比べた結果です。</small></div>`
}
function colorShare(p){
 if(!p.shares)return ''
 const other=Math.max(0,1-p.shares.reduce((a,b)=>a+b,0))
 return `<div class="colorShare">${[...p.shares,other].map((v,i)=>`<i style="width:${v*100}%;background:${p.colors[i]||'#e6e6e6'}"></i>`).join('')}</div><small>面積の割合　／　その他 ${(other*100).toFixed(1)}%</small>`
}
const sceneMap=[['来店前','建物探し','入口','店内'],['業種','品選び','価格','特徴'],['店名','外観','商品','検索'],['店頭とSNS','店内掲示','包装','投稿'],['業種','入口','主役','記憶']]


let printDetails=[]
window.addEventListener('beforeprint',()=>{printDetails=[...document.querySelectorAll('.diagnosis details:not([open])')];printDetails.forEach(d=>d.open=true)})
window.addEventListener('afterprint',()=>printDetails.forEach(d=>d.open=false))

function photoExam(p,dept){
 const advice=[
 ['入口へ目を導く目印','白黒でも、看板から入口まで同じ目印をたどれますか？','入口側にも看板と同じ形の印を置き、初めて来た人に入口を指してもらいましょう。'],
 ['棚で最初に読める商品名','写真を小さくしたとき、商品名と背景が一体に見えませんか？','文字の後ろだけ無地にした案と元の案を並べ、どちらが先に読めるか聞いてみましょう。'],
 ['色を外しても残る個性','色がなくても、自社らしい形や書体を見分けられますか？','ロゴの輪郭や余白をそろえた案を作り、別の媒体でも同じ会社だと分かるか試しましょう。'],
 ['最初に読む見出し','白黒で見ても、見出しと説明文の順番が分かりますか？','見出しの周りに一行分の余白をつくり、最初に読んだ言葉を聞いてみましょう。'],
 ['仕事内容と応募先','白黒でも、募集職種と応募方法をすぐに見つけられますか？','職種を太字にして応募先を一か所にまとめ、初めて見る人に探してもらいましょう。'],
 ['次の操作への目印','色がなくても、押せるボタンと説明文を区別できますか？','ボタンに輪郭と具体的な動詞を加え、最初にどこを押すか比べましょう。']
 ][dept]
 const colors=(p.colors||[]).filter(v=>/^#[0-9a-f]{6}$/i.test(v))
 const shares=colors.length&&p.shares?.length===colors.length?p.shares:null
 const pct=v=>v>0&&v<.0005?'0.1%未満':(100*v).toFixed(1)+'%'
 const other=shares?Math.max(0,1-shares.reduce((n,v)=>n+v,0)):0
 const src=eh(p.src)
 return `<div class="card photoExam" aria-label="写真の追加検査">
 <div class="examHead"><div><em>PHOTO CHECK　／　写真の追加検査</em><h3>色を外すと、何が残る？</h3></div><span>${deptName(dept)}</span></div>
 <div class="examBody"><div>
 <div class="examViewer" style="--split:50%">
 <div class="examImage"><img src="${src}" alt="診断に使った画像"><img src="${src}" class="mono" alt="同じ画像の白黒表示"><span aria-hidden="true">↔</span></div>
 <input class="examSlider noprint" type="range" min="0" max="100" value="50" aria-label="カラーで表示する範囲" aria-valuetext="カラー50%、白黒50%" oninput="examSplit(this,this.value)">
 </div>
 <div class="examModes noprint">${['カラー','左右で比較','白黒'].map((v,i)=>`<button type="button" aria-pressed="${i===1}" onclick="examSplit(this,${100-i*50})">${v}</button>`).join('')}</div>
 <small class="noprint">境界を動かして、色の有無で見え方を比べられます。</small></div>
 <div class="examPalette"><b>写真全体の色の割合</b>
 ${shares?`<div class="examBar" aria-hidden="true">${colors.map((v,i)=>`<i style="background:${v};width:${shares[i]*100}%"></i>`).join('')}</div>`:''}
 ${colors.map((v,i)=>`<div class="examSwatch"><i style="background:${v}"></i><code>${v.toUpperCase()}</code>${shares?`<strong>${pct(shares[i])}</strong>`:''}</div>`).join('')}
 ${shares&&other>.000001?`<div class="examSwatch"><i class="examOther"></i>その他<strong>${pct(other)}</strong></div>`:''}
 <small>${shares?'近い色を面積順に最大5色まで集計。':'保存された色見本です。面積データはありません。'}背景や照明の色も含みます。</small></div></div>
 <div class="examRead"><div><em>問診から選んだ確認点</em><h4>${advice[0]}</h4>${advice[1]}</div><div><em>見分けにくいときの試作</em><p>${advice[2]}</p></div></div>
 </div>`
}
function examSplit(el,value){
 const card=el.closest('.photoExam'),range=card.querySelector('.examSlider')
 range.value=value
 range.setAttribute('aria-valuetext',`カラー${value}%、白黒${100-value}%`)
 const viewer=card.querySelector('.examViewer')
 viewer.style.setProperty('--split',value+'%')
 viewer.classList.toggle('single',+value===0||+value===100)
 card.querySelectorAll('.examModes button').forEach((b,i)=>b.setAttribute('aria-pressed',i===(value==100?0:value==0?2:1)))
}
