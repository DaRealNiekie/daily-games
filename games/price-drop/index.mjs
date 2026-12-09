import {game,finish} from '../../lib/rules.mjs';

const nintendo='https://www.nintendo.com/us/whatsnew/nintendo-maintains-nintendo-switch-2-pricing-retail-pre-orders-to-begin-april-24-in-u-s/';
const sony='https://blog.playstation.com/2020/09/16/playstation-5-launches-in-november-starting-at-399-for-ps5-digital-edition-and-499-for-ps5-with-ultra-hd-blu-ray-disc-drive/';
const bank=[
  {item:'Nintendo Switch 2 console at its US launch in June 2025',price:449.99,source:nintendo},
  {item:'Nintendo Switch 2 with Mario Kart World at its US launch in June 2025',price:499.99,source:nintendo},
  {item:'PlayStation 5 Digital Edition at its US launch in November 2020',price:399.99,source:sony},
  {item:'PlayStation 5 with disc drive at its US launch in November 2020',price:499.99,source:sony}
].map(item=>({...item,content:2}));
export const photos={
  iphone:{file:'Apple_iPhone_2G_8GB.jpg',credit:'Pavel Ševela / Wikimedia Commons; edited by Dcoetzee',license:'https://creativecommons.org/licenses/by-sa/3.0/'},
  ipad:{file:'IPad-WiFi-1stGen.jpg',credit:'Evan-Amos / Wikimedia Commons',license:'https://creativecommons.org/publicdomain/mark/1.0/'},
  airpods:{file:'AirPods.jpg',credit:'Maurizio Pesce / Wikimedia Commons',license:'https://creativecommons.org/licenses/by/2.0/'},
  ps5:{file:'PlayStation_5_and_DualSense_with_transparent_background.png',credit:'Osh33m / Wikimedia Commons; edited by Soberian',license:'https://creativecommons.org/licenses/by-sa/4.0/'},
  switch:{file:'Nintendo_Switch_2.jpg',credit:'Leohideki86 / Wikimedia Commons',license:'https://creativecommons.org/licenses/by/4.0/'}
};
const added=[["iphone","Original iPhone (8 GB) at its US launch in June 2007",599,"https://www.apple.com/newsroom/2007/06/28iPhone-Premieres-This-Friday-Night-at-Apple-Retail-Stores/"],["ipad","First-generation iPad (32 GB Wi-Fi) at its US launch in April 2010",599,"https://www.apple.com/newsroom/2010/03/29iPad-Arrives-This-Saturday/"],["airpods","First-generation AirPods with charging case at their US launch in December 2016",159,"https://www.apple.com/newsroom/2016/12/apple-airpods-are-now-available/"]].map(([photo,item,price,source])=>({photo,item,price,source,content:2}));
for(const row of bank)row.photo=row.source===nintendo?'switch':row.item.includes('Digital')?null:'ps5';
bank.push(...added);
const photoView=p=>{
 const id=p.photo??(p.source===nintendo?'switch':p.source===sony&&!p.item.includes('Digital')?'ps5':null);
 const image=photos[id];
 return image?{url:'/media/price-drop/'+id,source:'https://commons.wikimedia.org/wiki/File:'+image.file,credit:image.credit,license:image.license}:null;
};
const money=amount=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(amount);
export default game('Price Drop','Trivia & Discovery','Estimate the documented launch price of real products.','',bank,
  p=>({type:'text',prompt:p.item+' · US launch MSRP, before tax. Five guesses and a ±5% margin.',photo:photoView(p)}),
  (p,s,a)=>{
    const value=Number(a.value);
    if(!Number.isFinite(value)||value<=0) throw Error('Enter a positive price in USD.');
    const distance=Math.abs(value-p.price);
    s.closest=Math.min(s.closest??Infinity,distance);
    const hit=distance<=p.price*.05;
    s.log.push(money(value)+' · '+(hit?'Within range':value<p.price?'Higher':'Lower'));
    if(hit||s.log.length===5){
      s.sources=[{label:'Manufacturer launch announcement',url:p.source}];
      finish(s,hit?6-s.log.length:0,p.item+' · '+money(p.price)+' · Closest guess was '+money(s.closest)+' away.',hit);
    }
  });
