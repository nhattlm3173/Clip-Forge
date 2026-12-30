import {T} from '../shapes.js';

// Blur the room separately so strands, fingers and notification text stay crisp.
export function softFocus(renderer){
  const {x:w,y:h}=renderer.getDrawingBufferSize(new T.Vector2());
  const a=new T.WebGLRenderTarget(w/2,h/2),b=new T.WebGLRenderTarget(w/2,h/2);
  const pass=new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const material=new T.ShaderMaterial({
    uniforms:{picture:{value:a.texture},delta:{value:new T.Vector2()}},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D picture;uniform vec2 delta;varying vec2 v;
      void main(){
        vec3 col=vec3(0.);float sum=0.;
        for(int i=-8;i<=8;i++){
          float k=float(i),weight=exp(-k*k*.055);
          col+=weight*texture2D(picture,v+delta*k).rgb;sum+=weight;
        }
        gl_FragColor=vec4(col/sum,1.);
      }`
  });
  pass.add(new T.Mesh(new T.PlaneGeometry(2,2),material));
  return (scene,camera)=>{
    const set=scene.userData.set;
    const r=Math.max(.2,camera.zoom-.62)*.53;
    renderer.setRenderTarget(a);
    renderer.render(set,camera);
    material.uniforms.picture.value=a.texture;
    material.uniforms.delta.value.set(r/w,0);
    renderer.setRenderTarget(b);renderer.render(pass,ortho);
    material.uniforms.picture.value=b.texture;
    material.uniforms.delta.value.set(0,r/h);
    renderer.setRenderTarget(a);renderer.render(pass,ortho);
    renderer.setRenderTarget(null);
    scene.background=a.texture;
  };
}
