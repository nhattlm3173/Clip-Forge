import {T,group,box,ball,cone,ring,line} from '../shapes.js';
import {rounded} from './geometry.js';

const {cos}=Math;
const ink='#222431',metal='#687383',mint='#93dec9',rust='#b1523d';
export function workstation(root){
  const chair=group(root),desk=group(root);
  chair.visible=desk.visible=false;
  const seat=group(chair,0,0,-.43);
  cone(seat,metal,0,.39,0,.046,.058,.56);
  for(let i=0;i<5;i++){
    const bar=group(seat);bar.rotation.y=i*2*Math.PI/5;
    box(bar,ink,0,.154,.23,.067,.063,.48);
    ball(bar,ink,0,.076,.455,.055,.075,.072);
  }
  rounded(seat,ink,0,.676,0,.966,.135,.821,.057);
  rounded(seat,'#26616b',0,.746,0,.966,.114,.815,.051);
  box(seat,ink,0,1.025,-.403,.19,.691,.091);
  rounded(seat,ink,0,1.48,-.409,.879,1.02,.116,.136);
  rounded(seat,'#28606a',0,1.492,-.357,.812,.961,.082,.113);
  for(const s of [-1,1]){
    box(desk,ink,s*1.059,.62,.757,.061,1.24,.92);
    box(desk,metal,s*1.059,.041,.757,.093,.082,1.038);
  }
  rounded(desk,'#aa7655',0,1.222,.759,2.44,.105,1.13,.034);
  box(desk,'#523733',0,1.178,.766,2.4,.028,1.123);
  box(desk,'#303544',.021,1.283,.609,1.62,.015,.786);
  const laptop=group(desk,0,1.315,.932);
  rounded(laptop,metal,0,0,-.312,1.002,.038,.649,.016);
  rounded(laptop,ink,0,.021,-.327,.949,.014,.347,.006);
  const keys=[];
  for(let row=0;row<5;row++)for(let i=0;i<14;i++){
    if(row===0&&i>3&&i<10&&i!==6)continue;
    const space=row===0&&i===6;
    const key=box(laptop,i===13&&row===2?rust:'#526475',space?0:(i-6.5)*.065,.035,-.461+row*.065,space?.383:.058,.018,.056);
    keys.push({key,x:key.position.x,row});
  }
  const lid=group(laptop,0,.057,0);
  rounded(lid,ink,0,.315,.014,1.013,.648,.034,.032);
  rounded(lid,'#414754',0,.318,.029,.996,.634,.013,.026);
  for(let i=0;i<3;i++)box(lid,mint,(i-1)*.041,.341,.041,.022,.087,.009).rotation.z=-.34;
  box(lid,'#152333',0,.312,-.005,.947,.565,.009);
  for(let i=0;i<12;i++){
    const w=.18+.43*((i*7)%11)/11;
    box(lid,[mint,'#c9a8eb','#f1b074'][i%3],-.402+w/2+i%4*.03,.556-i*.041,-.012,w,.009,.004);
  }
  const mouse=group(desk);
  ball(mouse,ink,0,0,0,.075,.047,.124);
  box(mouse,metal,0,.041,.035,.014,.013,.049);
  const pot=group(desk,-.96,1.275,.977);
  cone(pot,'#bd6047',0,.099,0,.135,.108,.21);
  for(let i=-3;i<=3;i++)ball(pot,'#59836c',i*.031,.323+.035*cos(i*3),0,.043,.159,.048).rotation.z=-i*.29;
  for(let i=0;i<3;i++)box(desk,['#e0b864','#b6e3cb','#dc8165'][i],-.917+.024*i,1.29+i*.016,.435,.206,.015,.193).rotation.y=.14*i;
  const light=new T.PointLight('#96c7fe',.21,1.8);
  desk.add(light);light.position.set(0,1.83,.74);
  return {desk,chair,lid,keys,mouse,light};
}
export function handProps(body){
  const cup=group(body),bread=group(body);
  cup.visible=bread.visible=false;
  const cream='#ffdeaa';
  cone(cup,rust,0,0,0,.121,.095,.243);
  cone(cup,cream,0,-.095,0,.105,.099,.047);
  ring(cup,cream,0,.121,0,.119,.006).rotation.x=Math.PI/2;
  cone(cup,'#452524',0,.115,0,.112,.112,.004);
  ring(cup,rust,.128,.008,0,.069,.015);
  for(const s of [-1,1])ball(cup,ink,.031*s,.018,.111,.009,.017,.008);
  line(cup,cream,[[-.029,-.013,.108],[0,-.024,.111],[.029,-.013,.108]],.004);
  const tip=group(bread);
  ball(bread,'#d98b38',0,0,0,.088,.222,.085);
  ball(tip,'#efaa59',0,.155,0,.084,.128,.084);
  for(let j=0;j<3;j++)ball(bread,'#ffe196',0,.132-.071*j,.072,.063,.013,.012).rotation.z=.34;
  cone(bread,'#fbdfae',0,-.098,0,.105,.07,.257);
  box(bread,rust,0,-.074,.097,.081,.043,.006);
  return {cup,bread,tip};
}
