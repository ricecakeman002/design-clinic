function branchText(ja,zh){
 return '<span translate="no" class="brJa">'+ja+'</span><span translate="no" class="brZh">'+zh+'</span>'
}
function branchRoute(){return creative?'branches-studio':'branches'}
function okayamaHome(){return 'okayama/#'+(creative?'studio':'home')}
function branchAction(){
 return creative?branchText('岡山院のデザイナー室へ','进入冈山院设计师工作室'):branchText('岡山院の企業向けホームへ','进入冈山院企业首页')
}
function branchLink(){
 return '<a class="branchLink" href="#'+branchRoute()+'">'+branchText('地方院を探す','地方分院')+'</a>'
}
function branchDirectory(){
 const t=branchText
 const regions=[
 ['東北','东北','青森 岩手 宮城 秋田 山形 福島','青森 岩手 宫城 秋田 山形 福岛'],
 ['関東','关东','茨城 栃木 群馬 埼玉 千葉 東京 神奈川','茨城 栃木 群马 埼玉 千叶 东京 神奈川'],
 ['中部','中部','新潟 富山 石川 福井 山梨 長野 岐阜 静岡 愛知','新潟 富山 石川 福井 山梨 长野 岐阜 静冈 爱知'],
 ['近畿','近畿','三重 滋賀 大阪 兵庫 奈良 和歌山','三重 滋贺 大阪 兵库 奈良 和歌山'],
 ['中国','中国地方','鳥取 島根 広島 山口','鸟取 岛根 广岛 山口'],
 ['四国','四国','徳島 香川 愛媛 高知','德岛 香川 爱媛 高知'],
 ['九州','九州','福岡 佐賀 長崎 熊本 大分 宮崎 鹿児島','福冈 佐贺 长崎 熊本 大分 宫崎 鹿儿岛']]
 return `<section class="branchPage inner">
 <a href="#${creative?'studio':'home'}">←　${t('全国版ホームに戻る','返回全国版首页')}</a>
 <h2>${t('地方院を探す','寻找地方分院')}</h2>
 <p>${creative?t('全国版では各地の募集に応募できます。地方院では専門科に所属し、地元企業の相談を受ける日時を自分で決められます。','全国版可以浏览并申请各地项目。地方分院可以加入专科，自己安排接待本地企业的时间。'):t('全国版では各地のデザイナーを募集できます。地方院では問診結果に合う専門科から、地元企業向けの相談枠を探せます。','全国版可以面向各地招募设计师。地方分院会根据问诊结果推荐专科，方便你查找为本地企业预留的咨询时段。')}</p>
 <a class="brOpen" href="${okayamaHome()}"><div>
 <b>●　${t('開院中','已开放')}</b>
 <h3>${t('岡山院','冈山院')} <small>OKAYAMA</small></h3>
 <p>${creative?t('得意な専門科で外来日を設定。相談前に問診メモを読み、当日確認したいことを整理できます。','在擅长的专科设置出诊日，提前阅读企业问诊记录，准备当天要讨论的问题。'):t('写真なしでも全9問で専門科へ。科ごとの出診表で、担当者と相談日を一緒に選べます。','无需上传照片，回答 9 个问题即可分诊。打开科室日历，就能一起选定设计师和咨询日期。')}</p>
 <strong>${branchAction()}　→</strong></div><i aria-hidden="true"></i></a>
 <h3>${t('開院準備中の地方院','筹备中的地方分院')}</h3>
 <div class="brSoon">${[['北海道','北海道','HOKKAIDO'],['京都','京都','KYOTO'],['沖縄','冲绳','OKINAWA']].map(([ja,zh,en])=>`<article aria-disabled="true"><i aria-hidden="true"></i><div><small>${en}</small><h4>${t(ja+'院',zh+'院')}</h4><b>${t('準備中','筹备中')}</b></div></article>`).join('')}</div>
 <div class="brRest"><aside><i aria-hidden="true"></i><h4>${t('ほかの地域も準備中','其他地区也在筹备中')}</h4></aside>
 <dl>${regions.map(([ja,zh,names,cn])=>`<div><dt>${t(ja,zh)}</dt><dd>${t(names.replaceAll(' ','　'),cn.replaceAll(' ','　'))}</dd></div>`).join('')}</dl></div></section>`
}
function branchIntro(role){
 const t=branchText,business=role==='business'
 const heading=business?t('全国で募集する？ 地元で相談する？','面向全国招募，还是先找本地设计师聊聊？'):t('全国の募集に応募する？ 地元で外来を開く？','申请全国项目，还是在本地安排出诊？')
 const national=business?t('5問で課題を整理し、全国のデザイナーに制作を募集できます。','用 5 道问诊题梳理需求，向全国设计师发布项目。'):t('各地の募集を見比べ、条件に合うプロジェクトに応募できます。','比较各地企业的需求，申请符合条件的项目。')
 const local=business?t('9問の問診で専門科をご案内。写真は任意です。科ごとの出診表から、岡山の事業者向けに確保された相談日と担当者を選べます。','回答 9 个问题后获得专科推荐，照片选传。科室日历会列出为冈山企业预留的咨询时段，你可以同时选择日期和设计师。'):t('得意な専門科で、地元企業のために外来日を設定。相談前に問診メモを読めるので、初回から具体的な提案を準備できます。','在擅长的专科设置出诊日，为冈山企业预留时间。提前阅读问诊记录，第一次见面就能围绕具体问题讨论方案。')
 const example=business?t('例：倉敷のカフェの入口が見つけにくい → サイン・空間デザイン科','例如，仓敷咖啡店入口难找 → 标识与空间设计科'):t('例：木曜の午後だけ、地元農園のギフト箱の相談を受ける。','例如，只在周四下午接待想改进礼盒包装的本地果园。')
 return `<section class="localFeature">${title(heading,branchRoute(),t('地方院一覧を見る','查看全部分院'))}
 <div class="card localCard"><div class="localScene"><i class="localArt" aria-hidden="true"></i></div>
 <div class="localCopy"><dl><dt>${t('全国版','全国版')}</dt><dd>${national}</dd>
 <dt>${t('地方院・岡山','地方分院 · 冈山')}</dt><dd>${local}</dd></dl>
 <p>${example}</p><a class="btn" href="${okayamaHome()}">${branchAction()}　→</a></div></div></section>`
}
