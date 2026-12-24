import './site-shell.js';
import * as THREE from 'three';
import '@motionstudies/web/tokens.css';
import './network.css';
import './study-ui.css';
import './night.css';
import './passage.css';
import network from '../data/processed/network-night.json';
import hansi from '../data/processed/hansi-september-4.json';
import { sampleFrame } from './interpolation.js';
import { frameMean } from './network-geo.js';
import { arcPoint } from './network-camera.js';
import { createContinentScene } from './continent-scene.js';
import { createNightField } from './night-field.js';
import { withinNightGap } from './night-data.js';
import { ease } from './night-journey.js';
import { installPlaybackKeyboard } from './playback-keyboard.js';
import { installStudyDialog } from './study-ui.js';
import { publishSoundScene } from './sound-scene.js';
import { createBird } from './passage-bird.js';
import { PASSAGE_START,PASSAGE_END,RADAR_CLOSES,chapterAt,chapters,paceAt,passageDuration,passagePose,passagePresentation,passageSound,skyAt,timeAt } from './passage-model.js';

const $=id=>document.getElementById(id);
const minutes=Math.round(passageDuration()/60);
$('night-app').innerHTML=`
<header><a class="identity" href="/">ZUGUNRUHE<span>DUSK TO MORNING</span></a><span class="header-place">4–5 September 2018</span><nav class="site-navigation" aria-label="Studies"><a href="./night.html">Night</a><a href="./migration.html">Journeys</a></nav></header>
<main><div id="world"></div><div id="bird" class="bird-label" hidden><strong>Hansi</strong><span id="bird-state"></span></div>
<div class="title"><span class="eyebrow" id="chapter">DUSK TO MORNING</span><h1 id="view-title">One bird, then a multitude.</h1><p id="view-subtitle">A stork settles for the night, and the sky above it begins to move.<br>Press play to begin.</p></div>
<div class="night-actions"><button id="continue" hidden>Continue journey</button><button id="controls-button">Chapters</button></div>
<div id="graphics-error" hidden>The 3D view needs WebGL. Try reloading in a browser with graphics support.</div></main>
<footer><div class="playback"><button id="play" aria-label="Play" disabled>▶</button><div class="timeline"><div class="timeline-head"><span id="status">Ready · ${minutes} minutes</span><strong id="time-label"></strong></div><input type="range" id="clock" aria-label="Study time" min="${PASSAGE_START}" max="${PASSAGE_END}" step=".01" value="${PASSAGE_START}" disabled><div class="ticks"><span>4 Sep · 15:40</span><span>5 Sep · 11:30</span></div></div></div><div class="footnote"><span id="evidence"></span><span>Drag to explore · pinch to zoom · Space to pause</span></div></footer>
<section id="night-controls" hidden><button id="close-controls" aria-label="Close chapters">×</button><h2>From dusk to morning.</h2><p>Drag to turn the scene. Pinch to move closer. Exploring pauses the journey; Continue journey brings you back.</p>
<div class="night-chapters passage-chapters" aria-label="Visit a chapter">${chapters.map(c=>`<button data-time="${c.from}">${c.name}</button>`).join('')}</div>
<button id="restart">Begin again</button><button id="night-notes">About this journey ↗</button></section>
<section id="notes" hidden><button id="close-notes" aria-label="Close study notes">×</button><h2>One stork, thirty-seven radars.</h2>
<p>Two separate records share these hours. Hansi is a white stork whose tag recorded its position. The radars estimate how many birds pass overhead, how high and how fast, but not which species they are. Nothing here says the two are connected. They were simply under, and in, the same sky.</p>
<p>Each small gold point is a recorded position. Between points up to two hours apart, the light travels in a straight line that was not recorded. No position is available from 20:00 to 02:00 UTC. The light opens into a dashed ring for those hours, and closes at the next recorded position, which is the same place.</p>
<p>The night uses the same radar profiles, estimate between stations and flowing threads as <a href="./night.html">A night in passage</a>. The threads are tracers through estimated velocities, not individual birds. A widespread gap from 00:45 to 00:55 UTC is interpolated. The field fades from 04:00 to 04:30 UTC, where this study’s radar window closes. That fade is authored; it is not a measurement of birds landing.</p>
<p>The camera, chapter breaks and pace are artistic choices. Playback hurries through the early morning, when Hansi is still and there is no radar to show. Terrain relief is ×8, and the bird’s height is not recorded. The optional sound is composed around the chapters and does not measure the birds.</p>
<p>With reduced motion enabled, the view holds still within each chapter and changes between them. Space/P plays or pauses; arrows move five minutes; Shift + arrows thirty minutes; Home/End visit the endpoints.</p>
<p>Stork: Fiedler et al. (2019), LifeTrack White Stork SW Germany, <a href="https://doi.org/10.5441/001/1.ck04mn78">Movebank Data Repository</a>, CC0, through the moveVis subset. Bird profiles: Nussbaumer et al., <a href="https://doi.org/10.5281/zenodo.4587338">Vertical profiles time series of bird density and flight speed vector</a>, version 3, CC BY 4.0. Terrain: <a href="https://registry.opendata.aws/terrain-tiles/">Mapzen Terrain Tiles</a>. Europe terrain produced using Copernicus data and information funded by the European Union — EU-DEM layers; SRTM and GMTED2010 courtesy of the U.S. Geological Survey; Austria terrain © offene Daten Österreichs; Norway terrain © Kartverket; UK terrain © Environment Agency copyright and/or database right 2015. Coastlines and water: Natural Earth.</p></section>`;

