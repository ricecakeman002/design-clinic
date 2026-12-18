const esc=value=>escapeText(value)
function artist(){
 const v=readDC('folio',{})
 v.works??=v.work?[{work:v.work,desc:v.desc,url:v.url}]:[]
 return v
}
function face(v,n=''){
 if(!v)return '<span class="avatar">'+n+'</span>'
 return '<span class="avatar portrait preset'+(+v.preset||0)+'">'+(v.photo?'<img src="'+esc(v.photo)+'" alt="">':'')+'</span>'
}
function inputFor(v,key,label,type='text',required=false){
 return '<label>'+label+(type==='long'?'<textarea rows="5" maxlength="1800" name="'+key+'" '+(required?'required':'')+'>'+esc(v[key]||'')+'</textarea>':'<input maxlength="180" type="'+type+'" name="'+key+'" value="'+esc(v[key]||'')+'" '+(required?'required':'')+(type==='url'?' pattern="https://.+" placeholder="https://"':'')+'>')+'</label>'
}
function mediaInput(v,isFace=false){
 return `<label>${isFace?'自分の画像をアップロード':'作品画像をアップロード'}<input type="file" accept="image/jpeg,image/png,image/webp" onchange="preparePhoto(this)"></label><img class="uploadView" alt="プレビュー" ${v.photo?'src="'+esc(v.photo)+'"':'hidden'}><button type="button" class="link removePic" ${v.photo?'':'hidden'} onclick="clearPhoto(this.form)">画像を外す</button><p role="status" class="photoError"></p>`
}
function artistEditor(){
 const v=artist(),field=(...args)=>inputFor(v,...args)
 return pageBox('プロフィールを編集',`<form class="dcForm business artistForm" onsubmit="saveArtist(event)">
 ${card('<em>01　PROFILE</em><h3>あなたのアイコン</h3><div class="presets">'+['ベレー帽','ヘッドホン','ニット帽','キャップ'].map((x,i)=>'<label><input type="radio" name="preset" value="'+i+'" '+(!v.photo&&(+v.preset||0)===i?'checked':'')+' onclick="clearPhoto(this.form)">'+face({preset:i})+x+'</label>').join('')+'</div>'+mediaInput(v,true)+'<div class="pairs">'+field('name','デザイナー名（必須）','text',true)+field('area','活動拠点（必須）','text',true)+'</div>')}
 ${card('<em>02　ABOUT ME</em><h3>得意なことと、これまでの経験</h3><label>主な専門分野<select name="category">'+categories.map((x,i)=>'<option value="'+i+'" '+(+v.category===i?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'+field('focus','その他の得意分野')+field('tools','使用ソフト・ツール')+field('career','略歴・学歴・職歴','long')+field('pr','自己PR','long'))}
 ${card('<em>03　CONTACT</em><h3>連絡先</h3><p>マッチング後に企業の応募欄とプロフィール詳細に表示されます。公開プレビューには表示されません。</p>'+field('email','メールアドレス','email')+field('phone','電話番号','tel'))}
 ${localNotice}<button class="btn" type="submit">プロフィールを保存 →</button>　<a href="#work">キャンセル</a></form>`,8)
}
function pieceEditor(index){
 const v=artist().works[index]||{},field=(...args)=>inputFor(v,...args)
 return pageBox(index<0?'作品を追加':'作品を編集','<form class="dcForm business" onsubmit="saveArtist(event,'+index+')">'+card(mediaInput(v)+field('work','作品名（必須）','text',true)+'<div class="pairs">'+field('year','制作年')+field('genre','ジャンル')+field('role','担当範囲')+field('tools','使用ソフト')+'</div>'+field('desc','作品のコンセプト・制作過程（必須）','long',true)+field('url','作品ページへのリンク','url'))+localNotice+'<button class="btn" type="submit">作品を保存 →</button>　<a href="#portfolio">キャンセル</a></form>',5)
}
function saveArtist(e,index){
 e.preventDefault()
 if(e.target.dataset.reading)return
 const f=e.target,data=Object.fromEntries(new FormData(f)),v=artist()
 for(const k in data)if(!(data[k]=data[k].trim())&&f.elements[k].required)return localeAlert('空白以外の文字を入力してください。')
 data.photo=f.querySelector('.uploadView').getAttribute('src')||''
 if(index===undefined)Object.assign(v,data)
 else if(index<0)v.works.unshift(data)
 else v.works[index]=data
 delete v.work;delete v.desc;delete v.url
 commitDC('folio',v,index===undefined?'work':'portfolio')
}
function removePiece(i){
 if(!localeConfirm('この作品をポートフォリオから削除しますか？'))return
 const v=artist();v.works.splice(i,1);delete v.work;delete v.desc;delete v.url
 commitDC('folio',v,'portfolio')
}
function portfolio(){
 const v=artist()
 return pageBox('ポートフォリオ',(!v.name?card('プロフィールを登録すると、企業にも作品を公開できます。　'+btn('artist','プロフィールを登録','link')):'')+title('作品一覧　'+v.works.length+' 件','addArt','＋ 作品を追加')+gallery(true)+(v.name?btn('preview','公開ページを確認','outline'):''),5)
}
function artistHome(){
 const v=artist()
 return pageBox('マイページ',bioBox()+'<p>'+[v.email,v.phone].filter(Boolean).map(esc).join('　')+'</p>'+btn('artist','プロフィールを編集')+'　'+btn('portfolio','作品を管理','outline')+title('応募状況','entries','応募を管理')+entryList(false),8)
}
function reviseEntry(e,i){
 e.preventDefault()
 const rows=readDC('entries'),note=e.target.elements.note.value.trim()
 if(!note)return localeAlert('応募メッセージを入力してください。')
 if(!rows[i])return render()
 rows[i].note=note;rows[i].linked=!!artist().name;delete rows[i].folio
 commitDC('entries',rows,'entries')
}
function removeEntry(i){
 const rows=readDC('entries')
 if(!localeConfirm((rows[i].matched?'マッチングも解除されます。':'')+'応募を取り消し、企業と自分の一覧から削除しますか？'))return
 rows.splice(i,1);commitDC('entries',rows,'entries')
}
function applicant(x){
 const v=artist()
 if(!(x.linked||x.folio)||!v.name)return x.folio?showFolio(x.folio):''
 return '<div class="applicant">'+face(v)+'<div>'+btn('profile3',esc(v.name),'link')+'<p>'+esc(v.works[0]?.work||v.pr||'')+'</p>'+(x.matched?[v.email,v.phone].filter(Boolean).map(esc).join('　'):'')+'</div></div>'
}
function entryTools(x,j){
 return `<details class="changeEntry"><summary>応募内容を編集</summary><form class="dcForm" onsubmit="reviseEntry(event,${j})"><label>応募メッセージ<textarea name="note" required maxlength="2000" rows="5">${esc(x.note)}</textarea></label><button class="btn">変更を保存</button></form></details><button class="cancelEntry" onclick="removeEntry(${j})">応募を取り消して削除</button>`
}
const tiles=`北海道 14 1
青森 13 2
秋田 13 3
岩手 14 3
山形 13 4
宮城 14 4
福島 14 5
新潟 12 5
富山 11 5
石川 10 5
福井 9 5
群馬 12 6
栃木 13 6
茨城 14 6
長野 11 6
山梨 11 7
埼玉 12 7
東京 13 7
千葉 14 7
神奈川 12 8
静岡 11 8
岐阜 10 6
愛知 10 7
三重 9 8
滋賀 9 6
京都 8 6
奈良 9 7
大阪 8 7
和歌山 8 8
兵庫 7 6
鳥取 6 6
島根 5 6
岡山 6 7
広島 5 7
山口 4 7
香川 6 9
徳島 6 10
愛媛 5 9
高知 5 10
福岡 3 8
佐賀 2 8
長崎 1 8
大分 3 9
熊本 2 9
宮崎 3 10
鹿児島 2 10
沖縄 1 11
海外 12 10`.split('\n').map(row=>row.split(' '))
function fullName(s){return ['海外','北海道'].includes(s)?s:s+(s==='東京'?'都':['大阪','京都'].includes(s)?'府':'県')}
function pref(s){
 const t=s.trim().replace(/^日本[、\s・]*/,'')
 return tiles.map(([n])=>fullName(n)).find(n=>t.startsWith(n))||tiles.map(([n])=>n).filter(n=>t===n||t.startsWith(n+'市')).map(fullName)[0]||t
}
// Portrait tile positions keep the archipelago within a narrow phone screen.
const phoneRegions=[
 '・ ・ ・ ・ ・ ・ 北海道',
 '・ ・ ・ ・ ・ 青森 ・',
 '・ ・ ・ ・ ・ 秋田 岩手',
 '・ ・ ・ ・ ・ 山形 宮城',
 '・ ・ ・ ・ 新潟 福島 ・',
 '・ ・ 石川 富山 群馬 栃木 茨城',
 '・ ・ 福井 長野 山梨 埼玉 千葉',
 '・ ・ 滋賀 岐阜 静岡 神奈川 東京',
 '・ 兵庫 京都 三重 愛知 ・ ・',
 '鳥取 岡山 大阪 奈良 ・ ・ ・',
 '島根 広島 ・ 和歌山 ・ ・ ・',
 '山口 ・ 香川 徳島 ・ ・ ・',
 '福岡 大分 愛媛 高知 ・ ・ ・',
 '佐賀 熊本 宮崎 ・ ・ ・ ・',
 '長崎 鹿児島 ・ ・ ・ 海外 ・',
 '沖縄 ・ ・ ・ ・ ・ ・'
].flatMap(row=>row.split(' '))
function areaView(map=false){
 const counts=new Map()
 const jobs=allJobs()
 jobIds().forEach(i=>{if(liveJob(i)){const k=pref(jobs[i][2]);counts.set(k,(counts.get(k)||0)+1)}})
 const names=areas()
 function tile([n,x,y]){
 const k=fullName(n),num=counts.get(k)||0,pos=phoneRegions.indexOf(n)
 return '<a style="--mx:'+(pos%7+1)+';--my:'+(Math.floor(pos/7)+1)+';grid-column:'+x+';grid-row:'+y+'" '+(num?'href="#area'+names.indexOf(k)+'"':'aria-disabled="true"')+'>'+n+'<strong>'+num+'件</strong></a>'
 }
 const list=names.filter(n=>!map||!tiles.some(([s])=>fullName(s)===n))
 return pageBox('地域から探す','<div class="regionSwitch"><a href="#areas" aria-current="'+!map+'">一覧から</a><a href="#map" aria-current="'+map+'">地図から</a></div>'+(map?'<p>募集中の件数です。色の濃い地域を選んでください。</p><div class="mapScroll"><div class="jpTiles"><div class="mapKey"><em>PROJECT MAP</em><h3>地域の仕事を探そう。</h3>全国47都道府県 ＋ 海外</div>'+tiles.map(tile).join('')+'</div></div>':'')+grid(list.map(n=>'<a class="card" href="#area'+names.indexOf(n)+'"><em>募集中　'+(counts.get(n)||0)+'件</em><h3>'+esc(n)+' →</h3></a>'),2),6)
}

