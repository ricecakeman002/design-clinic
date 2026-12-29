const letterArtSource='referral-dogs.png'
// Outbound links never carry local records, file names, or form values.
function bilingual(ja,zh){
 return '<span translate="no" class="nj">'+ja+'</span><span translate="no" class="nc">'+zh+'</span>'
}
function nationalLink(hash,ja,zh,cls='link'){
 return '<a class="nationLink '+cls+'" target="_blank" rel="noopener noreferrer" href="https://ricecakeman002.github.io/design-clinic/#'+hash+'">'+bilingual(ja,zh)+' ↗</a>'
}
const nationalPeople=()=>nationalLink('designer','全国のデザイナーを探す','查找全国设计师')
const nationalEntry=()=>nationalLink('welcome','全国版へ','前往全国版')
function nationalBlock(title,description,actions,art=false){
 return '<aside class="bridge noprint'+(art?' withPost':'')+'">'+(art?'<img alt="" src="'+letterArtSource+'">':'')+'<div><small>OKAYAMA　→　JAPAN　 /　'+bilingual('全国連携','全国协作')+'</small><h3>'+title+'</h3><p>'+description+'</p><div class="bridgeBtns">'+actions+'</div></div></aside>'
}
const referralButton=(i=-1)=>'<button type="button" class="btn createLetter" onclick="referralLetter('+i+')">'+bilingual('紹介状を作成する','制作转诊单')+' →</button>'
function reportBridge(){
 return nationalBlock(bilingual('岡山での診断を、全国の専門家へ。','带着冈山的诊断结果，咨询全国设计师'),bilingual('相談内容と地域の条件を一枚にまとめます。共有する項目は自分で選べます。','把问题、改善建议和当地条件整理成一份转诊单。你可以选择要分享的内容。'),referralButton()+nationalPeople(),true)
}
function outsideChoice(){
 return '<details class="outside noprint"><summary>'+bilingual('岡山県外に拠点がある方','我的经营地点在冈山县外')+'</summary><p>'+bilingual('全国版は地域を問わず利用できます。岡山での出店や仕事のご相談なら、上の選択肢から岡山での活動地域を選んでください。','全国版面向各地企业。如果你计划在冈山开店或开展业务，请在上方选择项目所在地区，继续冈山问诊。')+'</p><div class="bridgeBtns">'+nationalLink('q1','全国版で問診を始める','前往全国版问诊','outline')+'<button type="button" class="link" onclick="this.closest(\'details\').open=false;document.querySelector(\'.choice\').focus()">'+bilingual('岡山での活動地域を選ぶ','选择在冈山开展业务的地区')+'</button></div></details>'
}
function noTime(db,dept,owner,book,month,next){
 const waiting=clinicSlots(db).filter(t=>!t.locked&&t.depts.includes(dept)&&(t.taken||monthly(db,t)>=(db.limits[t.id]||20))&&(owner<0||t.id===owner))
 const queue=waiting.find(t=>dateISO(jstDay(t.time)).startsWith(month))||(!next&&waiting[0])
 const when=next?act('最短の空きへ →',"moveSchedule(this,'"+dateISO(jstDay(next.time)).slice(0,7)+"')",'outline'):''
 const wait=queue&&book?'<button class="link" onclick="waitLocal('+dept+',\''+queue.key+'\')">'+bilingual('キャンセル待ちを確認','查看候补')+' · '+clinicDate(queue.time)+'</button>':''
 return '<div class="bridgeBtns">'+when+wait+(book?referralButton(dept):'')+nationalPeople()+'</div>'
}
function waitLocal(i,k){
 const t=clinicSlots(clinicRead()).find(s=>s.key===k&&!s.locked&&s.depts.includes(i))
 if(!t||!consult){render();return}
 if(t.price>consult.cap){chooseDept(i,t.id,t.type,k);return}
 consult.skill=i;clinicBudget=consult.cap
 requestSlot(k,true)
 if(clinicDraft)clinicDraft.back=location.hash.slice(1)
}
function nationalSections(h){
 const root=main.querySelector('.okpage')
 if(!root)return
 const add=html=>root.insertAdjacentHTML('beforeend',html)
 if(h==='studio')add(nationalBlock(bilingual('全国の仕事も探してみませんか？','看看全国有什么合适的项目'),bilingual('岡山での出診日を確保したうえで、空いた時間に合う募集を探せます。','先留好冈山的出诊日，再根据空闲时间挑选项目。'),nationalLink('project','全国のプロジェクトを探す','浏览全国项目','outline')))
 if(h==='studio-profile'||h==='regional-manage'){
  const items=clinicRead().items.filter(x=>x.id===clinicOwner&&x.state==='完了'&&x.consent&&!x.outside)
  add(nationalBlock(bilingual('岡山での仕事をポートフォリオに','把冈山项目整理成作品履历'),bilingual('匿名掲載に同意のある完了案件だけを下書きにできます。公開前に掲載範囲を確認し、全国版でご自身で登録してください。','只有企业同意匿名展示的已完成项目才能生成草稿。请再次核对公开范围，再自行添加到全国版作品集。'),(items.length?act('実績の下書きを作る','workLetter()','btn'):'')+nationalLink('portfolio','全国版の作品集を管理する','管理全国版作品集','outline')))
 }
 if(h==='care-list')add(nationalBlock(bilingual('もっと作品を比較する','想再看看其他风格？'),bilingual('条件を広げて全国版で探せます。岡山院の選択内容はこの画面に残ります。','可在全国版比较更多作品。冈山版会保留当前选择。'),nationalPeople()+referralButton()))
 const artist=/^care-(?:person|work)([0-8])/.exec(h)?.[1]
 if(artist!=null&&originals[artist]!=null)add('<div class="bridgeBtns noprint">'+nationalLink('profile'+originals[artist],'全国版でこの人のプロフィールを見る','查看这位设计师的全国版主页','outline')+'</div>')
 if(h==='care-finish'&&consult?.selected>=6)add(nationalBlock(bilingual('全国版で相談を続ける','前往全国版继续咨询'),bilingual('控えはこの端末だけに保存されています。紹介状を確認してから、ご自身でお渡しください。','凭证仅保存在本机。请先确认转诊单内容，再自行交给对方。'),referralButton()+nationalPeople()))
 if(h==='regional-menu'&&consult&&!root.querySelector('.clinicGrid article'))add(nationalBlock(bilingual('条件に合う枠がないときは','没有合适的时段？'),bilingual('岡山の別の日程を確認するか、紹介状を用意して全国版で探せます。','可以先看看冈山其他日期，或带着转诊单去全国版咨询。'),link('refer'+consult.skill,'専門科・出診表','outline')+referralButton(consult.skill)+nationalPeople()))
 const pool=/^regional-pool(\d+)$/.exec(h)
 if(pool&&pools[+pool[1]])add(poolBridge(+pool[1]))
 if(h==='studio-projects')for(const card of root.querySelectorAll('[data-pool-index]'))card.insertAdjacentHTML('beforeend',poolBridge(+card.dataset.poolIndex))
 if(h==='regional-mine')for(const x of clinicRead().items.filter(v=>v.remote&&byCompany(v))){
  const card=document.getElementById('request-'+x.key)
  if(!card)continue
  const btn=document.createElement('button')
  btn.className='outline'
  btn.innerHTML=bilingual('控えから紹介状を作る','用转交凭证制作转诊单')
  btn.onclick=()=>openLetter({kind:'referral',sample:x.sample,fields:[['相談内容','咨询内容',x.brief],['専門科','咨询科室',deptName(x.dept)]],pic:x.photo})
  card.append(btn)
 }
}
function poolBridge(i){
 return nationalBlock(bilingual('必要な専門分野だけ、全国から。','邀请全国专家参与部分工作'),bilingual('現地調査と進行は岡山の担当者が担います。追加で依頼する作業と予算は別途相談しましょう。','由冈山负责人统筹项目和现场调研。另行商定需要外部协作的工作和预算。'),'<button class="outline" onclick="poolLetter('+i+')">'+bilingual('協力者の募集文を作る','起草全国协作招募')+' →</button>')
}