const sky=new THREE.Color(),daySky=new THREE.Color('#3d5563'),duskSky=new THREE.Color('#4a2c2a');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
let scene,bird,index=PASSAGE_START,playing=false,guided=true,started=false,returning=null,lastIndex=null;
// Keep the pressed play button's text node: replacing it can discard a pending click in WebKit.
const setText=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value;};
const guidedPose=()=>passagePose(reducedMotion?chapterAt(index).view:index);

function placeLabel(p){
  const label=$('bird'),{clientWidth:w,clientHeight:h}=$('world');
  label.hidden=p.z>1||Math.abs(p.x)>.96||Math.abs(p.y)>.94;
  label.style.transform=`translate(${((p.x*.5+.5)*w).toFixed(1)}px,${((-p.y*.5+.5)*h).toFixed(1)}px)`;
}
function createField(three,landscape){
  const field=createNightField(three,landscape,{presentation:passagePresentation});
  landscape.dayGain.value=2.4;
  bird=createBird(three,landscape,hansi,placeLabel);
  return {...field,setIndex(value){field.setIndex(value);showBird(bird.setIndex(value));}};
}
const clockTime=seconds=>new Date(seconds*1000).toISOString().slice(11,16);
function showBird(state){
  setText('bird-state',state.recorded?`recorded ${clockTime(state.lastFix)}`:`no position since ${clockTime(state.lastFix)}`);
}
function evidence(frames){
  if(index<0)return 'One tagged stork · recorded positions';
  if(index>=RADAR_CLOSES)return 'One tagged stork · recorded positions · radar window closed';
  const count=frames.filter(f=>frameMean(f)!==null).length;
  if(withinNightGap(index))return 'Estimated field · temporal interpolation';
  return index<20?'Memmingen · processed radar estimates':`${count}/37 complete radar profiles · ${index<44?'separate observations':'estimated field'}`;
}
function setMoment(){
  if(index===lastIndex)return;lastIndex=index;
  const time=timeAt(index),frames=network.stations.map(s=>sampleFrame(s.frames,index));
  // The radar clock starts later than the stork's; the sun follows the real time.
  if(scene){
    const {day,dusk}=skyAt(index);
    scene.renderer.setClearColor(sky.set('#050610').lerp(daySky,day).lerp(duskSky,dusk*.7));
    scene.setGain(passagePresentation(index).gain);
  }
  scene?.setFrames([{...frames[0],time}],index);
  publishSoundScene(passageSound(index));
  $('time-label').innerHTML=`${time.slice(11,16)} <small>UTC</small>`;
  const chapter=chapterAt(index);
  if(started){setText('chapter',chapter.name.toUpperCase());setText('view-title',chapter.line);setText('view-subtitle',chapter.detail);}
  setText('evidence',evidence(frames));
}
function updateUI(){
  setText('play',playing?'Ⅱ':'▶');
  const label=playing?'Pause':'Play';
  if($('play').getAttribute('aria-label')!==label)$('play').setAttribute('aria-label',label);
  if(Number($('clock').value)!==index)$('clock').value=index;
  $('clock').setAttribute('aria-valuetext',`${timeAt(index).slice(11,16)} UTC, ${chapterAt(index).name}`);
  $('continue').hidden=guided||index===PASSAGE_END;
  setText('status',returning?'Returning to the journey':!guided?'Exploring · time paused':index===PASSAGE_END?'End · play to begin again':playing?chapterAt(index).name:started?'Paused':`Ready · ${minutes} minutes`);
}
function interrupt(){if(!scene)return;playing=false;guided=false;returning=null;scene.releaseCamera();updateUI();}
function pause(){playing=false;if(returning){returning=null;guided=false;scene?.releaseCamera();}updateUI();}
function seek(value){
  if(!scene)return;
  index=Math.max(PASSAGE_START,Math.min(PASSAGE_END,value));playing=false;started=true;guided=true;returning=null;
  scene.driveCamera(guidedPose());lastIndex=null;setMoment();updateUI();
}
function resume(){
  if(!scene)return;
  if(index>=PASSAGE_END)seek(PASSAGE_START);
  started=true;
  if(guided||reducedMotion)playing=true;
  else returning={from:scene.cameraPose(),to:guidedPose(),elapsed:0};
  guided=true;lastIndex=null;setMoment();updateUI();
}

