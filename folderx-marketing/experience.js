(() => {
  'use strict';
  const app='folderx';
  // Fixed categories only. No visitor identifier, note text, filename or key press.
  const sent=new Set();
  function send(kind,raw=false){
    if(location.hostname!==app+'.danielpro.dev'||navigator.doNotTrack==='1'||navigator.globalPrivacyControl||sent.has(kind))return;
    sent.add(kind);
    fetch('https://danielpro.dev/platform-info.php?app='+app,{method:'POST',body:raw?kind:'exp-'+kind,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',keepalive:true}).catch(()=>{});
  }
  const ua=navigator.userAgent;
  send(/iPad|Tablet|Android(?!.*Mobile)/i.test(ua)?'tablet':/Mobile/i.test(ua)?'mobile':'desktop');
  document.addEventListener('timeupdate',event=>{
    const v=event.target;
    if(v.tagName!=='VIDEO'||document.hidden||v.paused||!(v.duration>0)||v.currentTime<1||/safety|guide/.test(v.id))return;
    const rect=v.getBoundingClientRect();
    if(rect.height>0&&rect.top<innerHeight-30&&rect.bottom>30)send('video-'+Math.min(5,1+Math.floor(5*v.currentTime/v.duration)));
  },true);
  const host=document.createElement('div');
  host.id='try-'+app;
  const root=host.attachShadow({mode:'open'});
  const $=q=>root.querySelector(q);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const en=()=>document.documentElement.lang.startsWith('en');
  const t=(pt,eng)=>en()?eng:pt;
  function update(){
    root.querySelectorAll('[data-en]').forEach(el=>{
      if(!el.dataset.pt)el.dataset.pt=el.textContent;
      el.textContent=t(el.dataset.pt,el.dataset.en);
    });
    const html=document.documentElement;
    host.toggleAttribute('dark',(app==='mediapulse'&&html.dataset.theme!=='light')||html.dataset.theme==='dark'||html.classList.contains('dark')||document.body.classList.contains('dark'));
  }
  function show(anchor,colour,body,custom){
    if(!anchor)return;
    anchor.after(host);
    root.innerHTML='<style>'+base+custom+'</style>'+body;
    host.style.setProperty('--accent',colour);
    update();
    const observer=new MutationObserver(update);
    for(const node of [document.documentElement,document.body])observer.observe(node,{attributes:true,attributeFilter:['lang','class','data-theme']});
  }
  const base=`
  :host{display:block;position:relative;--bg:#fff;--ink:#1a273a;--dim:#526177;--tint:color-mix(in srgb,var(--accent) 9%,var(--bg));color:var(--ink);font:inherit;line-height:1.45}
  :host([dark]){--bg:#182132;--ink:#edf3ff;--dim:#b8c7de;--tint:#232f45}
  *{box-sizing:border-box}
  section{width:min(1100px,92%);margin:40px auto;padding:clamp(18px,3.6vw,52px);border-radius:26px;background:var(--tint);display:grid;grid-template-columns:1fr 1.12fr;gap:clamp(20px,4vw,64px);align-items:center}
  section>*{min-width:0}
  h2{font:inherit;font-size:clamp(23px,3vw,36px);font-weight:750;line-height:1.14;letter-spacing:-.03em;margin:10px 0 14px}
  small{font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}
  p{font-size:15px;color:var(--dim);margin:8px 0 17px}
  .sheet{background:var(--bg);padding:clamp(14px,2.4vw,28px);border-radius:17px;box-shadow:0 14px 38px #152b4b12}
  button,select,textarea,input{font:inherit;color:inherit;font-size:15px;accent-color:var(--accent)}
  button,select{font-weight:600;cursor:pointer;border:1px solid #8591a657;border-radius:10px;padding:9px 14px;background:var(--bg)}
  button.main,button[aria-pressed=true]{background:var(--accent);color:white;border-color:transparent}
  button:hover{filter:brightness(.94)}button:disabled{opacity:.7;cursor:wait}
  .row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  :focus-visible{outline:3px solid #508af5;outline-offset:2px}
  @media(max-width:720px){section{grid-template-columns:1fr;margin:22px auto}button,select{font-size:14px;padding:9px 11px}}
  @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
  `;
  show(document.querySelector('section.hero'),'#26674e',`
  <section><div><small data-en="Folder X · Example">Folder X · Exemplo</small>
  <h2 data-en="A place for every file">Cada ficheiro no seu lugar</h2>
  <p data-en="See how three sample files are sorted. Your folders stay untouched.">Vê como se organizam três exemplos. As tuas pastas ficam intactas.</p><button class="main" data-en="Organise files">Organizar ficheiros</button></div>
  <div class="sheet"><div><b data-en="Pictures">Imagens</b><i>foto.jpg</i></div>
  <div><b data-en="Documents">Documentos</b><i>plano.pdf</i></div>
  <div><b data-en="Videos">Vídeos</b><i>filme.mp4</i></div></div></section>`,`
  .sheet{display:flex;gap:8px;padding-top:100px}
  .sheet div{position:relative;border-radius:0 8px 8px 8px;background:#ffd17d;color:#503707;flex:1;text-align:center;padding:22px 0 16px;font-size:clamp(10px,1.35vw,14px)}
  .sheet div:before{content:'';position:absolute;left:0;top:-8px;width:47%;height:10px;border-radius:6px 6px 0 0;background:inherit}
  i{position:absolute;left:3%;width:94%;background:var(--bg);color:var(--ink);top:-68px;border-radius:6px;padding:9px 0;font-style:normal;box-shadow:0 4px 15px #09254729;transition:transform .65s,opacity .55s}
  .sorted i{transform:translateY(66px) scale(.6);opacity:0}.sorted div:nth-child(2) i{transition-delay:.18s}.sorted div:last-child i{transition-delay:.36s}
  @media(max-width:430px){.sheet{padding-inline:6px;gap:4px}.sheet div{font-size:10px}}`);
  if(!$('button'))return;
  function play(){
    const sorted=$('.sheet').classList.toggle('sorted');
    $('button').dataset.pt=sorted?'Repor exemplo':'Organizar ficheiros';
    $('button').dataset.en=sorted?'Reset example':'Organise files';update();
  }
  $('button').onclick=()=>{play();send('demo');};
  if(!reduce.matches)new IntersectionObserver(([entry],obs)=>{if(entry.isIntersecting){obs.disconnect();setTimeout(()=>{if(!sent.has('demo')&&!$('.sheet').classList.contains('sorted'))play();},1100);}}).observe($('.sheet'));
})();
