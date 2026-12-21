const $=s=>document.querySelector(s);
let catalog=[],baseCatalog=[],team='',lastSync=0,syncing=false;
const repo='suny625625-sys/stage-room';
const week=7*86400000;
async function githubVideos(team,existing){
 const path=team+'/media';
 const response=await fetch('https://api.github.com/repos/'+repo+'/contents/'+path,{headers:{Accept:'application/vnd.github+json'}});
 if(!response.ok)throw Error('GitHub 목록을 불러오지 못했습니다.');
 const entries=await response.json();
 if(!Array.isArray(entries))return [];
 const known=new Set(existing.map(f=>decodeURIComponent(f.url.split('/').pop())));
 const result=[];
 for(const entry of entries){
  if(entry.type!=='file'||!(/\.(mp4|webm|mov|m4v)$/i.test(entry.name))||known.has(entry.name))continue;
  const key='stage-room:commit:'+entry.sha+':'+path+'/'+entry.name;
  let published=null;
  try{published=localStorage.getItem(key);}catch{}
  if(!published){
   const commits=await fetch('https://api.github.com/repos/'+repo+'/commits?path='+encodeURIComponent(path+'/'+entry.name)+'&per_page=1');
   if(!commits.ok)throw Error('영상 등록 날짜를 확인하지 못했습니다.');
   const rows=await commits.json();
   published=rows[0]?.commit?.committer?.date;
   if(published)try{localStorage.setItem(key,published);}catch{}
  }
  const time=Date.parse(published);
  if(!Number.isFinite(time))continue;
  result.push({title:entry.name,url:'./media/'+encodeURIComponent(entry.name),published,expires:new Date(time+week).toISOString(),size:entry.size});
 }
 return result;
}
function setupTeam(){
 const link=$('#upload-link');
 link.href='https://github.com/'+repo+'/upload/main/'+team+'/media';
 link.hidden=false;
}
async function refreshVideos(manual=false){
 if(!team||syncing||(!manual&&Date.now()-lastSync<60000))return;
 syncing=true;const status=$('#sync-status'),button=$('#refresh');
 button.disabled=true;status.textContent='영상 목록 확인 중…';
 try{
  catalog=[...baseCatalog,...await githubVideos(team,baseCatalog)];
  lastSync=Date.now();render();
  status.textContent=manual?'영상 목록을 새로 확인했습니다.':'';
 }catch(e){status.textContent=e.message+' 기존 목록은 계속 이용할 수 있습니다.';}
 finally{syncing=false;button.disabled=false;}
}
const player=$('#player'),video=$('#video');
function render(){
 const query=$('#search').value.trim().toLocaleLowerCase();
 const now=Date.now();
 const current=catalog.filter(f=>!f.expires||Date.parse(f.expires)>now);
 $('#count').textContent=current.length;
 const shown=current.filter(f=>f.title.toLocaleLowerCase().includes(query)).sort((a,b)=>$('#sort').value==='name'?a.title.localeCompare(b.title,'ko'):Date.parse(b.published)-Date.parse(a.published));
 const list=$('#list');list.replaceChildren();
 if(!shown.length){const box=document.createElement('div');box.className='empty';box.textContent=query?'검색 결과가 없습니다.':'아직 공개된 영상이 없습니다.';list.append(box);return;}
 const grid=document.createElement('div');grid.className='filegrid';
 for(const f of shown){
  const card=document.createElement('article');card.className='filecard';
  const play=document.createElement('button');play.className='thumb';play.textContent='▶ 영상 보기';play.onclick=()=>openVideo(f);
  const info=document.createElement('div');info.className='fileinfo';
  const title=document.createElement('h3');title.textContent=f.title;
  const date=document.createElement('p');date.textContent=new Intl.DateTimeFormat('ko-KR',{dateStyle:'medium'}).format(new Date(f.published))+' 공개';
  const link=document.createElement('a');link.className='cardlink';link.href=f.url;link.download=f.title;link.textContent='내려받기';
  info.append(title,date,link);card.append(play,info);grid.append(card);
 }
 list.append(grid);
}
function openVideo(f){
 $('#video-title').textContent=f.title;video.src=f.url;video.playbackRate=1;video.loop=false;
 $('#speed').value='1';$('#loop').checked=false;$('#error').textContent='';
 $('#download').href=f.url;$('#download').download=f.title;player.showModal();
}
$('#close').onclick=()=>player.close();
player.addEventListener('close',()=>{video.pause();video.removeAttribute('src');video.load();});
$('#speed').onchange=e=>video.playbackRate=Number(e.target.value);
$('#loop').onchange=e=>video.loop=e.target.checked;
video.onerror=()=>{$('#error').textContent='이 영상은 현재 브라우저에서 재생할 수 없습니다. 내려받아 확인하세요.';};
$('#search').oninput=render;$('#sort').onchange=render;
$('#refresh').onclick=()=>refreshVideos(true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshVideos();});
window.addEventListener('focus',()=>refreshVideos());
async function init(){
 try{
  const res=await fetch('./videos.json');if(!res.ok)throw Error('영상 목록을 불러오지 못했습니다.');
  const data=await res.json();$('#title').textContent=data.name;document.title=data.name;
  document.documentElement.dataset.team=data.team;
  team=data.team;baseCatalog=data.videos;catalog=[...baseCatalog];render();
  setupTeam();await refreshVideos();
 }catch(e){$('#list').textContent=e.message;}
}
init();
setInterval(render,60000);
