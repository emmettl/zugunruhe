// One stork across the night already prepared for the radar studies.
// Copies retained fixes unchanged; no position is added, moved or averaged.
import fs from 'node:fs';
const input=new URL('../data/processed/migration-storks.json',import.meta.url);
const output=new URL('../data/processed/hansi-september-4.json',import.meta.url);
const storks=JSON.parse(fs.readFileSync(input));
const from=Date.UTC(2018,8,4,5)/1000,to=Date.UTC(2018,8,5,18)/1000;
const track=storks.tracks.find(t=>t.name==='Hansi');
const fixes=track.fixes.filter(([time])=>time>=from&&time<=to);
fs.writeFileSync(output,JSON.stringify({
  name:track.name,species:storks.species,doi:storks.doi,license:storks.license,
  sourceCommit:storks.sourceCommit,maxConnectionSeconds:storks.maxConnectionSeconds,
  columns:['unixSecondsUTC','longitude','latitude'],fixes,
})+'\n');
console.log(`${fixes.length} retained fixes for ${track.name}`);
