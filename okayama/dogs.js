function art(i){
 const caption=['桃の箱詰め','歯車の検品','デニムの縫製','器の仕上げ','コーヒーの用意','宿のご案内','住宅模型の確認','ウェブサイトの制作','相談の記録'][i]
 if(!caption)return ''
 return `<div class="industryArt" role="img" aria-label="岡山院の犬と${caption}" style="background-image:url(peach-jobs.png);background-size:300% 300%;background-position:${[0,50,100][i%3]}% ${[0,50,100][Math.floor(i/3)]}%"></div>`
}