// Same six objectives and three situations per objective as the enterprise intake.
const referralNotes=[
 [['価格と内容の対応が読み取りにくい可能性があります。','顾客可能不容易看出价格对应哪些内容。'],['商品の違いを比べる手がかりが不足している可能性があります。','目前可能缺少便于比较不同商品的线索。'],['注文前に受け取り条件や手順が分からず、迷う可能性があります。','顾客下单前可能看不清领取条件或购买步骤。']],
 [['対応できる加工や業務の境界が曖昧かもしれません。','客户可能难以判断哪些需求在承接范围内。'],['社内で共有すると、提案の根拠が伝わりにくい可能性があります。','提案在客户公司内部流转时，决策依据可能不够清楚。'],['見積もりに必要な資料と連絡先が見つけにくい可能性があります。','客户可能难以找到询价所需材料和联系渠道。']],
 [['職種名だけでは日々の作業を想像しにくいかもしれません。','仅凭职位名称可能很难想象日常工作。'],['応募に必要な準備や手順が見えにくい可能性があります。','应聘者可能不清楚要准备什么、怎么申请。'],['研修と独り立ち後の違いが伝わりにくいかもしれません。','求职者可能不清楚培训期间和独立上岗后的职责差异。']],
 [['他社と区別できる形や言葉が目立たない可能性があります。','区别于同行的造型或措辞可能不够突出。'],['媒体をまたいで共通する目印が少ないかもしれません。','不同媒介之间可能缺少共同的识别标记。'],['社名と具体的な強みが結びつきにくい可能性があります。','受众可能很难将公司名称和具体优势联系起来。']],
 [['対象者と利用場面のつながりが見えにくいかもしれません。','目标用户可能看不出产品适用于自己的哪些场景。'],['利用前後の変化が伝わりにくい可能性があります。','用户可能难以想象使用前后的变化。'],['試用に必要な時間や手続きが分かりにくい可能性があります。','试用所需时间或申请手续可能不够明确。']],
 [['最初に読むべき情報が絞れていない可能性があります。','读者可能不清楚应当先看哪些信息。'],['相談できる内容や窓口が見つけにくいかもしれません。','潜在客户可能不清楚能咨询什么、联系谁。'],['判断材料が不足しています。まず第一印象を確認します。','目前依据不足，建议先记录受众的第一印象。']]
]
function referralLetter(dept=-1){
 const h=location.hash.slice(1),direct=/^(report|sample|model\d|saved\d+)$/.test(h)
 const c=direct?openCare('preview'):consult
 if(!c)return
 const f=c.fields,origin=direct?h:c.origin
 const ex=origin==='sample',sample=ex||origin.startsWith('model')
 const pic=direct?(ex?cafePhoto:origin==='report'?photo:records.find(x=>'saved'+x.id===origin)?.p):c.image
 const i=dept>=0?dept:direct?referralInfo(c).dept:c.skill
 const v=c.answers
 const [diagnosis,diagnosisCN]=c.biz?referralNotes[v[2]][v[4]]:[clues[v[3]][v[6]]?.[0]||plans[v[3]][1]]
 const fields=[
 ['相談者','咨询方',ex?'倉敷の町家カフェ（仮想事例）':''],
 ['活動地域','项目地区',f[0]],['業種','行业',f[1]],['専門科','建议科室',deptName(i)],
 ['届けたい相手','目标受众',f[2]],['お悩み','主要困扰',f[3]],
 ['相談の目的','咨询目标',f[4]],['問診からの見立て','初步诊断',diagnosis,true,diagnosisCN],['最初の改善案','初步改善建议',c.focus],
 ['地域の条件','当地条件',f[8]],['残したい特徴','希望保留的特点',f[5]],
 ['希望する成果物','期望交付物',f[6]],['予算','预算',f[7]],['希望時期','期望时间',f[9],false]]
 if(ex)fields.splice(7,0,['写真からの観察','照片观察','案内板の店名から右の通路へ視線を誘導する必要があります。',true,'店名和右侧通道相隔较远，需要引导访客从招牌看向入口。'])
 if(h==='care-finish')fields.push(['相談したいこと','补充问题',f[10]])
 const metric=c.biz?objectives[v[2]][5]+'人数':shopMetric(v)
 fields.push(['確認する指標','验证指标',metric,true,toChinese(metric).replace(/([^的])人数$/,'$1的人数')])
 if(pic?.colors)fields.push(['写真の主な色','照片主要颜色',pic.colors.map((v,j)=>v.toUpperCase()+(pic.shares?' '+(pic.shares[j]*100).toFixed(1)+'%':'')).join(' · '),false])
 if(c.trial?.total)fields.push(['改善前 → 改善後','改善前 → 改善后',c.trial.before+' / '+c.trial.total+' → '+c.trial.after+' / '+c.trial.total])
 openLetter({kind:'referral',sample,fields,pic:ex?null:pic?.src,source:false})
}
function poolLetter(i){
 const [title,,id,,,,area,common,own,focus]=pools[i]
 openLetter({kind:'pool',fields:[['企画名','项目名称',title],['対象','合作对象',area],['岡山の担当者','冈山负责人',designers[id][0]],['地域チームの担当','本地团队负责',common],['各社への納品物','每家企业的交付物',own],['確認事項','确认事项',focus],['全国から募集する仕事','希望全国专家协助的工作','専門分野からのレビューと改善案の提案',true,'从专业角度评审现有方案，并提出改进建议'],['追加予算','额外预算','別途相談',true,'另行协商']]})
}
function workLetter(){
 const completed=clinicRead().items.filter(x=>x.id===clinicOwner&&x.state==='完了'&&x.consent&&!x.outside)
 if(!completed.length){render();return}
 const fields=[]
 completed.forEach((x,j)=>{
  const score=x.trial?.total?' · '+(x.metric||'')+' '+x.trial.before+'/'+x.trial.total+' → '+x.trial.after+'/'+x.trial.total:''
  fields.push(['実績 '+(j+1),'项目 '+(j+1),[x.industry,x.topic].filter(Boolean).join(' / ')+score,j===0])
 })
 openLetter({kind:'work',fields})
}
function openLetter({kind,fields,pic,sample,source}){
 guideStop()
 if(!/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(pic))pic=null
 const dialog=document.createElement('dialog')
 dialog.setAttribute('translate','no')
 dialog.className='letterDesk'
 dialog.setAttribute('aria-labelledby','letterTitle')
 const rr=kind==='referral',work=kind==='work',t=(ja,zh)=>chinese?zh:ja
 const name=()=>rr?t('デザイン紹介状','设计转诊单'):work?t('地域での制作実績','本地项目履历'):t('共同制作の募集文','联合制作招募')
 let preview=false,includePic=false
 const rows=fields.map(([ja,zh,value,enabled=true,cn])=>({ja,zh,value:value||'',cn,enabled}))
 const val=r=>r.edit??(chinese?r.cn??toChinese(r.value):r.value)
 const heading=()=>t('岡山院','冈山分院')+'  /  '+name()+(sample?t('（模擬診断）','（模拟诊断）'):'')
 const selected=()=>rows.filter(r=>r.enabled&&val(r).trim())
 const content=()=>[heading(),...selected().map(r=>t(r.ja,r.zh)+'　'+val(r).trim()),source?t('写真出典','照片来源')+'　'+db[3].url:''].filter(Boolean).join('\n')
 const paper=()=>`<article class="letterPaper" translate="no"><div class="paperCap"><b>DESIGN CLINIC　 /　 OKAYAMA</b><span>${new Date().toLocaleDateString(chinese?'zh-CN':'ja-JP')}</span></div>
 <h2>${heading()}</h2><dl>${selected().map(r=>'<div><dt>'+t(r.ja,r.zh)+'</dt><dd>'+eh(val(r).trim())+'</dd></div>').join('')}</dl>
 ${includePic?'<img class="letterPhoto" src="'+pic+'" alt="">':''}
 ${source?'<small>'+t('写真出典','照片来源')+'　'+db[3].url+'</small>':''}</article>`
 function draw(){
  const next=rr?nationalPeople()+nationalLink('publish','全国版で案件を掲載する','在全国版发布项目','btn'):work?nationalLink('portfolio','全国版の作品集を開く','打开全国版作品集','btn'):nationalLink('publish','全国版で協力者を募集する','前往全国版招募协作者','btn')
  dialog.innerHTML=`<div class="letterTop"><b>OKAYAMA　 /　 ${preview?'02':'01'} — 02</b><button type="button" class="langSwitch" id="letterLang">${t('中文','日本語')}</button><button type="button" class="quitLetter">${t('閉じる','关闭')} ×</button></div>
  <div class="letterBody"><div class="letterHead"><div><em>${preview?t('共有内容の確認','确认分享内容'):t('下書きの編集','编辑草稿')}</em><h2 id="letterTitle">${name()}</h2></div>${rr?'<img src="'+letterArtSource+'" alt="">':''}</div>
  <p>${preview?t('自動送信はありません。本文をコピーして全国版の入力欄に貼り付けるか、印刷画面でPDFに保存してください。','不会自动发送。可复制正文后粘贴到全国版，或在打印窗口选择另存为 PDF。')+(includePic?t('写真は印刷・PDFにのみ含まれます。','照片仅随打印或 PDF 导出。'):''):t('必要な項目だけにチェックを入れ、内容を編集してください。閉じると編集内容は破棄されます。','勾选要分享的项目，按需修改。关闭窗口后将丢弃这份草稿。')}</p>
  ${sample?'<div class="letterHint">'+t('研究用の仮の回答です。店舗や企業からの依頼ではありません。','以下是研究用的模拟回答，不代表店铺或企业的真实委托。')+'</div>':''}
  ${work?'<div class="letterHint">'+t('匿名で掲載できる情報だけを残してください。数値は改善前後の人数です。','请只保留可匿名公开的内容。数字表示改善前后达到目标的人数和测试总人数。')+'</div>':''}
  ${preview?paper():rows.map((r,i)=>`<div class="letterField"><label><input type="checkbox" data-include="${i}" ${r.enabled?'checked':''}>${t(r.ja,r.zh)}</label><textarea data-row="${i}" aria-label="${t(r.ja,r.zh)}" maxlength="1400" rows="${val(r).length>30?3:1}" ${r.enabled?'':'disabled'} placeholder="${t('任意・空欄は省略','选填，留空则不显示')}">${eh(val(r))}</textarea></div>`).join('')+(pic?`<label class="letterAttach"><input type="checkbox" id="withPicture" ${includePic?'checked':''}><img src="${pic}" alt="">${t('診断写真を印刷・PDFに添付','打印或保存 PDF 时附上诊断照片')}</label>`:'')}
  <p role="status" class="letterMsg"></p>
  <div class="bridgeBtns">${preview?`<button class="link" id="editLetter">← ${t('編集に戻る','返回编辑')}</button><button class="outline" id="copyLetter">${t('本文をコピー','复制正文')}</button><button class="outline" id="saveLetter">${t('テキスト保存','保存文本')}</button><button class="outline" id="printLetter">${t('印刷・PDF保存','打印或保存 PDF')}</button>`:`<button class="btn" id="checkLetter">${t('内容を確認','预览并确认')} →</button>`}</div>
  ${preview?`<div class="sendBlock"><strong>${t('全国版を新しいタブで開く','在新标签页打开全国版')}</strong><p>${t('インターネット接続が必要です。岡山院のデータや言語設定は引き継がれません。','需要联网。冈山版的数据和语言设置不会自动同步。')}</p><div class="bridgeBtns">${next}</div></div>`:''}</div>`
  dialog.scrollTop=0
  const q=s=>dialog.querySelector(s)
  q('.quitLetter').onclick=()=>dialog.close()
  q('#letterLang').onclick=()=>{switchLang();draw()}
  const msg=q('.letterMsg')
  if(!preview){
   dialog.querySelectorAll('[data-include]').forEach(b=>b.onchange=()=>{
    rows[b.dataset.include].enabled=b.checked
    dialog.querySelector('[data-row="'+b.dataset.include+'"]').disabled=!b.checked
   })
   dialog.querySelectorAll('[data-row]').forEach(b=>b.oninput=()=>rows[b.dataset.row].edit=b.value)
   if(pic)q('#withPicture').onchange=e=>includePic=e.target.checked
   q('#checkLetter').onclick=()=>{
    if(!selected().length){msg.textContent=t('一つ以上の項目を選んで入力してください。','请至少勾选并填写一项。');return}
    preview=true;draw()
   }
   return
  }
  q('#editLetter').onclick=()=>{preview=false;draw()}
  q('#saveLetter').onclick=()=>{
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob(['\ufeff',content()],{type:'text/plain;charset=utf-8'}))
   a.download='Okayama-'+name()+'.txt';a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  q('#copyLetter').onclick=async()=>{
   try{await navigator.clipboard.writeText(content());msg.textContent=t('本文をコピーしました。','正文已复制。')}
   catch{
    const field=document.createElement('textarea')
    field.readOnly=true;field.value=content();field.rows=5
    msg.textContent=t('選択した本文を手動でコピーしてください。','请手动复制已选中的正文。')
    msg.append(field);field.focus();field.select()
    if(document.execCommand('copy'))msg.textContent=t('本文をコピーしました。','正文已复制。')
   }
  }
  q('#printLetter').onclick=()=>{
   const sheet=document.createElement('div')
   sheet.id='printHandoff';sheet.innerHTML=paper()
   document.body.append(sheet)
   window.addEventListener('afterprint',()=>sheet.remove(),{once:true})
   window.print()
  }
 }
 document.body.append(dialog)
 const close=()=>dialog.close()
 window.addEventListener('hashchange',close)
 dialog.onclose=()=>{window.removeEventListener('hashchange',close);dialog.remove()}
 draw();dialog.showModal()
}


document.getElementById('nationalFooter').innerHTML=nationalEntry()
