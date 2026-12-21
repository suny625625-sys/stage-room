const $=s=>document.querySelector(s);
let catalog=[];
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
async function init(){
 try{
  const res=await fetch('./videos.json');if(!res.ok)throw Error('영상 목록을 불러오지 못했습니다.');
  const data=await res.json();$('#title').textContent=data.name;document.title=data.name;
  document.documentElement.dataset.team=data.team;
  catalog=data.videos;render();
 }catch(e){$('#list').textContent=e.message;}
}
init();
setInterval(render,60000);
