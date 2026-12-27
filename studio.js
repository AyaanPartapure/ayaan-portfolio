const clock=$('.quick time');
const bengaluru=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
function localClock(){clock.textContent=bengaluru.format(new Date())}
localClock();setInterval(localClock,15000);
const theme=$('#theme');
function setTheme(night){
 document.documentElement.classList.toggle('night',night);
 theme.setAttribute('aria-label',night?'Switch to light mode':'Switch to dark mode');
 theme.innerHTML=night?'☀':'<svg viewBox="0 0 24 24" class="ico"><path d="M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z"/></svg>';
}
try{setTheme(localStorage.getItem('ap-theme')==='night')}catch{}
theme.onclick=()=>{const night=!document.documentElement.classList.contains('night');setTheme(night);try{localStorage.setItem('ap-theme',night?'night':'day')}catch{}};
const finder=$('#finder'),search=$('#finder input');
const destinations={'Home':'top','Selected work':'work','FaultLens AI':'fault','ONSS · Notes sharing':'notes','FemCare':'care','Skills':'skills','Learning roadmap':'learning','About & experience':'about','Contact':'contact'};
function results(){
 const box=$('.results');box.replaceChildren();
 for(const [title,id] of Object.entries(destinations)){
  if(!title.toLowerCase().includes(search.value.trim().toLowerCase()))continue;
  const b=document.createElement('button');b.textContent=title;
  b.onclick=()=>{finder.close();if(document.getElementById(id))location.hash=id;else openCase(id)};
  box.append(b);
 }
 if(!box.children.length)box.textContent='No matches. Try “skills” or “work”.';
}
function jump(){if(modal.open)return;search.value='';results();finder.showModal();search.focus()}
$('.jump').onclick=jump;
search.oninput=results;
search.onkeydown=e=>{if(e.key==='Enter')$('.results button')?.click()};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();finder.open?finder.close():jump()}});
finder.onclick=e=>{if(e.target===finder)finder.close()};
