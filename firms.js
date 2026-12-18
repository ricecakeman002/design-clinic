// Model history stays separate from the live catalogue and application IDs.
const firms={
 1:['小麦','製パン・小売','倉敷で朝の食パンと季節の菓子パンを焼く小さな店です。近所の常連さんにも旅行中の方にも、焼きたての時間をわかりやすく届けたいと考えています。','焼き上がり時刻を伝える店頭ボード','スタッフがパンの名前と時刻を毎朝差し替えられるよう、マグネット式の売り場案内を依頼しました。','A2ボードと商品名カード12枚','8万円'],
 2:['橄','食品加工','小豆島のオリーブと柑橘でドレッシングを作っています。島の農家と協力し、収穫の季節や食べ方も一緒に届けています。','島の食卓を紹介するレシピカード','直売所で試食した方が、自宅でも同じ料理を作れるようにする企画です。','写真入りレシピカード4種','10万円'],
 10001:['藍','縫製・服飾','児島の縫製工房です。丈夫なステッチや補修のしやすさを大切に、デニムの生活雑貨を製作しています。','ミシン体験会の参加者募集','地域の親子に縫製の仕事を知ってもらうための体験会を企画しました。','告知ポスターと参加券','9万円'],
 10002:['木','家具製造','旭川で木の椅子とテーブルを製作しています。長く使い続けられるよう、座面の張り替えや修理も受け付けています。','椅子の修理受付ガイド','修理の流れと見積もりに必要な写真の撮り方を図解する依頼です。','二つ折りガイドとWeb用図版','15万円'],
 10003:['実','農業・加工品','弘前の果樹園から、旬のりんごとジュースを直送します。規格外の果実も無駄なく使える商品を開発しています。','収穫便に添える品種図鑑','食感や酸味の違いを家族で楽しめるようにしました。','品種イラスト6点と同梱カード','12万円'],
 10004:['港','地域教育','石巻の海辺で、子どもたちと地域の歴史や暮らしを学ぶ教室です。学校や住民とまち歩きを企画しています。','港の歴史を知る展示パネル','昔と今の港の風景を見比べる小学生向けの展示です。','写真パネル6枚','18万円'],
 10005:['巡','産業観光','墨田区の町工場と見学者をつなぐ事務局です。職人と直接話せる見学会を年間を通して企画しています。','工場見学の共通パスポート','複数の工房を巡りたくなるスタンプ帳を募集しました。','蛇腹の台紙とスタンプ8種','21万円'],
 10006:['漆','工芸・小売','金沢で日常使いの漆器を扱っています。作り手と相談しながら、修理や贈り物選びもお手伝いします。','季節の贈答用のし紙','用途に応じて選べる季節の柄を依頼しました。','のし紙4柄','7万円'],
 10007:['山','地域交通','松本の市街地と山あいの集落をバスで結んでいます。住民の通学や買い物、観光客の移動を支えています。','一日乗車券のデザイン','利用できる区間を券面で確認できるようにする依頼です。','乗車券と販売用ポスター','14万円'],
 10008:['精','金属加工','名古屋で機械部品を加工しています。地元の高校と連携して、工場見学や就業体験を受け入れています。','加工技術を紹介する展示会ブース','小さな部品の精度を来場者に伝える展示を企画しました。','展示パネルと配布資料','32万円'],
 10009:['風','宿泊','京都の路地にある町家を活用した宿です。近所のお店や銭湯を紹介し、暮らすような滞在を提案しています。','宿から歩ける朝ごはんマップ','早朝に営業している近隣の店を宿泊者向けに紹介します。','日英併記の折り地図','12万円'],
 10010:['夕','商店街運営','大阪の商店主が集まり、夜市やまち歩きを運営しています。個人店の魅力を近くの学生や家族に伝えています。','商店街の食べ歩きチケット','参加店で使える共通チケットを企画しました。','綴り券と参加店ステッカー','9万円'],
 10011:['糸','繊維・生活雑貨','今治のタオル工場で生まれる端材を使い、ポーチや小物を少量ずつ縫っています。','布の端材を使うワークショップ','手縫いで小物を作る体験会の案内を募集しました。','募集チラシと手順書','8万円'],
 10012:['茶','茶業・体験観光','八女で茶の栽培と製茶を行っています。摘み取り体験や試飲会を通して、お茶の楽しみ方を伝えています。','新茶の飲み比べセット','品種別にお湯の温度と抽出時間を紹介する企画です。','茶袋3種と説明カード','24万円'],
 10013:['海','自然教育','那覇を拠点に、海辺の生き物を観察する少人数の学習会を開いています。','海辺の観察会ロゴ','子どもが持ち物に貼って楽しめるシンボルを募集しました。','ロゴと参加記念シール','11万円'],
 10014:['器','展示企画','シンガポールで日本の器と暮らしを紹介する展示を企画し、作家と現地のギャラリーをつないでいます。','器とお茶の体験会の招待状','器の使い心地を試せる小さな会を日英二言語で案内しました。','招待状とSNS告知画像','13万円']
}
const firmKey=s=>(s||'').normalize('NFKC').replace(/\s/g,'').toLowerCase()
function expired(x){
 if(!x?.deadline||!/^\d{4}-\d{2}-\d{2}$/.test(x.deadline))return false
 const now=new Date()
 return x.deadline<[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
}
const brandByFirm={1:16,2:1,10001:18,10002:32,10003:44,10004:43,10005:38,10006:23,10007:24,10008:25,10009:33,10010:39,10011:12,10012:34,10013:30,10014:35}
function firmInfo(i){
 const sample=firms[i]
 if(sample){
 const x=modelBriefs[i]
 return {mark:brandByFirm[i],id:i,name:x.company,area:allJobs()[i][2],logo:sample[0],industry:sample[1],about:sample[2],color:x.bg||(+i===1?'#ffe4bc':'#dfecb4'),ink:x.ink||'#553421',ids:[i],sample}
 }
 const c=company(),rows=postings(),x=i?rows[i-3]:c
 if(!x)return null
 const key=firmKey(x.company),same=key&&key===firmKey(c.company)
 const ids=rows.map((r,j)=>j+3).filter(j=>key?firmKey(rows[j-3].company)===key:j===i)
 return {mark:same?c.mark:undefined,id:same?0:ids[0]||0,name:x.company||'企業名未記入',area:same?c.area:x.area,logo:[...(x.company||'企')][0],industry:same&&c.industry,about:same&&c.about,photo:same&&c.photo,ids}
}
const markNames=['パンと麦','柑橘','針と糸','木の椅子','りんご','灯台','工場','漆器','山道','歯車','町家','提灯','糸巻き','お茶','海亀','器','パン職人','シトラスフォト','デニム刺繍','ネオンチェア','ガラスの林檎','港のスタンプ','工業ロゴ','金の花紋','山のワッペン','クロームギア','筆文字・風','ネオン・夜','毛糸の結び目','茶印','クマノミ','花瓶の切り絵','家具店','町家の宿','茶店','陶器ギャラリー','パン屋さん','茶農家','職人','商店主','花屋さん','会社員','バリスタ','船長','りんご農家']
function firmLogo(v){
 if(!v.photo&&Number.isInteger(v.mark)&&markNames[v.mark]){
  if(v.mark>=36){
   // The artwork has different row heights. Crop inside each row with a 2px inset.
   const n=v.mark-36,row=Math.floor(n/3),size=[414,388,414][row]
   const left=n%3*418+(418-size)/2,top=[2,420,825][row]
   return '<span class="firmLogo firmMark dogMark" aria-hidden="true" style="background-size:'+125400/size+'%;background-position:'+100*left/(1254-size)+'% '+100*top/(1254-size)+'%"></span>'
  }
  if(v.mark>=32){
   const n=v.mark-32
   return '<span class="firmLogo firmMark storeMark" aria-hidden="true" style="background-position:'+(n%2?99:1)+'% '+(n>=2?99:1)+'%"></span>'
  }
  const x=(102*(v.mark%4)+1)/308*100,y=(102*Math.floor((v.mark%16)/4)+1)/308*100
  return '<span class="firmLogo firmMark'+(v.mark>=16?' boldBrand badge'+v.mark:'')+'" aria-hidden="true" style="background-position:'+x+'% '+y+'%"></span>'
 }
 return `<span class="firmLogo" style="background:${v.color||'#fee0d6'};color:${v.ink||'#983726'}">${v.photo?'<img src="'+esc(v.photo)+'" alt="">':esc(v.logo)}</span>`
}
function firmLink(i,compact=false){
 const v=firmInfo(i)
 return `<a class="firmLink ${compact?'compactFirm':''}" href="#firm${v.id}">${firmLogo(v)}<span><strong>${esc(v.name)}</strong>${compact?'':'<small>'+[v.industry,v.area].filter(Boolean).map(esc).join('　／　')+'</small>'}</span><span class="visit">${compact?'':'企業ページを見る '}↗</span></a>`
}
function firmPage(i){
 const v=firmInfo(i)
 if(!v)return pageBox('企業情報が見つかりません',btn('project','一覧に戻る'),6)
 const rows=postings(),publicIds=v.ids.filter(k=>!rows[k-3]?.closed)
 const open=publicIds.filter(liveJob),past=publicIds.filter(k=>!liveJob(k))
 const archive=v.sample?[card('<b>募集終了</b>　2025年10月31日 締切<h3>'+v.sample[3]+'</h3><p>'+v.sample[4]+'</p>'+btn('past'+i,'過去の募集内容を見る','link'))]:[]
 const history=[...past.map(k=>project(k,false)),...archive]
 return `<section class="firmPage hub"><a href="#${creative||v.sample?'project':'my'}">← ${creative||v.sample?'プロジェクト一覧':'マイページ'}</a>
 <div class="firmHero card">${firmLogo(v)}<div><em>COMPANY　/　${esc(v.industry||'企業紹介')}</em>${v.sample?'　<b>架空の企業例</b>':''}<h2>${esc(v.name)}</h2><strong>${esc(v.area||'')}</strong><p>${esc(v.about||'企業紹介はまだ登録されていません。')}</p>${!creative&&v.id===0?btn('company','企業情報を編集','link'):''}</div></div>
 <h3>募集中のプロジェクト　<b>${open.length}件</b></h3>${open.length?grid(open.map(k=>project(k,false)),3):'<p>現在、募集中の案件はありません。</p>'}
 <h3>募集終了・過去のプロジェクト　<b>${history.length}件</b></h3>${history.length?grid(history,3):'<p>募集を終了した案件はありません。</p>'}</section>`
}
function pastPage(i){
 const x=firms[i]
 if(!x)return firmPage(i)
 return `<section class="inner brief"><a href="#firm${i}">← 企業ページ</a><h2>${x[3]}</h2>${firmLink(i)}${card('<b>募集終了</b>　架空の募集例<h3>依頼内容</h3><p>'+x[4]+'</p><dl class="facts"><dt>納品物</dt><dd>'+x[5]+'</dd><dt>予算（税込）</dt><dd>'+x[6]+'</dd><dt>応募締切</dt><dd>2025年10月31日</dd></dl>')}${btn('firm'+i,'この企業の募集を見る')}</section>`
}
function firmEditor(v){
 const sets=[['お仕事わんこ',Array.from({length:9},(_,j)=>36+j)],['店舗写真（イメージ）',[32,33,34,35]],['マスコット',[16,30]],['個性派ロゴ',[17,18,19,20,21,22,23,24,25,26,27,28,29,31]],['シンプルロゴ',Array.from({length:16},(_,i)=>i)]]
 const picker=sets.map(([title,ids])=>'<fieldset class="markPicker"><legend>'+title+'</legend>'+ids.map(i=>{
 const n=markNames[i]
 return '<label title="'+n+'"><input type="radio" name="mark" aria-label="'+n+'" value="'+i+'" '+(!v.photo&&v.mark===i?'checked':'')+' onclick="clearPhoto(this.form)">'+firmLogo({mark:i})+'</label>'
 }).join('')+'</fieldset>').join('')+'<label class="initialMark"><input type="radio" name="mark" value="" '+(!v.photo&&!Number.isInteger(v.mark)?'checked':'')+' onclick="clearPhoto(this.form)"> 企業名の頭文字を使う</label>'
 return card('<em>COMPANY PAGE</em><h3>公開する企業情報</h3>'+picker+mediaInput(v).replace('作品画像','企業ロゴ・店舗写真')+inputFor(v,'industry','業種・事業分野')+inputFor(v,'about','企業紹介','long')+'<p>同じ企業名で掲載したプロジェクトをまとめて表示します。募集を取り下げた案件は公開されません。</p>')
}

function renderProject(i){return project(i)}
