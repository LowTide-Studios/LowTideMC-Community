const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {getSnapshot,matchingTopic}=require('../docs/site.js');
const now=Date.parse('2026-12-25T17:00:00Z');
const checkedAt='2026-12-25T16:00:00Z';
test('default status cannot invent a live server',()=>{
  assert.deepEqual(getSnapshot({availability:'online',address:'play.example.org'},now),{
    tone:'unknown',label:'Not verified',details:'An up-to-date server snapshot has not been published. Ask the community before connecting.',edition:'Not confirmed',version:'Not confirmed',address:null
  });
});
test('fresh owner snapshot makes timing and connection status explicit',()=>{
  const s=getSnapshot({availability:'online',checkedAt,address:'play.example.org:25565',edition:'Java Edition',version:'1.21.11'},now);
  assert.equal(s.label,'Online in last check');assert.match(s.details,/snapshot, not live status/);assert.equal(s.address,'play.example.org:25565');
  assert.equal(s.edition,'Java Edition');assert.equal(s.version,'1.21.11');
});
test('stale or future status never enables address copy',()=>{
  for(const date of ['2026-12-24T16:00:00Z','2026-12-25T18:00:00Z','nonsense']){
    const s=getSnapshot({availability:'online',checkedAt:date,address:'play.example.org'},now);assert.equal(s.address,null);assert.notEqual(s.tone,'online');
  }
});
test('rejects injection, invalid ports and common private or loopback addresses',()=>{
  for(const address of ['https://example.org','<img src=x>','user@example.org','game.example.org:0','play.example.org:99999','localhost','127.0.0.1','10.0.0.1','172.18.0.1','192.168.1.1','home.internal','999.1.1.1']){
    assert.equal(getSnapshot({checkedAt,address},now).address,null,address);
  }
});
test('topic search is case-insensitive and supports clearing',()=>{assert.equal(matchingTopic('help build showcase',' BUILD '),true);assert.equal(matchingTopic('help','event'),false);assert.equal(matchingTopic('help',''),true);});
test('public page includes valid local assets, sections and safe official links',()=>{
  const root=path.join(__dirname,'../docs');
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  for(const file of ['style.css','site.js','server-status.js'])assert.ok(fs.existsSync(path.join(root,file)));
  for(const id of ['main','server','community','getting-started'])assert.ok(html.includes(`id="${id}"`));
  for(const href of Array.from(html.matchAll(/href="([^"]+)"/g),x=>x[1])){
    if(href.startsWith('#'))assert.ok(html.includes(`id="${href.slice(1)}"`));
    else if(href.startsWith('https://'))assert.match(href,/^https:\/\/github\.com\/LowTide-Studios\/LowTideMC-Community(?:\/(?:discussions|issues))?$/);
  }
  assert.match(html,/Not verified/);assert.match(html,/id="copy-address" hidden/);assert.match(html,/aria-live="polite"/);
  const css=fs.readFileSync(path.join(root,'style.css'),'utf8');assert.match(css,/@media\(max-width:570px\)/);assert.match(css,/prefers-reduced-motion/);
});
