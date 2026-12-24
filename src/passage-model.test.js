import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { cameraAltitude } from './network-geo.js';
import { PASSAGE_START,PASSAGE_END,RADAR_CLOSES,birdAt,chapterAt,gapAt,indexAt,paceAt,passageDuration,passagePose,passagePresentation,timeAt } from './passage-model.js';

const read=name=>JSON.parse(fs.readFileSync(new URL(`../data/processed/${name}.json`,import.meta.url)));
const hansi=read('hansi-september-4');

test('every prepared Hansi fix is an unchanged retained observation',()=>{
  const source=new Set(read('migration-storks').tracks.find(t=>t.name==='Hansi').fixes.map(f=>JSON.stringify(f)));
  assert(hansi.fixes.length>50);
  for(const fix of hansi.fixes)assert(source.has(JSON.stringify(fix)));
});
test('the light passes through each recorded position at its recorded time',()=>{
  for(const [time,lon,lat] of hansi.fixes){
    const bird=birdAt(hansi,indexAt(time));
    assert.equal(bird.lastFix,time);assert.equal(bird.recorded,true);
    assert(Math.abs(bird.lon-lon)<1e-9&&Math.abs(bird.lat-lat)<1e-9);
  }
});
test('a gap holds the last recorded position and is never presented as recorded',()=>{
  const at=clock=>indexAt(Date.parse(clock)/1000);
  const before=birdAt(hansi,at('2018-09-04T20:00:30Z')),inside=birdAt(hansi,at('2018-09-04T23:00:00Z'));
  assert.equal(inside.recorded,false);
  assert.deepEqual([inside.lon,inside.lat,inside.lastFix],[before.lon,before.lat,before.lastFix]);
  assert.equal(gapAt(hansi,at('2018-09-04T23:00:00Z')),1);
  assert.equal(gapAt(hansi,at('2018-09-04T17:15:00Z')),0);
  assert.equal(gapAt(hansi,at('2018-09-05T03:15:00Z')),0);
});
test('no radar light appears before its first profile or after the window closes',()=>{
  for(let i=PASSAGE_START;i<=PASSAGE_END;i+=.25){
    const p=passagePresentation(i);
    assert(p.light>=0&&p.light<=1);
    if(i<=0||i>=RADAR_CLOSES)assert.equal(p.light,0);
    assert(p.sea===0||p.neighbours===1);assert(p.threads===0||p.sea>.8);
  }
});
test('the camera travels continuously, clear of the exaggerated terrain',()=>{
  let previous=passagePose(PASSAGE_START);
  for(let i=PASSAGE_START;i<=PASSAGE_END;i+=.1){
    const pose=passagePose(i),distance=pose.position.distanceTo(pose.target);
    assert(cameraAltitude(pose.position.toArray())>60);assert(distance>=1&&distance<=40);
    assert(pose.position.distanceTo(previous.position)<.15);previous=pose;
  }
});
test('the pace always advances, for about three minutes, through named chapters',()=>{
  for(let i=PASSAGE_START;i<=PASSAGE_END;i+=.5)assert(paceAt(i)>0);
  assert(passageDuration()>150&&passageDuration()<210);
  assert.equal(timeAt(PASSAGE_START),'2018-09-04T15:40:00.000Z');assert.equal(timeAt(PASSAGE_END),'2018-09-05T11:30:00.000Z');
  assert.equal(chapterAt(PASSAGE_START).name,'Late afternoon');assert.equal(chapterAt(100).name,'The still point');assert.equal(chapterAt(PASSAGE_END).name,'Day');
});
