//冈山版离线词表沿用全国版切换方式。保留文本节点，切换时不重绘页面。
let chinese=false
try{chinese=localStorage.getItem('okayama-lang')==='zh'}catch{}
const originalText=new WeakMap()
const languagePattern=new RegExp(Object.keys(okWords).filter(k=>k.length>1||/[の問枠円]/.test(k)).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'gu')
function translateWords(s){
 return s.replace(languagePattern,k=>okWords[k])
  .replace(/([（(])([月火水木金土])([)）])/g,(_,a,d,b)=>a+weekCN(d)+b)
  .replace(/」と「/g,'」和「').replace(/全(\d+)题/g,'共$1题')
  .replace(/(\d)社/g,'$1家').replace(/(\d)回/g,'$1次')
  .replace(/(\d)分(?!钟|、|。|，|配)/g,'$1分钟')
  .replace(/(\d)枠/g,'$1个时段').replace(/(\d)枚/g,'$1张')
  .replace(/(\d)点(?![，。])/g,'$1项')
}
// Reorder whole sentences where Japanese puts the verb after its arguments.
function toChinese(s){
 const t=translateWords
 let m
 if((m=s.match(/^「(.+?)」のように、(.+)方法は今回も使えますか？ まず費用の目安を教えてください。$/)))
  return '我很喜欢「'+t(m[1])+'」中的做法，尤其是「'+t(m[2])+'」。我们的项目也适合这样做吗？大致需要多少费用？'
 if((m=s.match(/^ご相談は「(.+?)」。「(.+?)」という場面に絞ります。(.*)$/)))
  return '针对「'+t(m[1])+'」这个问题，先观察「'+t(m[2])+'」的情况。'+t(m[3])
 if((m=s.match(/^(.+?)にとって、必要なのは(.+)です。「(.+)」という状況では、(.+)の説明と、次に取る行動が離れている可能性があります。$/)))
  return '对'+t(m[1])+'来说，最重要的是'+t(m[2])+'。出现「'+t(m[3])+'」的情况时，可能是因为「'+t(m[4])+'」的说明离下一步操作提示太远。'
 if((m=s.match(/^　(.+)人数を変更前後で比較。$/)))
  return '　对比修改前后有多少人'+t(m[1]).replace(/的$/,'')+'。'
 if((m=s.match(/^(.+)　(.+)人数を比べて効果を確かめます。実績値ではありません。$/)))
  return t(m[1])+' 对比修改前后有多少人'+t(m[2]).replace(/的$/,'')+'。这是建议的验证方法，尚无实测数据。'
 if((m=s.match(/^(.+)社受理・(\d+)社で成立$/)))
  return t(m[1])+'家已受理，满'+m[2]+'家开诊'
 if((m=s.match(/^(.+)さんに制作相談 →$/)))return '向'+t(m[1]).trim()+'咨询制作 →'
 if((m=s.match(/^(.+)さんへの相談$/)))return '咨询'+t(m[1]).trim()
 if((m=s.match(/^(.+)について、近いものを一つ。$/)))return '针对'+t(m[1])+'，选择最符合情况的一项。'
 if((m=s.match(/^目標は「(.+)」。(.+)に、(.+)が示されているか確認しましょう。$/)))
  return '目标是「'+t(m[1])+'」。请检查「'+t(m[2])+'」是否清楚展示了'+t(m[3])+'。'
 if((m=s.match(/^今日　(.+)を用意して、(.+)に伝わってほしいことを一文で書きます。$/)))
  return '今天　准备好「'+t(m[1])+'」，用一句话写下最想告诉'+t(m[2])+'的事。'
 if((m=s.match(/^今回の目標は「(.+)」。(.+)に向けて、(.+)の改善を相談したいです。特に(.+)を見せる案を希望します。(.*)$/)))
  return '本次目标是「'+t(m[1])+'」。我们想请教如何针对'+t(m[2])+'改进「'+t(m[3])+'」，尤其希望突出'+t(m[4])+'。'+t(m[5])
 if((m=s.match(/^(.+)を例に、(.+)が分かる図を一つ添えます。$/)))
  return '以「'+t(m[1])+'」为例，用一张图说明'+t(m[2])+'。'
 if((m=s.match(/^比べるのは、(.+)人数。変更前後で/)))
  return '分别统计修改前后有多少人'+t(m[1])+'。两次请不同的人看相同时间，记录他们的第一反应。'
 if((m=s.match(/^(.+)に向けて、まず「(.+)」と「(.+)」を確認しましょう。$/)))
  return '面向'+t(m[1])+'，建议先检查「'+t(m[2])+'」和「'+t(m[3])+'」。'
 if((m=s.match(/^(.+)人数を記録します。変更前後で/)))
  return '记录有多少人'+t(m[1]).replace(/的$/,'')+'。修改前后请用相同人数、相同条件测试。'
 return t(s)
}
const weekCN=d=>d.length===1?'日一二三四五六'['日月火水木金土'.indexOf(d)]||d:d
function noticeLocal(s){window.alert(localize(String(s)))}
const typedText=new Set()
document.addEventListener('input',e=>{
 if(e.target.matches('textarea,input[type=text]')){
  delete e.target.dataset.prefill
 }
},true)
document.addEventListener('change',e=>{
 if(e.target.matches('textarea,input[type=text]')&&e.target.value)typedText.add(e.target.value)
},true)
function localize(s){return chinese?toChinese(s):s}
function langButton(){return '<button type="button" class="langSwitch" translate="no" onclick="switchLang()">'+(chinese?'日本語':'中文')+'</button>'}
function switchLang(){
 chinese=!chinese
 try{localStorage.setItem('okayama-lang',chinese?'zh':'ja')}catch{}
 translateScreen()
 if(tour.active)requestAnimationFrame(placeTour)
}
function translateNode(n){
 if(!n.isConnected)return
 if(n.nodeType===3){
  if(!n.data.trim()||n.parentElement?.closest('textarea,script,style,[translate=no]'))return
  translateField(n,'text',n.data)
 }else if(n.nodeType===1){
  if(n.matches('script,style,[translate=no]'))return
  if(n.matches('textarea[data-prefill]')&&!typedText.has(n.value)){
   const value=localize(n.defaultValue)
   if(n.value!==value)n.value=value
  }
  for(const a of ['alt','title','placeholder','aria-label','aria-valuetext'])if(n.hasAttribute(a))translateField(n,a,n.getAttribute(a))
 }
}
function translateField(n,k,raw){
 const cache=originalText.get(n)||{},old=cache[k]
 const base=old?.shown===raw?old.base:raw
 let shown=typedText.has(base)?base:localize(base)
 if(chinese&&n.parentElement?.hasAttribute('data-weekday'))shown=weekCN(shown)
 if(shown!==raw){if(k==='text')n.data=shown;else n.setAttribute(k,shown)}
 cache[k]={base,shown};originalText.set(n,cache)
}
function translateTree(root){
 translateNode(root)
 if(root.nodeType!==1)return
 const w=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT)
 while(w.nextNode())translateNode(w.currentNode)
}
const localeWatch=new MutationObserver(changes=>{
 for(const c of changes){
  if(c.type==='childList')c.addedNodes.forEach(translateTree)
  else translateNode(c.target)
 }
})
function translateScreen(){
 localeWatch.disconnect()
 document.documentElement.lang=chinese?'zh-CN':'ja'
 document.title=localize('デザインクリニック 岡山院')
 document.querySelectorAll('.langSwitch').forEach(b=>{
  b.textContent=chinese?'日本語':'中文'
  b.setAttribute('aria-label',chinese?'切换为日语':'中国語に切り替える')
 })
 translateTree(document.body)
 if(chinese)localeWatch.observe(document.body,{subtree:true,childList:true,characterData:true,attributeFilter:['aria-label','aria-valuetext','placeholder','title','alt']})
}
document.querySelector('.mobileToggle').insertAdjacentHTML('beforebegin',langButton())
translateScreen()