function designerRecord(id){
 if(id===3)return artist()
 const [name,,pr]=people[id]
 const works=[
 [[b[14],b[15],'パッケージ','箱の設計・イラスト','Illustrator / Photoshop','桃の輪郭を大きく配置し、ふたを開けても帯に同じ絵が残る構成にしました。'],
 [b[16],b[17],'パッケージ','ラベル・版下制作','Illustrator','瓶の曲面でも産地名が正面から読めるよう、原寸の紙を巻いて余白を調整しました。'],
 [b[18],b[19],'ブランディング','ロゴ・包装紙','Illustrator','紙袋の大きさが変わっても店名が見えるよう、ロゴを繰り返すパターンを試しました。']],
 [['パンの取り置きサイト','焼き上がり時刻から商品を探せるスマホ用予約画面。','UI/UX','利用者調査・画面設計','Figma','電話でよく聞かれる項目を整理し、商品と受け取り時間を同じ画面で選べるようにしました。'],
 ['農園のオンラインストア','季節の果物を贈り先から選べる購入画面。','Web','情報設計・試作','Figma / Illustrator','自宅用と贈答用で必要な入力項目を分け、注文前に配送先と包装を確認できるようにしました。']],
 [['直売所の季節だより','旬の野菜を紹介する手描きのカード。','イラスト','取材・作画','Procreate / Illustrator','農家に教わった食べ方を短い文章にまとめ、売り場で持ち帰れるはがきにしました。'],
 ['小豆島の散歩道','島の食と景色を描くイラストマップ。','グラフィック','地図・紙面構成','Illustrator / Photoshop','歩きながら場所を確かめられるよう、曲がり角にある建物を大きく描きました。']]
 ][id].map(([work,desc,genre,role,tools,process],j)=>({work,desc:desc+'\n'+process,genre,role,tools,year:String(2026-j),peach:!id&&!j}))
 return {name,area:['岡山県','東京都','京都府'][id],category:skills[id][0],focus:skills[id].slice(1).map(k=>categories[k]).join(' ／ '),pr:id?pr:b[4],career:['印刷会社で食品の包装を担当した後、岡山で独立。地域の生産者と商品開発に取り組む。','Web制作会社でECサイトの設計を経験。現在は小規模店舗の予約・購入画面を中心に制作。','大学でビジュアルデザインを専攻。地域のお店への取材をもとに冊子や地図を制作。'][id],tools:[b[11],'Figma / Illustrator','Illustrator / Photoshop / Procreate'][id],preset:[0,1,2][id],works}
}
function profileFacts(rows){
 return '<dl class="profileFacts">'+rows.map(([k,t])=>'<div><dt>'+k+'</dt><dd>'+(t?esc(t):'<span>未登録</span>')+'</dd></div>').join('')+'</dl>'
}
function bioBox(v=artist(),id=3,preview=false){
 const linked=!preview&&id===3&&!creative&&readDC('entries').some(x=>x.matched&&(x.linked||x.folio))
 const rows=[['活動拠点',v.area],['主な専門分野',categories[+v.category]],['その他の得意分野',v.focus],['使用ソフト・ツール',v.tools],['略歴・学歴・職歴',v.career]]
 if(linked)rows.push(['メールアドレス',v.email],['電話番号',v.phone])
 else if(!creative||preview)rows.push(['連絡先','マッチング成立後に表示されます。'])
 return card('<div class="person">'+face(v)+'<div><em>'+(id===3?'DESIGNER':'架空のプロフィール例　／　'+designerInfo(id).kind)+'</em><h3>'+esc(v.name||'プロフィール未登録')+'</h3><small>公開作品　'+v.works.length+'件</small></div></div><h3>自己PR</h3><p>'+esc(v.pr||'未登録')+'</p>'+profileFacts(rows))
}
function workImage(w){
 if(w.peach)return peachCover()
 return w.photo?'<img src="'+esc(w.photo)+'" alt="'+esc(w.work)+'">':''
}
function gallery(owner,id=3,v=designerRecord(id),preview=false){
 if(!v.works.length)return '<p>公開作品はまだありません。</p>'
 const path=owner?'piece':preview?'sample':id===3?'view':'show'+id+'-'
 return grid(v.works.map((w,i)=>card(`<a class="piece" href="#${path+i}">${workImage(w)||'<div class="workTitle">'+esc(w.genre||categories[+v.category]||'WORK')+'</div>'}<em>${esc(w.genre||categories[+v.category]||'WORK')}　${esc(w.year||'')}</em><h3>${esc(w.work)} ↗</h3><p class="workSummary">${esc(w.desc||'')}</p>${w.role?'<p>担当　'+esc(w.role)+'</p>':''}${w.tools?'<p>ツール　'+esc(w.tools)+'</p>':''}</a>${owner?btn('revise'+i,'編集','link')+'　<button onclick="removePiece('+i+')">削除</button>':''}`)),Math.min(3,v.works.length))
}
function pieceView(i,owner,id=3){
 const v=designerRecord(id),w=v.works[i],back=owner?'portfolio':location.hash.startsWith('#sample')?'preview':'profile'+id
 if(!w)return pageBox('作品が見つかりません',btn(back,'戻る'),6)
 return '<section class="inner pieceDetail"><a href="#'+back+'">← '+esc(v.name||'自分')+'の作品一覧</a><h2>'+esc(w.work)+'</h2>'+workImage(w)+card('<em>WORK　/　'+esc(v.name||'')+'</em>'+profileFacts([['制作年',w.year],['ジャンル',w.genre],['担当範囲',w.role],['使用ソフト',w.tools]])+'<h3>作品のコンセプト・制作過程</h3><p>'+esc(w.desc)+'</p>'+(/^https:\/\//.test(w.url)?'<a class="link" target="_blank" rel="noopener" href="'+esc(w.url)+'">作品サイトを開く ↗</a>':''))+(owner?btn('revise'+i,'作品を編集'):btn(back,'プロフィールに戻る','outline'))+'</section>'
}
function publicArtist(preview=false,id=3){
 const v=designerRecord(id)
 return `<section class="inner hub artistPage"><a href="#${preview?'portfolio':'designer'}">← ${preview?'ポートフォリオ':'デザイナー一覧'}</a>${bioBox(v,id,preview)}
 ${preview?btn('artist','プロフィールを編集','outline'):`<button class="outline" onclick="favorite(${id},this)">${get('fav'+id)?'保存を解除':'デザイナーを保存'}</button> <button class="btn" onclick="document.querySelector('#memo textarea').focus()">相談する</button>`}
 <h2>制作作品　<b>${v.works.length}件</b></h2>${gallery(false,id,v,preview)}
 ${preview?'':memo('memo'+id,complete()?answers.map((_,j)=>labels(j)).join('\n'):'','相談メッセージ')}</section>`
}
