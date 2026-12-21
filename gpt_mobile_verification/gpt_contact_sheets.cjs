const sharp = require('sharp');
const path = require('node:path');
const fs = require('node:fs');
const groups = {
  gpt_home_opening_390: ['hero','campaign','acts','tours','people','process'],
  gpt_home_ending_390: ['trust','trust_photo','faq','blog','closing','footer'],
  gpt_sales_390: ['thailand-malaysia-singapore_hero','thailand-malaysia-singapore_deck','thailand-cambodia-vietnam_hero','thailand-cambodia-vietnam_deck','cancun-cabo-san-lucas_hero','cancun-cabo-san-lucas_deck'],
  gpt_routes_390: ['trips','catalogue','thailand-malaysia-singapore_handled','thailand-cambodia-vietnam_handled','cancun-cabo-san-lucas_handled','plan'],
};
(async()=>{for(const [name,states]of Object.entries(groups)){
 const tiles=[];for(let i=0;i<states.length;i++){
  const filename=path.join(__dirname,`gpt_matrix_390_844_${states[i]}.png`);if(!fs.existsSync(filename))continue;
  tiles.push({input:await sharp(filename).resize(390,844).toBuffer(),left:i%2*390,top:Math.floor(i/2)*844});
 }
 await sharp({create:{width:780,height:Math.ceil(states.length/2)*844,channels:3,background:'#f6f3ed'}}).composite(tiles).png().toFile(path.join(__dirname,name+'.png'));
}})();
