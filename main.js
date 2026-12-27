const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const menu=$('#menu'),nav=$('nav');
function toggleMenu(open){
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target)) toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggleMenu(false);menu.focus()}});
const links=all('nav a');
function scrollState(){
  document.body.classList.toggle('scrolled',scrollY>70);
  const current=links.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.4).pop();
  for(const a of links) a===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current');
}
addEventListener('scroll',scrollState,{passive:true});scrollState();
if('IntersectionObserver' in window&&!reduced.matches){
  const observer=new IntersectionObserver(items=>{
    for(const item of items)if(item.isIntersecting){item.target.classList.add('shown');observer.unobserve(item.target)}
  },{rootMargin:'0px 0px 30px'});
  all('.reveal').forEach(el=>observer.observe(el));
  document.body.classList.add('js');
}
for(const el of all('.stage,.intro')){
  const hero=el.classList.contains('intro');
  el.onpointermove=e=>{
    if(e.pointerType!=='mouse'||reduced.matches)return;
    const {left,top,width,height}=el.getBoundingClientRect();
    const x=(e.clientX-left)/width-.5,y=(e.clientY-top)/height-.5;
    if(hero){el.style.setProperty('--px',x*14+'px');el.style.setProperty('--py',y*8+'px')}
    else{el.style.setProperty('--rx',-y*20+'deg');el.style.setProperty('--ry',x*25+'deg')}
  };
  el.onpointerleave=()=>['--rx','--ry','--px','--py','--mx','--my'].forEach(key=>el.style.removeProperty(key));
}
const row=(name,value,bad=false)=>'<div><b>'+name+'</b><span class="'+(bad?'bad':'')+'">'+value+'</span></div>';
const content={
  fault:{
    title:'FaultLens AI',category:'AI reliability',
    intro:'I compared two runs of the same question. When I removed the retrieved documents, the assistant withheld its answer. The trace showed that retrieval was the first step to change.',
    end:'I used Ollama for local inference and stored traces in SQLite and PostgreSQL. I tested the same scenarios against both databases. I also checked that a forced timeout produced an incident record and a JSON export so I could inspect the failure later.',
    link:'<br><a class="more" href="https://github.com/AyaanPartapure/FaultLens-AI" target="_blank" rel="noopener">View source on GitHub</a>'
  },
  notes:{
    link:'<br><a class="btn dark" href="https://onss-7k5i.vercel.app/" target="_blank" rel="noopener noreferrer">Open ONSS</a>',title:'ONSS · Notes sharing',category:'Full-stack development',
    intro:'Students can sign in, upload notes and look up material by subject. I built the interface in React and the API in Express, with JWT authentication and a MongoDB database.',
    label:'Sample library · Filter by subject',choices:['All','DBMS','Java','OS'],
    result:i=>[['SQL joins','DBMS'],['Classes and objects','Java'],['Process scheduling','OS'],['Normalization','DBMS']].filter(n=>!i||n[1]===content.notes.choices[i]).map(n=>row(...n)).join(''),
    end:'I deployed the React site on Vercel and the Node.js API on Render. Keeping them separate let me update the interface independently. Subject filters narrow down a broad search, so a student looking for Java material can skip results from other courses.'
  },
  care:{
    title:'FemCare',category:'Mobile & connected devices',
    intro:'A quick daily check-in brings cycle information, symptoms and notes into one place. Here are three fictional entries showing how a user can review past days.',
    label:'Sample check-ins · Pick a day',choices:['Day 10','Day 11','Day 12'],
    result:i=>row('Mood',['Calm','Tired','Happy'][i])+row('Symptoms',['None logged','Headache','None logged'][i])+row('Note',['Morning walk','Early night','Met friends'][i]),
    end:'The mobile prototype uses React Native and Flask. I also worked on a Bluetooth LE bridge to bring readings from an ESP32 into the app. That integration is experimental. I kept manual check-ins available so the daily log still works without a paired device.'
  }
};
const modal=$('dialog');
function openCase(id){
  const c=content[id];
  $('#case').innerHTML='<div class="eyebrow">'+c.category+'</div><h3 id="projectTitle">'+c.title+'</h3><p>'+c.intro+'</p><div class="demo"><small>'+c.label+'</small><div class="options">'+(c.choices||[]).map(t=>'<button>'+t+'</button>').join('')+'</div><div aria-live="polite" class="result"></div></div><p>'+c.end+'</p>'+(c.link||'');
  const flows={fault:['Question','Document search','Model','Citation check'],notes:['React','Express API','JWT check','MongoDB'],care:['Daily entry','React Native','Flask API']};
  $('#case').insertAdjacentHTML('beforeend','<div class="architecture"><b>How it works</b><div>'+flows[id].map(t=>'<span>'+t+'</span>').join('')+'</div></div>');
  if(id==='fault'){
    $('.demo').remove();
    modal.showModal();modal.scrollTop=0;return;
  }
  const buttons=all('.options button');
  function choose(i){
    buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
    $('.result').innerHTML=c.result(i);
  }
  buttons.forEach((b,n)=>b.onclick=()=>choose(n));choose(0);modal.showModal();modal.scrollTop=0;
}
all('[data-show]').forEach(b=>b.onclick=()=>openCase(b.dataset.show));
$('.close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
let timer;
$('#copyemail').onclick=async()=>{
  clearTimeout(timer);
  const email=$('.contactlinks a');
  try{await navigator.clipboard.writeText(email.textContent);$('#notice').textContent='Copied'}
  catch{getSelection().selectAllChildren(email);$('#notice').textContent='Email selected for copying'}
  timer=setTimeout(()=>$('#notice').textContent='',3000)
};

const lessons=[
 ['Protect a shared notebook','Spring Boot','Create a Java API to upload notes and search by subject.','Spring Security','Allow students to edit only their own uploads.','JUnit','Test what happens when a different student tries to delete a note.'],
 ['Make search predictable','TypeScript','Define the fields each note must have before React displays it.','React Testing Library','Test loading, empty results and errors from the student’s perspective.','Playwright','Check the upload and search flow in a real browser.'],
 ['Ship a tested change','Docker','Package the API so it runs consistently on different machines.','GitHub Actions','Run tests automatically before merging a change.','AWS','Deploy a test service and practise reading its logs.'],
 ['Handle exam-week traffic','Redis','Cache popular searches and clear stale results after uploads.','Apache Kafka','Explore how an upload event can trigger indexing in a separate service.','Kubernetes','Learn how replicas and health checks keep a service available.']
];
const stepButtons=all('.steps button');
function lesson(i){
  const data=lessons[i];
  stepButtons.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
  $('.lesson').innerHTML='<h3>'+data[0]+'</h3><dl>'+[1,3,5].map(j=>'<div><dt>'+data[j]+'</dt><dd>'+data[j+1]+'</dd></div>').join('')+'</dl>';
}
stepButtons.forEach((b,i)=>b.onclick=()=>lesson(i));lesson(0);
const progress=$('.reading');
function trackPage(){
 const limit=document.documentElement.scrollHeight-innerHeight;
 progress.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/(limit||1)))+')';
}
addEventListener('scroll',trackPage,{passive:true});
new ResizeObserver(trackPage).observe(document.body);
