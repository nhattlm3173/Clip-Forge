import { GLTFLoader } from '../../node_modules/three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from '../../node_modules/three/examples/jsm/utils/SkeletonUtils.js';
import { T } from '../shapes.js';
import { character } from '../characters.js';
import { bendAt } from './geometry.js';
import { handSolver } from './arm-v2.js';

const digitNames = ['index', 'middle', 'ring', 'little'];
const asset = new URL('../../assets/nhat-v2.glb', import.meta.url);

function requirePart(parent, name) {
  const part = parent.getObjectByName(name);
  if (!part) throw new Error(`Model Nhật v2 thiếu ${name}`);
  return part;
}

function attach(template, name, target) {
  const part = clone(requirePart(template,name));
  part.position.set(0,0,0);
  part.traverse(node => {
    if (!node.isMesh) return;
    node.castShadow = true;
    node.receiveShadow = true;
  });
  target.add(part);
  return part;
}

function expressions(head) {
  const face = requirePart(head,'Face');
  face.receiveShadow = false;
  const seam = requirePart(head,'LipSeam');
  const well = requirePart(head,'MouthWell');
  const mouthY = well.position.y;
  const features = ['L','R'].map(tag => {
    const eye = requirePart(head,`Eye${tag}`);
    const look = requirePart(eye,`Look${tag}`);
    const brow = requirePart(head,`Brow${tag}`);
    return { eye, look, brow, browY:brow.position.y };
  });
  const morph = (name,value) => {
    face.morphTargetInfluences[face.morphTargetDictionary[name]] = value;
  };
  return ({ blink, openness, gazeX, gazeY, asym, raise, brow, open, smirk }) => {
    for (const [index, feature] of features.entries()) {
      const s = index === 0 ? -1 : 1;
      feature.eye.scale.y = Math.max(.035, (openness+.067*s*asym)*(1-blink));
      feature.look.position.x = T.MathUtils.clamp(gazeX*.039,-.025,.025);
      feature.look.position.y = T.MathUtils.clamp(gazeY*.043,-.012,.012);
      feature.brow.position.y = feature.browY + .66*raise + .009*s*asym;
      feature.brow.rotation.z = s*brow-.057*asym;
    }
    const jaw = T.MathUtils.clamp(open,0,1.16);
    const smile = T.MathUtils.clamp(smirk,-.58,1.05);
    morph('JawOpen',jaw);
    morph('Smile',smile);
    morph('Round',jaw*.32);
    seam.visible = jaw < .22;
    seam.position.y = .005*smile;
    well.visible = jaw > .05;
    well.position.y = mouthY-.021*jaw;
    well.scale.set(1-.10*jaw,.32+1.46*jaw,1);
  };
}

function fingerController(anchor, tag) {
  const source = requirePart(anchor,`HandMesh${tag}`);
  if (!source.isSkinnedMesh) throw new Error(`Thiếu bộ xương bàn tay ${tag}`);
  const inverseHand = anchor.getWorldQuaternion(new T.Quaternion()).invert();
  const plans = new Map(source.skeleton.bones.map(bone => {
    const rest = bone.quaternion.clone();
    const axes = bone.parent.getWorldQuaternion(new T.Quaternion()).premultiply(inverseHand).invert();
    return [bone.name.slice(2),{bone,rest,axes}];
  }));
  const flex = (name, angle, roll = 0) => {
    const {bone,rest,axes} = plans.get(name);
    const delta = new T.Quaternion().setFromEuler(new T.Euler(angle,roll,0,'YXZ'));
    delta.premultiply(axes).multiply(axes.clone().invert());
    bone.quaternion.copy(delta.multiply(rest));
  };
  return { flex, tips:digitNames.map(name => plans.get(name+'2').bone) };
}

function makeNhatV2(spec, model) {
  const rig = character(spec);
  rig.head.clear();
  rig.face = expressions(attach(model,'HeadAnchor',rig.head));
  rig.throat.visible = false;
  const {neck,shirt,collar,armSurfaces} = rig.appearance;
  for (const mesh of [neck,shirt,collar]) mesh.visible = false;
  const outfit = attach(model,'BodyAnchor',rig.body);
  const override = spec.color;
  let cloth;
  if (override) {
    const mesh = requirePart(outfit,'Shirt');
    cloth = mesh.material.clone();
    cloth.color.set(override);
    mesh.material = cloth;
  }
  const controllers = ['L','R'].map((tag,index) => {
    const {surface,sleeve,update} = armSurfaces[index];
    surface.visible = sleeve.visible = false;
    rig.skinUpdates = rig.skinUpdates.filter(candidate=>candidate!==update);
    const arm = attach(model,`ArmAnchor${tag}`,rig.arms[index]);
    if (cloth) requirePart(arm,`Sleeve${tag}`).material = cloth;
    const skin = requirePart(arm,`ArmSkin${tag}`);
    skin.geometry = skin.geometry.clone();
    rig.skinUpdates.push(bendAt(skin,rig.elbows[index],.21,rig.hands[index]));
    const hand = rig.hands[index];
    for (const child of hand.children) child.visible = false;
    return fingerController(attach(model,`HandAnchor${tag}`,hand),tag);
  });
  rig.solveHand = handSolver(rig);
  rig.fingerTips = controllers.map(controller=>controller.tips);
  rig.updateHandSkin = (cue, pose) => {
    for (const [index, control] of controllers.entries()) {
      const side = index===0?'L':'R';
      const digits = rig.digits[index];
      const holding = index===(cue.mirror?0:1)?Math.max(pose.phone,pose.cup,pose.bread):0;
      const deskWeight = pose[side+'desk']*pose[side+'weight'];
      for (const [j,name] of digitNames.entries()) {
        const base = T.MathUtils.clamp(-digits.fingers[j].rotation.x,-.13,.9);
        const joint = T.MathUtils.clamp(-digits.fingers[j].children[0].rotation.x-.17,0,1.19);
        const press = Math.max(0,pose[side+'press']*Math.cos(1.91*j))*deskWeight;
        const curl = T.MathUtils.lerp(base+.28*press,.52+.053*j,holding);
        const fold = T.MathUtils.lerp(joint+.28*press,.65+.036*j,holding);
        control.flex(name+'0',curl);
        control.flex(name+'1',fold);
        control.flex(name+'2',fold*.54);
      }
      control.flex('thumb0',.055+.39*holding,.18*(index===0?1:-1)*holding);
      control.flex('thumb1',.12+.41*holding);
    }
  };
  return rig;
}

let cachedLoad;
export async function loadNhatV2() {
  if (!cachedLoad) cachedLoad = new GLTFLoader().loadAsync(asset.href).catch(error => {
    cachedLoad = undefined;
    throw error;
  });
  const {scene} = await cachedLoad;
  return spec => spec.type==='nhat'?makeNhatV2(spec,scene):character(spec);
}
