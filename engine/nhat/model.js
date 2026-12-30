import {T,group,ball,ring,line,box} from '../shapes.js';
import {loft,stroke,rounded,bendAt} from './geometry.js';
import {makeFace} from './face.js';

import {workstation,handProps} from './workstation.js';
const skin='#dc9572',jeans='#494942',seam='#34362f',white='#f5ead3',black='#191b23';
function shoe(foot){
  // Sole is 0.15 below the ankle, as on the common character rig.
  loft(foot,white,[[-.149,.083,.309,-.119],[-.14,.108,.327,-.14],[-.091,.11,.336,-.137],[-.072,.108,.324,-.138]]);
  loft(foot,'#d3c7b6',[[-.09,.106,.322,-.134],[-.045,.108,.32,-.139],[-.016,.099,.299,-.126],[.024,.093,.16,-.111],[.078,.085,.085,-.113]]);
  for(let j=0;j<4;j++)line(foot,white,[[-.071,.044-j*.014,.092+.04*j],[0,.051-.014*j,.111+.04*j],[.071,.044-j*.014,.11+.04*j]],.009);
  for(const s of [-1,1])stroke(foot,black,[[.088*s,.027,-.076],[.105*s,-.032,.008],[.104*s,-.044,.128],[.09*s,-.024,.202]],[.013,.02,.019,.004]);
}
function fingers(hand,side){
  loft(hand,skin,[[-.148,.042,.028,-.038],[-.106,.066,.043,-.041],[-.051,.063,.04,-.045],[.024,.043,.032,-.037]]);
  const fingers=[];
  for(let i=0;i<4;i++){
    const x=side*(i-1.5)*.031, len=[.111,.124,.11,.085][i];
    const finger=group(hand,x,-.123,0);
    const joint=group(finger,0,-len*.56,0);
    ball(finger,skin,0,-len*.26,0,.017,len*.4,.021);
    ball(joint,skin,0,-len*.22,0,.015,len*.32,.017);
    joint.rotation.x=-.31;
    finger.rotation.x=-.15-.07*i;
    fingers.push(finger);
  }
  const thumb=group(hand,-side*.049,-.049,.017);
  thumb.rotation.z=-side*.52;
  ball(thumb,skin,0,-.049,.012,.024,.072,.026);
  return {fingers,thumb};
}
function handset(parent){
  const phone=group(parent,0,0,0);
  rounded(phone,'#576060',0,0,0,.158,.313,.024,.022);
  rounded(phone,'#171c29',0,0,-.013,.151,.306,.007,.019);
  rounded(phone,'#9cdecd',0,0,-.018,.145,.298,.002,.018);
  rounded(phone,'#343a3e',.033,.108,.016,.073,.072,.012,.014);
  for(const [x,y] of [[.05,.122],[.017,.098]]){
    ball(phone,'#141622',x,y,.023,.016,.016,.007);
    ball(phone,'#91abd4',x-.003,y+.003,.03,.0034);
  }
  ball(phone,'#edeac8',.015,.125,.023,.006);
  // A small sticker.
  ball(phone,'#efe3ab',0,-.04,.014,.037,.037,.0025);
  for(const s of [-1,1])ball(phone,black,.011*s,-.034,.017,.003,.006,.002);
  line(phone,black,[[-.016,-.047,.017],[0,-.055,.017],[.016,-.047,.017]],.0022);
  return phone;
}
export function nhat({color='#303442'}={}){
  const root=new T.Group(),hip=group(root,0,1.565,0),body=group(hip);
  const head=group(body,0,1.316,.063);
  const face=makeFace(head);
  const neck=loft(body,skin,[[.79,.126,.116,-.112],[.94,.104,.132,-.082],[1.16,.109,.151,-.058],[1.31,.136,.16,-.062]]);
  const fold=(p,a,h)=>{
    const d=.005*Math.sin(a*9+h*2)+.003*Math.sin(a*16-h*4);
    p.z+=d*Math.cos(a);p.x+=d*Math.sin(a);
  };
  const shirt=loft(body,color,[[-.127,.388,.277,-.273],[-.101,.389,.271,-.268],[-.043,.376,.259,-.253],[.02,.372,.252,-.25],[.075,.358,.24,-.236],[.34,.336,.219,-.237],[.54,.349,.228,-.228],[.723,.389,.215,-.196],[.803,.405,.174,-.177],[.87,.356,.151,-.158],[.927,.19,.128,-.136],[.947,.132,.128,-.11]],fold);
  const collar=loft(body,black,[[.898,.165,.151,-.125],[.941,.155,.147,-.123],[.958,.134,.143,-.105]]);
  // Small terminal prompt on the chest.
  line(body,'#ade4bf',[[.145,.653,.21],[.181,.628,.21],[.145,.607,.21]],.0065);
  line(body,'#ade4bf',[[.183,.606,.21],[.223,.606,.19]],.005);
  const strap='#6074ee';
  for(const s of [-1,1]){
    line(body,strap,[[.106*s,.96,-.04],[.148*s,.928,.125],[.114*s,.77,.215],[0,.427,.242]],.014);
  }
  const pass=group(body,0,.427,.245);
  ring(pass,'#b2b6bd',0,-.016,0,.018,.004);
  rounded(pass,'#141820',0,-.15,0,.177,.237,.014,.014);
  rounded(pass,'#e1dfd3',0,-.148,.01,.153,.21,.002,.007);
  box(pass,strap,0,-.071,.013,.152,.04,.004);
  ball(pass,'#353743',-.034,-.132,.014,.021,.021,.004);
  ball(pass,'#353743',-.034,-.169,.014,.031,.014,.004);
  for(let i=0;i<4;i++)box(pass,black,.034,-.119-i*.017,.014,.053,.006,.002);
  for(let i=0;i<21;i++)box(pass,black,-.058+i*.0058,-.218,.014,.0015+i%3*.0014,.028,.002);
  const arms=[],legs=[],elbows=[],hands=[],digits=[],knees=[],feet=[];
  const phone=handset(body),skinUpdates=[],armSurfaces=[];
  const screen=new T.PointLight('#b6f6ff',0,.91);
  phone.add(screen);screen.position.set(0,.05,-.065);
  for(const s of [-1,1]){
    const arm=group(body,s*.377,.756,0);
    const elbow=group(arm,0,-.515,0);
    const hand=group(elbow,0,-.45,0);
    arms.push(arm); elbows.push(elbow);hands.push(hand);digits.push(fingers(hand,s));
    const surface=loft(arm,skin,[[-.998,.042,.039,-.045],[-.91,.058,.051,-.056],[-.735,.074,.076,-.07],[-.62,.086,.086,-.085],[-.55,.08,.08,-.083],[-.515,.079,.077,-.078],[-.48,.081,.082,-.077],[-.29,.096,.106,-.108],[-.1,.113,.123,-.115]]);
    const update=bendAt(surface,elbow,.16);
    const sleeve=loft(arm,color,[[-.39,.157,.161,-.166],[-.365,.16,.164,-.165],[-.319,.151,.16,-.16],[-.24,.158,.158,-.17],[-.07,.148,.181,-.166],[.045,.119,.147,-.141],[.092,.06,.104,-.074],[.101,.025,.063,-.04]],fold);
    skinUpdates.push(update);
    armSurfaces.push({surface,sleeve,update});
    if(s===-1){
      loft(elbow,black,[[-.413,.061,.061,-.062],[-.35,.071,.068,-.068]]);
      rounded(elbow,'#13151a',0,-.381,.068,.079,.077,.02,.015);
      box(elbow,'#7fdaca',0,-.381,.08,.052,.009,.003);
    }
    const leg=group(hip,s*.156,0,0),knee=group(leg,0,-.725,0),foot=group(knee,0,-.725,0);
    legs.push(leg);knees.push(knee);feet.push(foot);
    skinUpdates.push(bendAt(loft(leg,jeans,[[-1.412,.119,.15,-.142],[-1.367,.149,.164,-.154],[-1.312,.126,.14,-.131],[-1.26,.139,.151,-.145],[-1.21,.124,.135,-.142],[-1.011,.129,.139,-.154],[-.871,.14,.147,-.15],[-.795,.142,.137,-.15],[-.742,.147,.15,-.155],[-.631,.138,.164,-.152],[-.42,.151,.167,-.163],[-.219,.163,.183,-.177],[-.024,.156,.173,-.166],[.068,.141,.157,-.165]],fold),knee,.22));
    const pocket=group(leg,.122*s,-.421,.05);
    pocket.rotation.y=s*1.12;
    rounded(pocket,seam,0,0,0,.191,.249,.031,.022);
    rounded(pocket,jeans,0,.072,.021,.203,.098,.022,.015);
    ball(pocket,'#23252b',0,.06,.034,.012);
    shoe(foot);
  }
  const throat=ball(body,skin,0,1.067,.127,.034,.04,.035);
  return {human:true,station:workstation(root),items:handProps(body),throat,root,body,hip,head,face,arms,elbows,hands,digits,legs,knees,feet,phone,pass,skinUpdates,screen,
    appearance:{neck,shirt,collar,armSurfaces}};
}
