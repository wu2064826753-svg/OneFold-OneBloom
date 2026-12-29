'use strict';

const byId = id => document.getElementById(id);
const board = byId('board');
const work = samples.map(sample=>sample.paths.slice());
let selected = 1;
let stage = 2;
let motion = null;
const camera = [[-22,-22,204],[-105,-25,370],[-25,-25,370]];
const stageNames = ['折纸','展开一折','全部展开'];
const stages = ['先向下翻开横折痕。','再向右翻开竖折痕。','整张窗花已展开，可以保存或回到折纸继续剪。'];
const durations = [720,860];

function pendingPath() {
  return makeCut(byId('edge').value,Number(byId('position').value),Number(byId('depth').value),byId('shape').value);
}

function readGuide() {
  byId('pos-out').textContent = byId('position').value + ' / 160';
  byId('depth-out').textContent = byId('depth').value;
  byId('guide').setAttribute('d',pendingPath());
}

function displayCuts() {
  const paths = work[selected];
  const shapes = paths.map(d=>{
    const path = document.createElementNS(SVG_NS,'path');
    path.setAttribute('d',d);
    return path;
  });
  byId('cuts').replaceChildren(...shapes);
  byId('cut-count').textContent = paths.length + ' 刀';
}

function frameCamera(values) {
  board.setAttribute('viewBox',[values[0],values[1],values[2],values[2]].join(' '));
}

function render(message) {
  frameCamera(camera[stage]);
  for(const [id,visible] of [['bottom-panel',stage>=1],['right-panel',stage===2]]) {
    const panel = byId(id);
    panel.style.display = visible ? '' : 'none';
    panel.removeAttribute('transform');
    panel.style.opacity = '';
  }
  byId('guide').style.display = stage===0 ? '' : 'none';
  byId('stage-text').textContent = stageNames[stage];
  Array.from(byId('steps').children).forEach((el,i)=>el.classList.toggle('on',i<=stage));
  byId('paper-name').textContent = samples[selected].name;
  byId('status').textContent = message || stages[stage];
  byId('back').disabled = stage===0;
  byId('forward').disabled = stage===2;
  byId('forward').textContent = stage===1 ? '向右展开' : '向下展开';
  if(stage===2) byId('forward').textContent='已全部展开';
  byId('export').disabled = stage!==2 || !work[selected].length;
  byId('cut').textContent = stage===0 ? '剪下这一刀' : '回到折纸';
  byId('cut').disabled = false;
  byId('undo').disabled = !work[selected].length;
  for (const id of ['shape','edge','position','depth']) byId(id).disabled = stage!==0;
  byId('library').querySelectorAll('button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===selected)));
  readGuide();
}

function cancelMotion() {
  if(!motion) return;
  cancelAnimationFrame(motion.frame);
  motion=null;
  render('已取消，纸样回到刚才的折叠状态。');
}

// 同一折线作铰链。比例从 -1 经过 0 到 1，对应翻页时投影由反面经过侧缘到正面。
function turn(target) {
  if(motion || target<0 || target>2 || Math.abs(target-stage)!==1) return;
  const hinge = Math.min(stage,target);
  const panel = byId(hinge===0 ? 'bottom-panel':'right-panel');
  const opening = target>stage;
  const from = camera[stage], to = camera[target];
  const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : durations[hinge];
  if(!duration){stage=target;render();return;}
  panel.style.display='';
  byId('guide').style.display='none';
  byId('forward').textContent='取消翻折';
  byId('forward').disabled=false;
  for(const id of ['back','cut','undo','export','shape','edge','position','depth']) byId(id).disabled=true;
  byId('status').textContent = opening ? '纸面正沿折痕打开。' : '纸面正沿折痕合回。';
  const start=performance.now();
  motion={frame:0};
  function draw(now) {
    const t=Math.min(1,Math.max(0,(now-start)/duration));
    const eased=t*t*(3-2*t);
    const progress=opening ? eased : 1-eased;
    const projection=-Math.cos(Math.PI*progress);
    const offset=160*(1-projection);
    panel.setAttribute('transform',hinge===0
      ? 'translate(0 '+offset+') scale(1 '+projection+')'
      : 'translate('+offset+' 0) scale('+projection+' 1)');
    panel.style.opacity=String(1-.30*Math.sin(Math.PI*progress));
    frameCamera(from.map((value,i)=>value+(to[i]-value)*eased));
    if(t<1){motion.frame=requestAnimationFrame(draw);return;}
    motion=null;stage=target;render();
  }
  draw(start);
}

function commit(d) {
  cancelMotion();
  if(work[selected].includes(d)){
    stage=0;
    render('这一处已经剪过。换个位置或深度，再落一刀。');
    return false;
  }
  work[selected].push(d);
  stage=0;
  displayCuts();
  render('这一刀已剪好。可以继续落剪，或向下展开查看。');
  return true;
}

samples.forEach((sample,i)=>{
  const btn=document.createElement('button');
  const img=document.createElement('img');
  img.alt='';
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(finishedSvg(sample.paths));
  btn.append(img,document.createTextNode(sample.name));
  btn.addEventListener('click',()=>{
    cancelMotion();selected=i;stage=work[i].length ? 2:0;displayCuts();render();
    byId('proof-note').textContent='';
  });
  byId('library').append(btn);
});

for(const id of ['edge','shape','position','depth']) byId(id).addEventListener('input',readGuide);
board.addEventListener('click',event=>{
  if(stage!==0 || motion) return;
  const matrix=board.getScreenCTM();
  if(!matrix) return;
  const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
  const candidates=[['top',p.y,p.x],['bottom',160-p.y,p.x],['left',p.x,p.y],['right',160-p.x,p.y]];
  const nearest=candidates.map(([name,across,along])=>{
    const clamped=Math.max(0,Math.min(160,along));
    return {name,along:clamped,distance:Math.hypot(across,along-clamped)};
  }).sort((a,b)=>a.distance-b.distance)[0];
  if(nearest.distance>16/Math.hypot(matrix.a,matrix.b)) return;
  byId('edge').value=nearest.name;
  byId('position').value=Math.round(nearest.along);
  readGuide();
  byId('status').textContent='已定位到'+sideNames[nearest.name]+'。浅金色轮廓标出下一刀。';
});
byId('cut').addEventListener('click',()=>{
  if(stage!==0){stage=0;render('已折好。选一条纸边，预览下一刀。');return;}
  commit(pendingPath());
});
byId('proof-form').addEventListener('submit',event=>{
  event.preventDefault();
  try {
    const d=inspectTriangle(byId('vertices').value);
    byId('proof-note').textContent=commit(d) ? '已按三个顶点剪出三角。' : '相同剪口已存在。';
  }catch(error){byId('proof-note').textContent=error.message;}
});
byId('undo').addEventListener('click',()=>{
  if(!work[selected].length) return;
  work[selected].pop();stage=0;displayCuts();render('已撤销上一刀，纸面回到折起状态。');
});
byId('back').addEventListener('click',()=>turn(stage-1));
byId('forward').addEventListener('click',()=>motion ? cancelMotion() : turn(stage+1));
byId('export').addEventListener('click',()=>{
  const svg=finishedSvg(work[selected]);
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;link.download='一折一花_'+samples[selected].name+'.svg';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
  byId('status').textContent='窗花 SVG 已生成，可在浏览器下载项中查看。';
});
byId('help').addEventListener('click',()=>byId('instruction').showModal());
displayCuts();
render();
