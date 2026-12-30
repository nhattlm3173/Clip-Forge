import { T } from '../shapes.js';

const vec = (x, y, z) => new T.Vector3(x, y, z);

function boneRotation(segment, rest, amount) {
  const y = segment.clone().normalize().negate();
  const x = vec(1, 0, 0).applyQuaternion(rest).lerp(vec(1, .04, -.1), amount);
  x.addScaledVector(y, -x.dot(y));
  if (x.lengthSq() < .001) {
    x.set(0, 0, 1).addScaledVector(y, -y.z);
  }
  x.normalize();
  const z = x.clone().cross(y);
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
}

function blendHand(from, toward, weight) {
  // The authored target keeps its quaternion sign through the motion. Preserve that
  // direction even when the path straddles 180 degrees during a raised-hand pose.
  if(from.dot(toward) < -.97) return from.slerp(toward,weight);
  return from.set(
    T.MathUtils.lerp(from.x,toward.x,weight),T.MathUtils.lerp(from.y,toward.y,weight),
    T.MathUtils.lerp(from.z,toward.z,weight),T.MathUtils.lerp(from.w,toward.w,weight),
  ).normalize();
}

export function handSolver(rig) {
  const { body, arms, elbows, hands } = rig;
  return (side, target, orientation, weight) => {
    const upper = arms[side], forearm = elbows[side], hand = hands[side];
    const currentHand = body.worldToLocal(hand.getWorldPosition(new T.Vector3()));
    const currentElbow = body.worldToLocal(forearm.getWorldPosition(new T.Vector3()));
    const currentOrientation = upper.quaternion.clone().multiply(forearm.quaternion).multiply(hand.quaternion);
    const shoulder = upper.position;
    const reach = currentHand.lerp(target, weight).sub(shoulder);
    const upperLength = forearm.position.length(), lowerLength = hand.position.length();
    const length = T.MathUtils.clamp(reach.length(), Math.abs(upperLength - lowerLength) + .012, upperLength + lowerLength - .004);
    const axis = reach.normalize();
    const sign = side === 0 ? -1 : 1;
    const height = T.MathUtils.smoothstep(target.y, .69, 1.24);
    const preferred = vec(sign*.56, -.73, -.46).lerp(vec(sign*.73, -.26, .47), height);
    if (rig.station.desk.visible) {
      const lean = T.MathUtils.smoothstep(body.rotation.x, .23, .69);
      preferred.lerp(vec(sign*.89, .08, .19), lean);
    }
    const elbowPole = currentElbow.sub(shoulder);
    elbowPole.addScaledVector(axis, -elbowPole.dot(axis)).normalize();
    preferred.addScaledVector(axis, -preferred.dot(axis)).normalize();
    const reference = vec(.74*sign,.18,-.62);
    reference.addScaledVector(axis,-reference.dot(axis)).normalize();
    const transverse = axis.clone().cross(reference);
    const startAngle = Math.atan2(elbowPole.dot(transverse),elbowPole.dot(reference));
    const endAngle = Math.atan2(preferred.dot(transverse),preferred.dot(reference));
    const angle = T.MathUtils.lerp(startAngle,endAngle,weight);
    elbowPole.copy(reference).multiplyScalar(Math.cos(angle)).addScaledVector(transverse,Math.sin(angle));
    const along = (length*length + upperLength*upperLength - lowerLength*lowerLength)/(2*length);
    const elbowOffset = elbowPole.multiplyScalar(Math.sqrt(Math.max(0, upperLength*upperLength - along*along)))
      .addScaledVector(axis, along);
    const wristOffset = axis.multiplyScalar(length).sub(elbowOffset);
    const currentForearm = upper.quaternion.clone().multiply(forearm.quaternion);
    const upperPose = boneRotation(elbowOffset, upper.quaternion, weight);
    const forearmPose = boneRotation(wristOffset, currentForearm, weight);
    upper.quaternion.copy(upperPose);
    forearm.quaternion.copy(upperPose.clone().invert().multiply(forearmPose));
    hand.quaternion.copy(forearmPose.invert().multiply(blendHand(currentOrientation,orientation,weight)));
  };
}