try{
  scene=createContinentScene($('world'),network.stations,()=>{},createField,{onInteract:interrupt,renderOnChange:true});
  scene.setPalette('boreal',true);scene.driveCamera(guidedPose());
  scene.renderer.domElement.setAttribute('aria-label','A stork flies south-west to its roost east of Lyon. Radar estimates of migrating birds light up across Western Europe above it, then fade before it leaves in the morning. Drag to pause and explore; pinch to zoom.');
  $('play').disabled=false;$('clock').disabled=false;
}catch(error){$('graphics-error').hidden=false;console.error(error);}

const controls=installStudyDialog($('night-controls'),$('controls-button'),$('close-controls'));
const notes=installStudyDialog($('notes'),$('night-notes'),$('close-notes'));
$('controls-button').addEventListener('click',()=>{pause();controls(true);});
$('close-controls').addEventListener('click',()=>controls(false));
$('night-notes').addEventListener('click',()=>notes(true));$('close-notes').addEventListener('click',()=>notes(false));
$('play').addEventListener('click',()=>{if(playing||returning)pause();else resume();});
$('continue').addEventListener('click',resume);
$('clock').addEventListener('input',event=>seek(Number(event.target.value)));
$('restart').addEventListener('click',()=>{controls(false);seek(PASSAGE_START);resume();});
for(const button of document.querySelectorAll('[data-time]'))button.addEventListener('click',()=>{controls(false);seek(Number(button.dataset.time));});
installPlaybackKeyboard({timeline:$('clock'),play:$('play')});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!document.querySelector('dialog[open]'))interrupt();});

setMoment();updateUI();
let previous=performance.now();
function draw(now){
  const elapsed=Math.max(0,(now-previous)/1000),dt=Math.min(.1,elapsed);previous=now;
  if(scene&&!document.querySelector('dialog[open]')){
    if(returning){
      returning.elapsed+=elapsed;const t=ease(returning.elapsed/2.4);
      scene.driveCamera({position:arcPoint(returning.from.position,returning.to.position,t),target:arcPoint(returning.from.target,returning.to.target,t)});
      if(t>=1){returning=null;playing=true;}
    }else{
      if(playing){index=Math.min(PASSAGE_END,index+dt*paceAt(index));if(index===PASSAGE_END)playing=false;setMoment();}
      if(guided)scene.driveCamera(guidedPose());
    }
    scene.draw(dt,playing);updateUI();
  }
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
