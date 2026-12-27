// The same technologies are readable in the adjacent keyboard-accessible disclosures.
(() => {
  const globe = document.querySelector('.globe');
  const canvas = globe.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const control = document.querySelector('#spin');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!ctx) { globe.hidden=true;control.parentNode.remove();return; }
  const names = ['Git','Python','React','SQL','Java','Flask','PostgreSQL','GitHub','Node.js','ESP32','Ollama','HTML','MongoDB','Expo','CSS','Express','JavaScript','OpenTelemetry','MySQL','Qwen3','SQLite','LangGraph','RAG','MCP','REST','JWT','React Native','Vercel'];
  const n=names.length;
  // Equal-area points and a separate dotted shell in object space.
  function seed(i,count){
    const y=1-2*(i+.5)/count, r=Math.sqrt(1-y*y), a=i*2.39996323;
    return [Math.sin(a)*r,y,Math.cos(a)*r];
  }
  const labels=names.map((name,i)=>({name,point:seed(i,n)}));
  const mesh=Array.from({length:440},(_,i)=>seed(i,440));
  let angle=.75, pitch=-.25, speed=0, size, drag=null, running=!motion.matches, visible=false, pending=0, last=0;
  function render(){
    const r=size*.377, center=size/2, ca=Math.cos(angle),sa=Math.sin(angle),cp=Math.cos(pitch),sp=Math.sin(pitch);
    function project([x,y,z]){
      const dx=ca*x+sa*z, dz=ca*z-sa*x, depth=cp*dz+sp*y, k=4/(4-depth);
      return {x:center+r*k*dx,y:center+r*k*(cp*y-sp*dz),z:depth,k};
    }
    ctx.clearRect(0,0,size,size);
    const shade=ctx.createRadialGradient(size*.45,size*.43,0,center,center,r*1.16);
    shade.addColorStop(0,'#eaf3eb');shade.addColorStop(.84,'#e1ebe277');shade.addColorStop(1,'#e1ebe200');
    ctx.fillStyle=shade;ctx.fillRect(0,0,size,size);
    ctx.fillStyle='#598067';
    for(const p of mesh){
      const {x,y,z,k}=project(p);
      ctx.globalAlpha=.22+.16*z;
      ctx.beginPath();ctx.arc(x,y,1.18*k,0,Math.PI*2);ctx.fill();
    }
    ctx.textAlign='center';ctx.textBaseline='middle';
    const occupied=[];
    const points=labels.map(l=>({...project(l.point),name:l.name})).sort((a,b)=>b.z-a.z);
    for(const p of points){
      const font=Math.max(12,size*.04)*p.k;
      ctx.font='700 '+font+'px Inter, sans-serif';
      const w=ctx.measureText(p.name).width/2+4;
      const x=Math.max(w,Math.min(size-w,p.x)), y=p.y;
      if(occupied.some(o=>Math.abs(o.y-y)<font*1.25&&Math.abs(o.x-x)<w+o.w))continue;
      occupied.push({x,y,w});
      ctx.globalAlpha=Math.min(1,.65+.35*p.z);
      ctx.fillStyle=p.z>.65?'#183f30':'#365e4e';
      ctx.fillText(p.name,x,y);
    }
    ctx.globalAlpha=1;
  }
  function frame(t){
    pending=0;
    const dt=Math.max(0,Math.min(.04,(t-last)/1000));last=t;
    if(!drag){angle+=((running ? .22 : 0)+speed)*dt;speed*=Math.exp(-3.2*dt)}
    render();schedule();
  }
  function schedule(){
    if(!pending&&visible&&!document.hidden&&!drag&&(running||Math.abs(speed)>.012))pending=requestAnimationFrame(frame);
  }
  new ResizeObserver(()=>{
    size=globe.clientWidth;
    const ratio=Math.min(2,devicePixelRatio||1);
    canvas.width=canvas.height=Math.round(size*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);render();
  }).observe(globe);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(globe);
  document.addEventListener('visibilitychange',schedule);
  function play(value){
    running=value;speed=0;control.textContent=running?'Pause rotation':'Start rotation';schedule();
  }
  play(!motion.matches);
  control.onclick=()=>play(!running);
  motion.addEventListener('change',()=>play(!motion.matches));
  globe.onpointerdown=e=>{
    if(e.button!==0)return;
    globe.setPointerCapture(e.pointerId);drag=e;speed=0;
  };
  globe.onpointermove=e=>{
    if(!drag||drag.pointerId!==e.pointerId)return;
    const delta=(e.clientX-drag.clientX)/size*5;
    angle+=delta;pitch=Math.max(-1.5,Math.min(1.5,pitch-(e.clientY-drag.clientY)*.007));
    if(running)speed=Math.max(-4,Math.min(4,delta*1000/Math.max(12,e.timeStamp-drag.timeStamp)));
    drag=e;render();
  };
  globe.onlostpointercapture=()=>{drag=null;schedule()};
})();

// Depth changes as each project passes the centre of the viewport.
(() => {
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const stages=[...document.querySelectorAll('.stage')];
  let ticket=0;
  function update(){
    ticket=0;
    stages.forEach(stage=>{
      const rect=stage.getBoundingClientRect();
      if(rect.bottom<0||rect.top>innerHeight)return;
      const t=motion.matches?0:Math.min(1,Math.max(-1,(rect.top+rect.height/2-innerHeight/2)/(innerHeight*.58)));
      stage.style.setProperty('--scrollAngle',t*12+'deg');
      stage.style.setProperty('--shift',t*6+'%');
      stage.style.setProperty('--spread',Math.abs(t)*19+'%');
    });
  }
  function queue(){if(!ticket)ticket=requestAnimationFrame(update)}
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  motion.addEventListener('change',queue);
  stages.forEach(stage=>{
    stage.addEventListener('pointermove',e=>{
      if(motion.matches)return;
      const r=stage.getBoundingClientRect();
      stage.style.setProperty('--mx',100*(e.clientX-r.left)/r.width+'%');
      stage.style.setProperty('--my',100*(e.clientY-r.top)/r.height+'%');
    });
  });
  update();
})();
