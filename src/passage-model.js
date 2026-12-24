import * as THREE from 'three';
import SunCalc from 'suncalc';
import { globePoint } from './network-geo.js';
import { arcPoint } from './network-camera.js';
import { between,ease } from './night-journey.js';

// The clock shares the radar studies' units: five minutes, from 18:00 UTC on 4 September.
export const ORIGIN=Date.UTC(2018,8,4,18);
export const PASSAGE_START=-28,PASSAGE_END=210; // 15:40 on 4 September to 11:30 on the 5th
export const RADAR_CLOSES=126; // 04:30 UTC, as in A night in passage
export const timeAt=index=>new Date(ORIGIN+index*300000).toISOString();
export const indexAt=seconds=>(seconds*1000-ORIGIN)/300000;

// Authored viewing pace: study units per second. The empty early morning passes quickly.
const paces=[[-28,1.4],[-2,1.4],[4,1.15],[122,1.15],[130,4],[164,4],[171,1.3],[210,1.3]];
export function paceAt(index){
  const right=paces.findIndex(([at])=>at>=index);
  if(right<=0)return paces[right===0?0:paces.length-1][1];
  const [a,x]=paces[right-1],[b,y]=paces[right];
  return x+(y-x)*(index-a)/(b-a);
}
export const passageDuration=()=>{
  let seconds=0;for(let i=PASSAGE_START;i<PASSAGE_END;i+=.1)seconds+=.1/paceAt(i+.05);return seconds;
};

/**
 * Hansi at a moment. Between fixes up to two hours apart the light travels in a
 * straight line. Across a longer gap it holds the last recorded position and says so.
 */
export function birdAt({fixes,maxConnectionSeconds},index){
  const seconds=(ORIGIN+index*300000)/1000;
  let i=fixes.findIndex(([time])=>time>seconds)-1;
  if(i===-2)i=fixes.length-1; // At or after the final fix
  i=Math.max(0,i);
  const a=fixes[i],b=fixes[i+1];
  const connected=!b||b[0]-a[0]<=maxConnectionSeconds;
  const exact=seconds<=a[0]||!b;
  const f=connected&&!exact?(seconds-a[0])/(b[0]-a[0]):0;
  return {lon:a[1]+(f?(b[1]-a[1])*f:0),lat:a[2]+(f?(b[2]-a[2])*f:0),fix:i,
    lastFix:a[0],recorded:connected||exact};
}

/** 0 while positions are being recorded, 1 inside a gap; it opens and closes over a few minutes. */
export function gapAt({fixes,maxConnectionSeconds},index){
  let gap=0;
  for(let i=1;i<fixes.length;i++)if(fixes[i][0]-fixes[i-1][0]>maxConnectionSeconds)
    gap=Math.max(gap,between(index,indexAt(fixes[i-1][0]),indexAt(fixes[i-1][0])+3)*(1-between(index,indexAt(fixes[i][0]),indexAt(fixes[i][0])+1.5)));
  return gap;
}

export function passagePresentation(index){
  return {neighbours:between(index,20,32),sea:between(index,44,62),threads:between(index,60,78),
    exaggeration:12-8*between(index,24,54),
    // Fade in after the first radar profile, and out as this study's window closes.
    islandGain:2,
    // Closer views cross fewer layers of the field; lift the shared exposure with the camera's descent.
    gain:1.1+2.1*between(index,80,96),
    light:between(index,0,6)*(1-between(index,RADAR_CLOSES-6,RADAR_CLOSES))};
}

// How much of the day's brighter land and sky to show, from the sun's own position.
export function skyAt(index){
  const {altitude}=SunCalc.getPosition(new Date(timeAt(index)),45.62,5.24),degrees=altitude*180/Math.PI;
  return {day:ease((degrees+3)/18),dusk:ease((degrees+12)/10)*(1-ease((degrees-1)/11))};
}

// Looking north-east, so the stork comes towards us and the night begins behind it.
const shots=[
  [-28,[45.2,5.0,80],[46.0,5.9,5]],
  [0,[44.95,4.55,80],[45.65,5.3,5]],
  [14,[44.6,4.2,170],[46.5,6.9,0]],
  [28,[43.8,4.0,340],[46.9,7.4,0]],
  [52,[43.0,5.2,900],[48.2,6.4,0]],
  [68,[43.0,4.9,950],[48,5.9,0]],
  [92,[44.65,4.2,125],[45.8,5.45,5]],
  [120,[44.8,4.4,105],[45.72,5.36,5]],
  [172,[44.95,4.55,85],[45.6,5.2,5]],
  [190,[44.1,4.2,150],[45.3,5.0,5]],
  [210,[42.2,3.9,620],[45.8,5.3,0]],
].map(([index,eye,target])=>({index,position:new THREE.Vector3(...globePoint(...eye)),target:new THREE.Vector3(...globePoint(...target))}));
export function passagePose(index){
  const bounded=Math.max(PASSAGE_START,Math.min(PASSAGE_END,index));
  const right=Math.max(1,shots.findIndex(s=>s.index>=bounded)),a=shots[right-1],b=shots[right];
  const t=between(bounded,a.index,b.index);
  return {position:arcPoint(a.position,b.position,t),target:arcPoint(a.target,b.target,t)};
}

// `view` is the pose held through a chapter when the viewer prefers reduced motion.
export const chapters=[
  {from:PASSAGE_START,view:0,name:'Late afternoon',line:'One bird, still travelling.',detail:'Hansi, a tagged white stork, south-west from Switzerland.'},
  {from:0,view:14,name:'Dusk',line:'Hansi stops.',detail:'East of Lyon, 277 km from where the day began.'},
  {from:20,view:52,name:'The sky fills',line:'The sky begins to fill.',detail:'Thirty-seven radars, sharing one night.'},
  {from:58,view:68,name:'A sea',line:'A sea of movement.',detail:'An estimated field between the radars.'},
  {from:86,view:120,name:'The still point',line:'Hansi stays.',detail:'Birds without names cross the sky.'},
  {from:120,view:172,name:'Morning',line:'The light thins.',detail:'The radar window closes at 04:30 UTC.'},
  {from:172,view:210,name:'Day',line:'Hansi goes on.',detail:'South, along the Rhône.'},
];
export const chapterAt=index=>chapters.findLast(c=>index>=c.from)??chapters[0];

// Authored orchestration, not a sonification: the night thins around the still point.
export function passageSound(index){
  const p=passagePresentation(index),still=between(index,80,96);
  return {name:chapterAt(index).name,mix:{
    sustained:.7+.3*p.light,
    passing:p.neighbours*p.light*(1-.6*still),
    twinkles:p.threads*p.light*(1-.35*still),cloud:0,
  }};
}
