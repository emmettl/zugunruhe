import * as THREE from 'three';
import { globePoint } from './network-geo.js';
import { birdAt,gapAt } from './passage-model.js';

function sprite(draw){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const context=canvas.getContext('2d');context.translate(64,64);draw(context);
  return new THREE.CanvasTexture(canvas);
}
const glow=sprite(context=>{
  const g=context.createRadialGradient(0,0,0,0,0,62);
  g.addColorStop(0,'rgba(255,246,226,1)');g.addColorStop(.09,'rgba(255,232,190,.95)');
  g.addColorStop(.2,'rgba(255,196,120,.34)');g.addColorStop(1,'rgba(255,170,90,0)');
  context.fillStyle=g;context.fillRect(-64,-64,128,128);
});
const ring=sprite(context=>{
  context.strokeStyle='rgba(255,220,170,.95)';context.lineWidth=5;context.setLineDash([11,9]);
  context.beginPath();context.arc(0,0,25,0,Math.PI*2);context.stroke();
});
const point=sprite(context=>{context.fillStyle='#fff';context.beginPath();context.arc(0,0,60,0,Math.PI*2);context.fill();});

/** One recorded stork: fixes stay as points, a moving light joins the connected ones. */
export function createBird(scene,landscape,track,onProject=()=>{}){
  const place=(lat,lon)=>new THREE.Vector3(...globePoint(lat,lon,landscape.heightAt(lat,lon)*landscape.relief.value+1.2));
  const {fixes}=track;
  const placed=fixes.map(([,lon,lat])=>place(lat,lon));

  const pointGeometry=new THREE.BufferGeometry().setFromPoints(placed);
  const points=new THREE.Points(pointGeometry,new THREE.PointsMaterial({map:point,color:'#ffd49a',size:4.5*Math.min(devicePixelRatio,1.7),sizeAttenuation:false,transparent:true,opacity:.75,depthTest:false,depthWrite:false}));
  // One extra vertex carries the line from the last fix to the travelling light.
  const linePositions=new THREE.BufferAttribute(new Float32Array((fixes.length+1)*3),3);
  const lineGeometry=new THREE.BufferGeometry();lineGeometry.setAttribute('position',linePositions);
  const line=new THREE.Line(lineGeometry,new THREE.LineBasicMaterial({color:'#f2bd7c',transparent:true,opacity:.55,depthTest:false,depthWrite:false}));
  const marker=(map,scale)=>{
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false,sizeAttenuation:false}));
    s.scale.setScalar(scale);return s;
  };
  const light=marker(glow,.12),open=marker(ring,.065);
  for(const [i,object] of [line,points,light,open].entries()){object.frustumCulled=false;object.renderOrder=5+i;scene.add(object);}
  const projected=new THREE.Vector3();
  line.onBeforeRender=(renderer,_,camera)=>onProject(projected.copy(light.position).project(camera));

  function setIndex(index){
    const bird=birdAt(track,index),here=place(bird.lat,bird.lon);
    light.position.copy(here);open.position.copy(here);
    const count=bird.fix+1;
    placed.slice(0,count).forEach((p,i)=>linePositions.setXYZ(i,...p));linePositions.setXYZ(count,...here);
    linePositions.needsUpdate=true;lineGeometry.setDrawRange(0,count+1);pointGeometry.setDrawRange(0,count);
    // The light opens into a dashed ring while nothing is recorded, and closes on the next fix.
    const gap=gapAt(track,index);
    light.material.opacity=1-.72*gap;open.material.opacity=gap;
    return bird;
  }
  return {setIndex};
}
