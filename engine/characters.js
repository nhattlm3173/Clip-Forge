import {T,group,ball,cone,ring,line,badge} from './shapes.js';
import {nhat} from './nhat/model.js';

const palette={fox:'#ed6427',bear:'#ab6341',cat:'#887aca',bunny:'#fff3dc',panda:'#fff9e9',robot:'#28bdc4'};
const ink='#271d35', cream='#fff3d8', pink='#ff938b', gold='#ffbc37';

export function character({type,color=palette[type]}) {
  if(type==='nhat')return nhat({color});
  const root=new T.Group();
  const body=group(root,0,.49,0), head=group(body,0,1.24,0);
  const robot=type==='robot', panda=type==='panda', bunny=type==='bunny';
  const trim=panda?ink:robot?'#235071':color;
  const scarf=type==='fox'||type==='bear'?'#008d91':robot?gold:'#ed4052';
  const arms=[],legs=[],eyes=[],brows=[],ears=[],hands=[],feet=[],elbows=[],knees=[];
  ball(body,color,0,.44,0,.52,.61,.42);
  ball(body,robot?ink:cream,0,.4,.29,.36,.41,.16);
  if(robot) badge(body,gold,0,.43,.47,.15);
  ring(body,scarf,0,.85,0,.43,.105).rotation.x=Math.PI/2;
  ball(body,scarf,-.28,.66,.4,.115,.26,.07).rotation.z=-.4;
  ball(body,gold,-.16,.79,.49,.095);
  ball(head,robot?cream:color,0,.26,0,.82,.72,.67);
  if(robot){
    ball(head,ink,0,.26,.35,.72,.53,.39);
    cone(head,trim,0,1.08,0,.033,.033,.38);
    ball(head,gold,0,1.29,0,.13);
  }
  for(const side of [-1,1]){
    const x=side;
    const ear=group(head,x*.51,.73,0);
    ears.push(ear);
    if(robot){
      ball(head,color,x*.79,.27,0,.135,.235,.22);
    } else if(bunny){
      ball(ear,color,0,.34,0,.21,.55,.17);
      ball(ear,pink,0,.37,.085,.13,.436,.103);
    } else if(['bear','panda'].includes(type)){
      ball(ear,trim,0,.04,0,.29,.3,.19);
      ball(ear,panda?'#664457':'#f29b78',0,.04,.1,.19,.2,.113);
    } else {
      cone(ear,color,0,.135,0,.05,.32,.64).scale.z=.68;
      cone(ear,'#ffab8b',0,.14,.082,.018,.204,.45).scale.z=.68;
    }
    if(panda) ball(head,ink,x*.305,.3,.536,.21,.25,.1).rotation.z=x*.38;
    if(type==='fox') ball(head,cream,x*.345,.02,.415,.387,.244,.191).rotation.z=x*.36;
    const eye=group(head,x*.29,.293,robot?.701:.622);
    eyes.push(eye);
    ball(eye,robot?'#55f5fc':ink,0,0,0,.09,.131,.057);
    ball(eye,'#ffffff',-.022,.046,.044,.033);
    brows.push(ball(head,robot?'#55f5fc':ink,x*.30,.507,robot?.668:.559,.088,.019,.024));
    if(!robot) ball(head,pink,x*.477,.123,.539,.103,.049,.028).rotation.y=x*.54;
    if(type==='cat') for(const h of [0,.095]) line(head,ink,[[x*.46,h,.56],[x*.65,h+.02,.50],[x*.85,h+.045,.39]],.012);
    const arm=group(body,x*.45,.694,0);
    arms.push(arm);
    ball(arm,trim,0,-.13,0,.147,.24,.154);
    const elbow=group(arm,0,-.275,0);
    elbows.push(elbow);
    ball(elbow,trim,0,-.082,0,.141,.205,.148);
    const hand=group(elbow,0,-.25,.02);
    hands.push(hand);
    ball(hand,robot?cream:panda?ink:cream,0,0,0,.16,.183,.172);
    const leg=group(root,x*.235,.51,0);
    legs.push(leg);
    ball(leg,trim,0,-.098,0,.167,.21,.173);
    const knee=group(leg,0,-.195,0);
    knees.push(knee);
    ball(knee,trim,0,-.064,0,.16,.162,.167);
    const foot=group(knee,0,-.165,0);
    feet.push(foot);
    ball(foot,robot?ink:trim,0,0,.055,.216,.15,.262);
  }
  if(!robot){
    ball(head,cream,0,.047,.591,.298,.209,.132);
    ball(head,bunny?pink:ink,0,.118,.716,.09,.063,.049);
  }
  const smile=line(head,robot?'#75fcff':ink,[[-.097,.017,.724],[0,-.036,.736],[.097,.017,.724]],.017);
  const mouth=ball(head,robot?'#75fcff':ink,0,-.014,.725,.067,.075,.022);
  const tail=group(body,.31,.25,-.27);
  if(type==='fox'){
    ball(tail,color,.25,.16,-.21,.25,.47,.24).rotation.z=-.76;
    ball(tail,cream,.52,.44,-.23,.179,.24,.183).rotation.z=-.67;
  } else if(type==='cat') line(tail,color,[[0,0,0],[.48,.13,-.26],[.63,.54,-.19],[.55,.7,-.18]],.091);
  else if(!robot) ball(tail,trim,0,0,-.08,.19);
  return {root,body,head,arms,legs,eyes,brows,ears,tail,mouth,smile,hands,feet,elbows,knees};
}

