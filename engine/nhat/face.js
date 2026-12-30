import {T,group,ball,ring,line} from '../shapes.js';
import {loft,stroke} from './geometry.js';

const ink='#1b1722',skin='#e5a17d';
const gauss=(x,y)=>Math.exp(-x*x-y*y);
function makeEye(head,side){
  const socket=group(head,side*.089,.014,.192);
  socket.rotation.y=side*.32;
  socket.rotation.z=.056*side;
  // Render the iris inside the lid aperture so it stays cropped at every gaze angle.
  const uniforms={open:{value:.78},gaze:{value:new T.Vector2()},side:{value:side}};
  const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    vertexShader:`varying vec2 v; void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v; uniform float open; uniform vec2 gaze; uniform float side;
      float disc(vec2 p,float r){return 1.-smoothstep(r-.012,r+.012,length(p));}
      void main(){
        vec2 p=v*vec2(1.13,.77); float x=p.x*side;
        float cap=max(0.,1.-x*x);
        float bottom=-.32*pow(cap,.82)+.03*x;
        float top=bottom+open*(.83-.10*x)*pow(cap,.64);
        float edge=smoothstep(0.,.075,1.-abs(x));
        float inside=smoothstep(bottom-.016,bottom+.016,p.y)*(1.-smoothstep(top-.016,top+.016,p.y));
        vec2 q=p-gaze;
        vec3 c=mix(vec3(.95,.878,.79),vec3(.52,.376,.36),.43*pow(abs(x),2.));
        c=mix(c,vec3(.10,.06,.085),disc(q,.434));
        c=mix(c,mix(vec3(.38,.205,.11),vec3(.103,.068,.075),smoothstep(-.39,.17,q.y)),disc(q,.37));
        c=mix(c,vec3(.06,.041,.055),disc(q,.223));
        c*=1.-.38*smoothstep(top-.22,top,p.y);
        c=mix(c,vec3(1.,.98,.96),disc(q-vec2(-.118,.106),.074));
        c=mix(c,vec3(.94,.74,.49),disc(q-vec2(.172,-.13),.027));
        float upper=(1.-smoothstep(.015,.052,abs(p.y-top-.012)))*edge;
        float lower=(1.-smoothstep(.006,.02,abs(p.y-bottom)))*edge;
        float crease=(1.-smoothstep(.01,.027,abs(p.y-top-.118)))*cap*.43;
        c=mix(c,vec3(.28,.105,.091),lower*.6+crease);
        c=mix(c,vec3(.095,.052,.063),upper);
        gl_FragColor=vec4(c,max(max(inside*edge,upper),max(lower*.52,crease)));
      }`});
  const surface=new T.PlaneGeometry(.143,.097,32,6);
  const pos=surface.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setZ(i,.009-2.54*pos.getX(i)**2);
  const eye=new T.Mesh(surface,mat);socket.add(eye);
  const brow=group(socket,0,.062,.007);
  stroke(brow,ink,[[-.063*side,-.003,0],[-.04*side,.003,.002],[.021*side,.01,0],[.048*side,.008,-.005],[.073*side,-.001,-.016]],[.005,.011,.009,.006,.0006],.57);
  stroke(socket,'#a95c50',[[-.046*side,-.026,-.001],[0,-.034,.003],[.042*side,-.029,.002],[.056*side,-.022,0]],[.0002,.0028,.0018,.0001]);
  return {uniforms,brow};
}
function hair(head){
  const base='#191725',shine='#302637',dark='#110f19';
  loft(head,base,[[-.145,.13,.034,-.19],[-.08,.195,.077,-.24],[.068,.225,.11,-.26],[.155,.225,.194,-.24],[.245,.191,.17,-.19],[.306,.1,.104,-.102],[.318,.003,.01,0]]);
  function lock(points,r,c){
    stroke(head,c,points,[.012,r*.82,r,r*.65,.001],.83);
  }
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      const x=.194-j*.012;
      lock([[s*x,.226,-.13],[s*(x+.026),.14,-.167],[s*(x+.024),.034,-.175-j*.009],[s*x,-.059,-.18],[s*(x+.018),-.133-.012*(j%3),-.17]],.048,j%2?dark:base);
    }
    for(let i=0;i<6;i++){
      const z=.059-i*.028;
      lock([[s*.12,.234,z],[s*.202,.193,z],[s*.225,.121,z],[s*.22,.073,z-.04],[s*(.222+i*.008),-.005+i*.013,z-.061]],.042,i%2?base:dark);
    }
    // Uneven curtains with a few flyaway strands.
    for(let i=0;i<6;i++){
      const f=i/5;
      const x=s===1?-.052:-.03;
      const end=s*(.091+f*.138)+(s===1?-.043:0);
      const y=.066+.065*Math.sin(f*3.2)+.017*(i%2)+(s===1?-.016:.005);
      const pts=[[x,.222,-.08+f*.16],[x+s*(.05+.074*f),.30+.017*Math.cos(i),.06],
        [x+s*(.071+.121*f),.27-.018*f,.193-.036*f],[end*.95,.186-.04*f,.233-.065*f],[end,y,.221-.105*f*f]];
      lock(pts,.061-.007*f,i%3===0?shine:base);
      const strand=pts.map(([x,y,z],k)=>[x+.009*s,y+(k<3?.037:0),z+(k===3?.046:.012)]);
      stroke(head,'#473243',strand,[.001,.003,.0037,.002,.0001],.6);
    }
    lock([[s*.135,.202,.02],[s*.18,.17,.09],[s*.204,.112,.087],[s*.203,.048,.089],[s*.196,-.018,.081]],.034,dark);
  }
  for(let j=0;j<4;j++)stroke(head,base,[[-.055,.274,.07],[.016,.333+.01*j,.08],[.12,.33+.003*j,.05-j*.03],[.223,.238,.05-j*.022]],[.002,.007,.006,.0001]);
}
export function makeFace(head){
  const surface=loft(head,skin,[
    [-.244,.018,.132,.096],[-.234,.068,.168,.037],[-.207,.116,.185,-.05],[-.157,.157,.19,-.106],
    [-.08,.184,.196,-.165],[.006,.202,.202,-.192],[.097,.205,.199,-.202],[.182,.191,.176,-.194],[.24,.156,.145,-.159],[.284,.05,.06,-.08],[.29,.002,0,-.003]
  ],(p,a)=>{
    if(Math.cos(a)<=0)return;
    const x=Math.abs(p.x),y=p.y;
    p.z+=.018*gauss((x-.097)/.087,(y+.047)/.045)-.011*gauss((x-.092)/.063,(y-.01)/.024)
         +.012*gauss((x-.084)/.077,(y-.07)/.033)+.009*gauss(x/.069,(y+.12)/.045)
         +.032*gauss(x/.023,(y+.035)/.076)+.036*gauss(x/.029,(y+.073)/.021)
         +.022*gauss((x-.028)/.018,(y+.081)/.014);
  },144,10);
  const vertices=surface.geometry.attributes.position,colors=[];
  for(let i=0;i<vertices.count;i++){
    const x=Math.abs(vertices.getX(i)),y=vertices.getY(i),z=vertices.getZ(i);
    const col=new T.Color(skin);
    if(z>0){
      col.lerp(new T.Color('#cc7567'),.65*gauss((x-.132)/.069,(y+.061)/.044));
      col.lerp(new T.Color('#a96356'),.58*gauss((x-.088)/.064,(y+.012)/.042));
      col.lerp(new T.Color('#ae695b'),.48*gauss(x/.052,(y+.09)/.018));
      col.lerp(new T.Color('#936052'),.37*gauss(x/.092,(y+.169)/.015));
      col.lerp(new T.Color('#a36a5a'),.26*gauss(x/.16,(y+.224)/.031));
    }
    colors.push(...col.toArray());
  }
  surface.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  surface.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.74});
  const eyes=[];
  for(const side of [-1,1]){
    eyes.push(makeEye(head,side));
    const ear=group(head,side*.204,-.038,.002);
    ear.rotation.z=-.22*side;
    ball(ear,skin,0,0,0,.042,.072,.035);
    ball(ear,'#b86050',.007*side,.004,.017,.026,.049,.021);
    stroke(ear,skin,[[.011*side,-.026,.033],[.004*side,.009,.037],[.018*side,.03,.03]],[.004,.008,.002]);
    if(side===1){
      const hoop=ring(ear,'#b8bec7',0,-.066,.012,.031,.005);
      hoop.rotation.y=.86;
      ball(ear,'#e7e6dd',0,-.046,.033,.009);
    }
  }
  for(const s of [-1,1]){
    ball(head,'#773b38',s*.023,-.089,.227,.009,.0035,.005);
    const rim=group(head,s*.105,.012,.221);
    rim.rotation.y=s*.125;
    const points=Array.from({length:41},(_,i)=>{
      const a=i*Math.PI/20;
      const shape=v=>Math.sign(v)*Math.abs(v)**.77;
      return [.083*shape(Math.cos(a)),.059*shape(Math.sin(a)),0];
    });
    const frame=line(rim,'#2b2225',points,.0045);
    frame.castShadow=false;
    const glass=ball(rim,'#c8e2fa',0,0,0,.082,.057,.005);
    glass.material=new T.MeshPhysicalMaterial({color:'#8fbee1',transparent:true,opacity:.065,roughness:.14,depthWrite:false});
    glass.castShadow=false;
    line(head,'#322429',[[s*.184,.033,.212],[s*.208,.032,.193],[s*.216,.023,.047],[s*.21,-.006,-.025]],.005);
    ball(head,'#c9955a',s*.192,.031,.214,.006);
  }
  line(head,'#433337',[[-.025,.026,.231],[0,.036,.24],[.025,.026,.231]],.0042);
  ball(head,'#5f3732',.122,-.062,.171,.0038);
  const lips=group(head,0,-.14,.198);
  const lower=ball(lips,'#c47762',0,-.009,.001,.047,.009,.008);
  const gap=ball(lips,'#52262b',0,-.003,.006,.054,.009,.005);
  const seam=stroke(lips,'#632e31',[[-.072,0,-.015],[-.036,.001,.004],[0,0,.009],[.038,.001,.004],[.072,0,-.015]],[.001,.0031,.0033,.003,.0008]);
  const attr=seam.geometry.attributes.position,original=attr.array.slice();
  hair(head);
  return ({blink,openness,gazeX,gazeY,raise,asym,smirk,open,brow})=>{
    eyes.forEach(({uniforms,brow:arch},i)=>{
      const s=i?1:-1;
      uniforms.open.value=Math.max(.004,(openness+.045*s*asym)*(1-blink));
      uniforms.gaze.value.set(gazeX+.033*s,gazeY);
      arch.position.y=.068+raise+.009*s*asym;
      arch.rotation.z=s*brow-.065*asym;
    });
    for(let j=0;j<attr.count;j++){
      const x=original[j*3]/.072;
      attr.setY(j,original[j*3+1]+smirk*x*x*(.024+.007*x)+open*.004);
    }
    attr.needsUpdate=true;
    lower.position.y=-.01-open*.022;
    gap.scale.y=.001+open*.018;gap.position.y=-.003-open*.009;
  };
}
