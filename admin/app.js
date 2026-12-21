const repo='suny625625-sys/stage-room';
const status=document.querySelector('#status');
async function load(room){
 const list=document.querySelector('#'+room+'-list');list.replaceChildren();
 const res=await fetch('https://api.github.com/repos/'+repo+'/contents/'+room+'/media',{headers:{Accept:'application/vnd.github+json'}});
 if(!res.ok)throw Error('GitHub 목록을 불러오지 못했습니다.');
 const files=(await res.json()).filter(f=>f.type==='file'&&/\.(mp4|webm|mov|m4v)$/i.test(f.name));
 if(!files.length){const li=document.createElement('li');li.textContent='등록된 영상이 없습니다.';list.append(li);}
 for(const file of files){
  const li=document.createElement('li'),name=document.createElement('div'),link=document.createElement('a');
  name.textContent=file.name+' · '+(file.size/1048576).toFixed(1)+' MiB';
  link.href='https://github.com/'+repo+'/delete/main/'+room+'/media/'+encodeURIComponent(file.name);
  link.target='_blank';link.rel='noopener noreferrer';link.textContent='GitHub에서 삭제 관리 ↗';
  li.append(name,link);list.append(li);
 }
 return files.length;
}
async function refresh(){
 const button=document.querySelector('#refresh');button.disabled=true;status.textContent='목록 확인 중…';
 try{const counts=await Promise.all([load('zumba'),load('shuffle')]);status.textContent='줌바 '+counts[0]+'개 · 셔플 '+counts[1]+'개';}
 catch(e){status.textContent=e.message+' 인터넷 연결과 GitHub 요청 한도를 확인하세요.';}
 finally{button.disabled=false;}
}
document.querySelector('#refresh').onclick=refresh;
refresh();
