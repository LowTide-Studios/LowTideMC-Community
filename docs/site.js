(function(){
  'use strict';
  const day = 24 * 60 * 60 * 1000;
  // The public snapshot accepts only ordinary hostnames/IPv4 with optional port.
  function address(value){
    if(typeof value !== 'string' || value.length > 260 || /\s|[@/?#]/.test(value)) return null;
    const match = /^([a-z0-9.-]+)(?::(\d{1,5}))?$/i.exec(value);
    if(!match || !match[1].split('.').every(label=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))) return null;
    if(match[2] && (+match[2]<1 || +match[2]>65535)) return null;
    if(!match[1].includes('.')) return null;
    if(/^[0-9.]+$/.test(match[1])) {
      const octets=match[1].split('.').map(Number);
      if(octets.length!==4 || octets.some(x=>x<0||x>255)) return null;
      const [a,b]=octets;
      if(a===0 || a===10 || a===127 || a===169&&b===254 || a===172&&b>=16&&b<=31 || a===192&&b===168 || a===100&&b>=64&&b<=127 || a>=224) return null;
    }
    if(/\.(?:local|internal|localhost|test|invalid)$/i.test(match[1])) return null;
    return value;
  }
  function getSnapshot(raw, now=Date.now()){
    const status=raw&&typeof raw==='object'?raw:{};
    const stamp=typeof status.checkedAt==='string' && /^\d{4}-\d{2}-\d{2}T/.test(status.checkedAt) ? Date.parse(status.checkedAt):NaN;
    const verified=Number.isFinite(stamp)&&stamp<=now;
    const stale=verified&&now-stamp>day;
    const state=verified&&['online','offline','unknown'].includes(status.availability)?status.availability:'unknown';
    const tone=stale?'stale':state;
    const label=stale?'Snapshot outdated':state==='online'?'Online in last check':state==='offline'?'Offline in last check':'Not verified';
    const details=verified?`Manually checked ${new Date(stamp).toUTCString()}.${stale?' Ask the community for current availability.':' This is a snapshot, not live status.'}`:'An up-to-date server snapshot has not been published. Ask the community before connecting.';
    const edition=verified&&['Java Edition','Bedrock Edition'].includes(status.edition)?status.edition:'Not confirmed';
    const version=verified&&typeof status.version==='string'&&/^[a-zA-Z0-9. -]{1,40}$/.test(status.version)?status.version:'Not confirmed';
    return {tone,label,details,edition,version,address:verified&&!stale?address(status.address):null};
  }
  function matchingTopic(text, search){
    return String(text).toLowerCase().includes(String(search).trim().toLowerCase());
  }
  if(typeof module!=='undefined'&&module.exports) module.exports={getSnapshot,matchingTopic};
  if(typeof document==='undefined') return;
  const snapshot=getSnapshot(globalThis.lowTideServerStatus);
  const status=document.querySelector('.status');
  if(status) status.dataset.tone=snapshot.tone;
  const set=(id,text)=>{const el=document.getElementById(id);if(el) el.textContent=text;};
  set('status-label',snapshot.label);set('status-detail',snapshot.details);set('edition',snapshot.edition);set('version',snapshot.version);
  set('server-address',snapshot.address||'Not published');
  const copy=document.getElementById('copy-address');
  if(snapshot.address&&copy){
    copy.hidden=false;set('address-feedback','Copy the owner-verified address into Minecraft.');
    copy.addEventListener('click',async()=>{
      try{await navigator.clipboard.writeText(snapshot.address);set('address-feedback','Address copied.');}
      catch{set('address-feedback','Clipboard unavailable. Select and copy the address shown above.');}
    });
  }
  const filter=document.getElementById('topic-filter');
  const cards=Array.from(document.querySelectorAll('.topic'));
  const filterbar=document.querySelector('.filterbar');
  const empty=document.getElementById('no-topics');
  if(filter&&filterbar&&cards.length){
    filterbar.hidden=false;
    const apply=()=>{
      const query=filter.value;
      let count=0;
      for(const card of cards){const matched=matchingTopic(card.dataset.keywords+' '+card.textContent,query);card.hidden=!matched;if(matched)count++;}
      if(empty)empty.hidden=count!==0;
      set('filter-summary',`${count} of ${cards.length} topics`);
    };
    filter.addEventListener('input',apply);apply();
  }
})();
