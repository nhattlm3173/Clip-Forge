import {section,hold,ease,hit,nod,glance,speak,fixed,touch,wrist} from './score.js';
const {sin,cos,PI,abs}=Math;
const desk=section('desk','Lập trình & công việc',{setup:'desk',camera:'work',seconds:3.2});
const key=(s,x=0,z=0,press=0,y=0)=>fixed(s*.174+x,1.408+y,.29+z,-1.39,s*.065,{ry:-s*.12,press});
const mouse=(x=0,z=0,press=0)=>fixed(.526+x,1.427,.283+z,-1.44,0,{press,curl:.17});
const scan=u=>-.23+.48*ease(u,.05,.64)-.48*ease(u,.65,.71)+.29*ease(u,.72,1);
const type=({phase,u},rate=1,amount=1)=>{
  const l=phase*rate,r=l*1.09+.71;
  return {pitch:.21+.059*sin(l*.34),lean:.36+.035*sin(l*.56),gazeX:scan(u),gazeY:-.11,
    L:key(-1,.056*sin(l*.82),.023*cos(l*.67),amount*sin(l*3.1),.011*amount*cos(l*3.1)),
    R:key(1,.064*cos(r*.77),.021*sin(r*.6),amount*sin(r*3.37),.012*amount*cos(r*3.37))};
};
export function deskBase(){return {sit:1,lean:.34,pitch:.21,gazeY:-.13,L:key(-1),R:key(1)}}
desk('typing_code','Gõ code',c=>type(c));
desk('speed_type','Gõ nước rút',c=>({...type(c,1.54,1.28),lean:.52,brow:.28,squint:.86,pitch:.31}));
desk('one_finger','Mổ cò',({u,phase})=>({R:key(1,-.13+.14*sin(phase*.5),.02,1,.082*abs(sin(phase))),L:fixed(-.43,1.39,.31),pitch:.56,gazeY:-.18,turn:.09*sin(phase*.5)}));
desk('debug','Dò lỗi từng dòng',({u,phase})=>({lean:.32+.35*ease(u,.29,.68),gazeX:scan(u),pitch:.08+.26*u,squint:.73,asym:.88,R:mouse(.049*sin(phase*.4),.027*cos(phase),sin(phase*1.6))}));
desk('scroll_log','Cuộn nhật ký lỗi',({u,phase})=>({R:mouse(.019*cos(phase),.01,sin(phase*3)),gazeY:-.21+.28*abs(sin(phase*.5)),pitch:.31-.13*u,grin:-.17*u}));
desk('click_retry','Bấm thử lại liên tục',({u,phase})=>({R:mouse(.012,0,1.3*sin(phase*3.6)),brow:.44*u,lean:.29+.29*u,pitch:.19+.061*sin(phase*1.8)*u,grin:-.4*u}));
desk('drag_file','Kéo thả tệp',({u})=>({R:mouse(-.072+.13*ease(u,.16,.72),.05-.081*ease(u,.16,.72),hold(u)),turn:-.18+.39*ease(u,.18,.74),gazeX:-.32+.61*ease(u,.11,.65),pitch:.25}));
desk('copy_paste','Sao chép rồi dán',({u})=>({L:key(-1,-.042,.008,.9*(hit(u,.25)+hit(u,.77)),.032*hit(u,.49)),R:mouse(.07*sin(u*PI*2)),gazeX:-.29+.58*ease(u,.38,.49),turn:-.15+.32*ease(u,.41,.64),grin:.52*ease(u,.68,.91)}));
desk('hit_enter','Nhấn Enter đầy tự tin',({u})=>({R:key(1,.129,0,hit(u,.54,.035),.228*hit(u,.33,.14)+.058*hit(u,.68)),pitch:nod(u,.54),lean:.24+.16*hit(u,.57),grin:.71,asym:.82}));
desk('hover_enter','Do dự trước khi nhấn',({u,phase})=>({R:key(1,.12,.018,0,.093+.013*sin(phase*2)),gazeY:-.19+.25*hold(u),pitch:.41-.36*hold(u),eyebrow:.028,grin:-.27}));
desk('keyboard_rage','Gõ phím trút giận',({phase,u})=>{
  const a=phase*1.92,b=hold(u,0,.22,.74,.96);
  return {L:key(-1,.031*sin(a),0,cos(a),.183*b*(.5+.5*cos(a))),R:key(1,.022,0,-cos(a),.18*b*(.5-.5*cos(a))),sway:b*.062*cos(a),lean:.46,pitch:.41,brow:.47,mouth:.55*b};
});
desk('undo_spam','Hoảng hốt hoàn tác',({u,phase})=>({L:key(-1,-.109,-.021,sin(phase*3),.04*abs(sin(phase*2))),R:key(1,0,.02,0,.09*ease(u,.27,.41)),eye:1.18,eyebrow:.037,pitch:.24+.114*sin(phase),lean:.53}));
desk('run_tests','Chờ kết quả kiểm thử',({u})=>({R:key(1,.101,0,hit(u,.18),.09*hit(u,.08)),lean:.43-.4*ease(u,.26,.61),pitch:.34-.23*ease(u,.16,.46),gazeY:-.17+.21*ease(u,.14,.28),lid:hit(u,.73,.034),asym:.51}));
desk('build_failed','Lỗi ngay lúc chạy',({u})=>({lean:.42-.55*ease(u,.32,.52)+.37*ease(u,.68,.95),pitch:.21-.18*ease(u,.35,.59),eye:1+.24*ease(u,.26,.38),mouth:.44*hold(u,.33,.53,.73,.88),grin:-.47*ease(u,.58,.87),R:key(1,.04,0,0,.14*hit(u,.48,.15))}));
desk('build_passed','Chạy thành công',({u})=>({grin:.91*ease(u,.24,.5),squint:.71,lean:.36-.38*ease(u,.29,.63),R:wrist(.48,.66,.42,-1.83,0,{curl:1,weight:hold(u,.25,.51,.74,.94)}),pitch:nod(u,.61)}));
desk('fake_work','Giả vờ bận',c=>({...type(c,1.26),...glance(c.u,-1,.07,.47),gazeX:-.35*(1-ease(c.u,.38,.47)),turn:-.41*(1-ease(c.u,.44,.62)),lean:.23+.28*ease(c.u,.39,.58),eyebrow:.034*hit(c.u,.42)}));
desk('tab_switch','Đổi tab khi bị bắt gặp',c=>({L:key(-1,-.11,.035,hit(c.u,.39),.065*hit(c.u,.26)),R:mouse(),gazeX:.49*hold(c.u,.04,.17,.28,.39),turn:.28*hold(c.u,.11,.24,.32,.48),lean:.26+.23*ease(c.u,.34,.52),lid:hit(c.u,.4,.03),grin:.37*ease(c.u,.59,.92)}));
desk('pinch_bridge','Day sống mũi khi debug',({u})=>({R:touch(.068,-.216,.36,2.45,-.36,{weight:hold(u),curl:.5}),lid:hold(u,.26,.39,.74,.91),pitch:.32+.18*hold(u),lean:.39,grin:-.27}));
desk('read_email','Đọc email dài',({u})=>({R:mouse(),pitch:.04+.28*u,turn:.26*scan(u),gazeX:scan(u),eyebrow:.016,lean:.41}));
desk('wait_loading','Gõ tay chờ tải',({phase,u})=>({L:fixed(-.49,1.367+.02*abs(sin(phase*2)),.31,-1.43,0,{press:sin(phase*2.7)}),R:mouse(),pitch:.13,lean:.17,tilt:.14*ease(u,.27,.57),lid:hit(u,.66,.059)}));
desk('desk_nap','Ngủ gục trên tay',({u})=>({L:fixed(-.127,1.409,.284,-1.62,1.12),R:fixed(.142,1.482,.35,-1.42,-1.21),lean:.41+1.14*ease(u,.05,.82),pitch:.32,tilt:-.29,lid:ease(u,.12,.51),resign:1}),{seconds:3.7});
desk('desk_jolt','Giật mình tỉnh giấc',({u})=>({lean:1.55-1.5*ease(u,.14,.42)+.25*ease(u,.45,.72),pitch:.32-.36*ease(u,.12,.36)+.23*ease(u,.48,.86),lid:1-ease(u,.13,.22),eye:1.23,turn:.36*hit(u,.66),mouth:.48*hit(u,.32,.21)}));
desk('desk_stretch','Vươn vai sau ca',({u})=>({lean:.28-.48*hold(u),pitch:-.27*hold(u),lid:.9*hold(u),L:wrist(-.54,1.59,.06,-2.94,-.29),R:wrist(.46,1.64,.11,-2.95,.13),sway:.14*sin(PI*2*u)}));
desk('mute_mic','Tắt mic vội',({u})=>({R:mouse(-.08*ease(u,.16,.36),.04,hit(u,.4)),L:touch(-.12,-.25,.35,2.94,.44,{weight:hold(u,.21,.42,.72,.93)}),mouth:.62*(1-ease(u,.31,.5)),eye:1.26,lean:.55*hold(u)}));
desk('video_call','Họp trực tuyến',({u,phase})=>({pitch:.08+nod(u,.59,.16),gazeY:.04,grin:.35,mouth:speak(u,phase),R:wrist(.49,.64,.47,-2.36,.11,{weight:hold(u),ry:.66}),lean:.22}));
desk('rub_temple','Vừa làm vừa đau đầu',({u,phase})=>({R:touch(.296,-.11+.025*sin(phase*1.66),.12,2.89,-.35,{weight:hold(u)}),L:key(-1,0,0,sin(phase*1.92)),tilt:-.16,pitch:.36,lean:.46,squint:.6}));
desk('cursor_hunt','Lắc chuột tìm con trỏ',({phase})=>({R:mouse(.083*sin(phase*1.9),.035*cos(phase*1.9)),turn:.21*sin(phase*.67),gazeX:.4*sin(phase*.67+.52),lean:.55,squint:.68}));
desk('close_laptop','Gập máy hết giờ',({u})=>({lean:.24+.73*hold(u,0,.244,.3,.561),lid:hit(u,.81,.05),pitch:.11+.27*ease(u,.29,.69),grin:.59*ease(u,.64,.89),L:fixed(-.61,1.38,.37),R:fixed(.574,1.44,.314),lidAngle:ease(u,.25,.73),closeHand:hold(u,.01,.25,.72,.95)}));
desk('open_laptop','Mở máy vào ca',({u})=>({lean:.24+.73*hold(u,.41,.67,.72,.99),pitch:.49-.34*ease(u,.24,.66),gazeY:-.08,L:fixed(-.61,1.38,.37),R:fixed(.574,1.44,.314),lidAngle:1-ease(u,.25,.71),closeHand:hold(u,.03,.25,.71,.96)}));
desk('compare_diff','So hai phiên bản',({u})=>({gazeX:.35-.7*hold(u,.27,.37,.66,.77),turn:.22-.44*hold(u,.33,.53,.73,.97),R:mouse(),lean:.45,squint:.78,pitch:.15+.15*u}));
desk('task_done','Phủi tay xong việc',({u})=>({L:wrist(-.49,.43,.59,-2.1,-.46),R:wrist(.49,.51,.52,-2.25,.42),lean:.31-.45*ease(u,.1,.41),grin:.75,asym:.92,pitch:nod(u,.51,.18)}));
desk('read_stack','Cúi sát xem lỗi',({u})=>({lean:.25+.62*ease(u,.08,.6),pitch:.22-.38*ease(u,.18,.62),gazeX:scan(u),squint:.63,asym:.61,R:mouse(-.03)}));
