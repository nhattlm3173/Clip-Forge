import {section,hold,ease,hit,nod,glance,speak} from './score.js';
const {sin,cos,PI}=Math;
const face=section('reaction','Mặt tỉnh & phản ứng',{reaction:true,gesture:true,camera:'portrait',seconds:2.25});
face('boss_appears','Sếp đi ngang',({u})=>{
  const alert=ease(u,.09,.2),recover=ease(u,.4,.71);
  return {...glance(u,-1,.07,.51),pitch:-.13*alert+.18*recover,lean:-.18*alert+.32*recover,
    eye:1+.27*alert-.25*recover,eyebrow:.047*alert-.03*recover,lid:hit(u,.37,.034),
    gazeX:-.51*alert+.55*recover,turn:-.55*ease(u,.17,.38)+.56*recover,grin:.33*recover};
});
face('blank_stare','Nhìn vào hư vô',({u})=>({pitch:.06,turn:.14*(1-ease(u,.07,.32)),squint:.82,gazeY:-.04,lid:hit(u,.79,.043),smile:.31}));
face('camera_look','Nhìn thẳng khán giả',({u})=>{
  const t=1-ease(u,.25,.61);
  return {turn:-.48*t,gazeX:-.3*(1-ease(u,.12,.2)),pitch:.19*t,asym:.67*(1-t),grin:-.27*(1-t),lid:hit(u,.78,.04)};
});
face('slow_blink','Chớp mắt bất lực',({u})=>({lid:hold(u,.19,.34,.56,.71),pitch:.13*hit(u,.52,.22),lean:.09*ease(u,.46,.87),smile:.12}));
face('raised_brow','Nhướng một bên mày',({u})=>({asym:1.6*ease(u,.19,.34),tilt:-.12*ease(u,.25,.52),squint:.85,eyebrow:.012,grin:-.29}));
face('eye_roll','Đảo mắt ngán ngẩm',({u})=>({gazeX:.43*sin(PI*2*hold(u,.1,.73,1,1.2)),gazeY:.41*hold(u,.13,.3,.56,.76),pitch:-.14*hold(u,.21,.54,.69,.9),lid:hit(u,.78,.05),smile:0}));
face('forced_grin','Bật cười xã giao',({u})=>({grin:1.06*hold(u,.17,.28,.7,.78),squint:1-.31*hold(u,.2,.31,.71,.79),asym:.5,pitch:nod(u,.39,.13),gazeX:.17}));
face('smile_fades','Tắt nụ cười',({u})=>({grin:.9-1.3*ease(u,.32,.45),squint:.72+.35*ease(u,.25,.37),mouth:.31*(1-ease(u,.4,.55)),eyebrow:.031*ease(u,.29,.4)}));
face('delayed_realization','Ba giây sau mới hiểu',({u})=>({eye:1+.25*ease(u,.6,.7),pitch:.16-.34*ease(u,.64,.83),mouth:.53*ease(u,.68,.79),eyebrow:.041*ease(u,.61,.71),gazeY:-.19+.29*ease(u,.56,.62),lid:hit(u,.44,.04)}),{seconds:3.6});
face('silent_scream','Gào trong im lặng',({u})=>({squint:1-.96*ease(u,.24,.4),mouth:1.45*hold(u,.27,.48,.82,.97),pitch:-.43*hold(u,.24,.53,.81,1),brow:-.45,lean:-.13*ease(u,.25,.51)}));
face('hold_laugh','Cố nhịn cười',({u,phase})=>({grin:.34+.38*hold(u),asym:.9,squint:.67,lean:.085*hold(u)*sin(phase*3.1),pitch:.2*ease(u,.37,.68),lid:hit(u,.61,.13)}));
face('guilty_glance','Liếc xem ai thấy',({u})=>({gazeX:-.49+.98*ease(u,.41,.49),turn:-.29+.56*ease(u,.47,.68),pitch:.17,asym:.4,grin:.22,lid:hit(u,.38,.035)}));
face('read_twice','Đọc lại từng chữ',({u})=>({gazeX:-.3+.65*(ease(u,0,.4)-ease(u,.43,.49)+ease(u,.52,.94)),squint:1-.39*ease(u,.43,.72),pitch:.19,lean:.42*ease(u,.4,.68),asym:.73}));
face('tiny_victory','Đắc ý rất nhẹ',({u})=>({pitch:nod(u,.5,.24)-.09,grin:.77*ease(u,.2,.46),asym:1.1,squint:.71,tilt:.064}));
face('plot_twist','Ủa khoan đã',({u})=>({turn:.22*hit(u,.34,.15)-.28*ease(u,.47,.68),lean:-.31*ease(u,.39,.54),gazeX:-.3*ease(u,.34,.38),mouth:.41*ease(u,.43,.55),eye:1.19}));
face('swallow','Nuốt khan',({u})=>({pitch:-.14*hit(u,.43)+.081*hit(u,.58),lid:hit(u,.44,.072),grin:-.42,gazeY:-.09,eyebrow:.025,throat:hit(u,.5,.064)}));
face('smug','Cười biết hết rồi',({u})=>({turn:-.25*ease(u,.2,.63),gazeX:.17,grin:.66,asym:1.5,pitch:-.18*ease(u,.29,.68),squint:.76}));
face('panic_scan','Tìm lối thoát',({u})=>({gazeX:.46-.94*ease(u,.22,.28)+.93*ease(u,.57,.63),turn:.31-.72*ease(u,.28,.43)+.81*ease(u,.63,.79),eye:1.22,eyebrow:.048,mouth:.38}));
face('dont_cry','Kìm nước mắt',({u})=>({gazeY:.31*ease(u,.25,.4),pitch:-.3*ease(u,.35,.6),brow:-.54,grin:-.57,lid:hit(u,.32,.04)+hit(u,.7,.06)}));
face('suspicious','Hình như có gì sai',({u})=>({...glance(u,1,.19,.26),squint:1-.44*ease(u,.26,.59),lean:.31*ease(u,.43,.76),asym:1.1,brow:.26}));
face('deflate','Hết sạch năng lượng',({u})=>({lean:.37*ease(u,.21,.63),pitch:.54*ease(u,.16,.54),gazeY:-.18,grin:-.34,squint:.51,mouth:.41*hit(u,.48,.2),resign:ease(u,.22,.73)}));
face('flinch','Giật mình rồi trấn tĩnh',({u})=>({lean:-.36*hit(u,.22,.11),pitch:-.19*hit(u,.2),lid:hit(u,.17,.046),eye:1+.3*hit(u,.38,.17),mouth:.7*hit(u,.32,.17)}));
face('polite_nod','Gật lấy lệ',({u})=>({grin:.32,pitch:nod(u,.26,.22)+nod(u,.58,.15),gazeX:.14,lid:hit(u,.28,.036),asym:.4}));
face('nope','Lắc đầu dứt khoát',({u})=>({turn:.32*sin(u*PI*5)*hold(u,.07,.2,.69,.97),squint:.74,brow:.27,grin:-.21}));
face('sour_face','Nhăn mặt vì chua',({u})=>({lid:.93*hold(u),tilt:.21*hold(u),grin:-.81*hold(u),mouth:.39*ease(u,.58,.82),brow:.48,lean:-.24*hit(u,.36,.21)}));
face('math_face','Nhẩm tiền trong đầu',({u,phase})=>({gazeX:.23*sin(phase*.73),gazeY:.3,pitch:-.17,turn:-.16,asym:1.22,mouth:.22*Math.abs(sin(phase*2))*hold(u)}));
face('zoning_out','Hồn lìa khỏi cuộc họp',({u})=>({pitch:.24*ease(u,.1,.94),gazeX:-.14-.22*ease(u,.21,.52),squint:1-.52*ease(u,.1,.89),mouth:.44*ease(u,.36,.9),tilt:-.14*ease(u,.33,.92)}));
face('pretend_ok','Vẫn ổn mà',({u})=>({grin:-.27+.87*ease(u,.5,.75),pitch:nod(u,.79,.15),lid:hold(u,.2,.35,.47,.57),asym:.68,lean:.12-.27*ease(u,.39,.73)}));
face('embarrassed','Cười trừ cúi mặt',({u})=>({grin:.77,tilt:-.18,pitch:.49*ease(u,.18,.54),gazeX:.38*(1-ease(u,.39,.5)),gazeY:-.17,eyebrow:.017,squint:.66}));
face('listen_doubt','Nghe mà không tin',({u})=>({turn:.27,tilt:.25*ease(u,.15,.42),gazeX:-.19,asym:1.4,mouth:.28*hit(u,.59,.11),grin:-.2,lean:.27*ease(u,.18,.69)}));
face('caught_lying','Đứng hình vì nói hớ',({u,phase})=>({mouth:speak(u,phase)*(1-ease(u,.31,.37)),eye:.83+.37*ease(u,.35,.45),turn:.16*(1-ease(u,.45,.75)),lid:hit(u,.81,.05),eyebrow:.027*ease(u,.35,.47)}));
face('relief','Thở phào',({u})=>({lean:-.18*hit(u,.28,.2)+.2*ease(u,.39,.78),mouth:.54*hit(u,.53,.18),lid:hold(u,.25,.37,.57,.72),grin:.45*ease(u,.56,.92),pitch:.17*ease(u,.34,.71)}));
face('brain_freeze','Đang tải câu trả lời',({u})=>({mouth:.31,pitch:-.08,gazeX:.34*(1-ease(u,.7,.8)),gazeY:.19,lid:hit(u,.52,.045)+hit(u,.64,.038),asym:.82}));
face('nervous_answer','Trả lời lắp bắp',({u,phase})=>({mouth:speak(u,phase)*(1-hold(u,.26,.3,.5,.56)),gazeX:.29*hold(u),grin:.24,pitch:nod(u,.19)+nod(u,.72),brow:-.31,eyebrow:.023}));
face('micro_sleep','Gật gù tỉnh lại',({u})=>({lid:hold(u,.08,.36,.61,.68),pitch:.56*hold(u,.11,.6,.62,.75)-.15*hit(u,.76),lean:.21*hold(u,.09,.57,.64,.86),eye:1+.25*hit(u,.79)}));
face('watch_clock','Liếc đồng hồ treo tường',({u})=>({gazeY:.39*hold(u,.06,.14,.62,.71),gazeX:.43*hold(u,.06,.15,.64,.73),turn:.36*hold(u,.16,.4,.7,.94),pitch:-.26*hold(u,.14,.36,.73,.98),grin:-.23}));
