'use strict';

// 每个剪口存成折纸左上象限里的封闭路径。展开时四层共用这一张纸样。
const PAPER_SIDE = 160;
const SVG_NS = 'http://www.w3.org/2000/svg';
const sideNames = {bottom:'下折边',right:'右折边',top:'上外边',left:'左外边'};
const shapeNames = {triangle:'三角',leaf:'柳叶',petal:'花瓣'};

function makeCut(edge, along, depth, shape, halfWidth = 11, lean = 0) {
  const centre = Math.max(0, Math.min(PAPER_SIDE, along));
  function vertex(offset, inward) {
    const u = Math.max(0, Math.min(PAPER_SIDE, centre + offset));
    const v = Math.max(0, Math.min(PAPER_SIDE, inward));
    if (edge === 'top') return u + ' ' + v;
    if (edge === 'bottom') return u + ' ' + (PAPER_SIDE-v);
    if (edge === 'left') return v + ' ' + u;
    return (PAPER_SIDE-v) + ' ' + u;
  }
  const w = halfWidth;
  const d = depth;
  const start = 'M' + vertex(-w,0);
  const end = vertex(w,0) + 'Z';
  if (shape === 'triangle') return start + 'L' + vertex(lean,d) + 'L' + end;
  if (shape === 'leaf') {
    return start + 'Q' + vertex(-w*1.9,d*.6) + ' ' + vertex(lean,d)
      + 'Q' + vertex(w*2+lean,d*.52) + ' ' + end;
  }
  return start + 'C' + vertex(-w*2.8,d*.54) + ' ' + vertex(-w*1.7+lean,d*1.15) + ' ' + vertex(lean,d*.82)
    + 'C' + vertex(w*1.7+lean,d*1.15) + ' ' + vertex(w*2.8,d*.54) + ' ' + end;
}

function inspectTriangle(text) {
  const pairs = text.trim().replaceAll('，',',').replace(/\s*,\s*/g,',').split(/\s+/);
  if (pairs.length !== 3 || !pairs.every(pair=>/^\d+(?:\.\d+)?,\d+(?:\.\d+)?$/.test(pair))) {
    throw Error('请按 x,y x,y x,y 输入三个顶点。');
  }
  const [a,b,c] = pairs.map(pair=>pair.split(',').map(Number));
  if ([...a,...b,...c].some(n=>n>PAPER_SIDE)) throw Error('坐标范围是 0 至 160。');
  if (a[0]===b[0] && a[1]===b[1]) throw Error('两个端点需要分开。');
  const sameEdge = [0,1].some(i=>a[i]===b[i] && (a[i]===0 || a[i]===PAPER_SIDE));
  if (!sameEdge || c.some(n=>n<=0 || n>=PAPER_SIDE)) throw Error('前两点应在同一条纸边上，第三点应在纸内。');
  return 'M' + a.join(' ') + 'L' + b.join(' ') + 'L' + c.join(' ') + 'Z';
}

const samples = [
  {name:'白纸起稿', paths:[]},
  {name:'菱花', paths:[
    makeCut('right',109,78,'leaf',7,-26),makeCut('bottom',109,78,'leaf',7,-26),
    makeCut('right',140,45,'petal',6,-7),makeCut('bottom',140,45,'petal',6,-7),
    makeCut('right',62,48,'triangle',5,-12),makeCut('bottom',62,48,'triangle',5,-12),
    makeCut('top',74,43,'leaf',6,-23),makeCut('left',74,43,'leaf',6,-23),
    makeCut('top',127,27,'petal',5,-5),makeCut('left',127,27,'petal',5,-5),
    'M0 0H38L18 10L10 18L0 38Z','M160 160H145L160 145Z'
  ]},
  {name:'竹影', paths:[
    makeCut('bottom',42,85,'leaf',6,45),makeCut('bottom',68,74,'leaf',5,43),
    makeCut('bottom',96,57,'leaf',5,34),makeCut('right',40,62,'leaf',6,-26),
    makeCut('right',78,49,'leaf',5,-20),makeCut('right',118,38,'leaf',5,-16),
    makeCut('top',45,32,'triangle',5,20),makeCut('left',82,40,'leaf',5,15),
    'M0 0H38L0 38Z','M160 160H142L160 142Z'
  ]}
];

// y=160 的镜像把 y 映为 320-y；x=160 的镜像把 x 映为 320-x。
const quadrantTransforms = ['', 'translate(0 320) scale(1 -1)', 'translate(320 0) scale(-1 1)', 'translate(320 320) scale(-1 -1)'];

function finishedSvg(paths) {
  const holes = paths.map(d=>'<path d="'+d+'"/>').join('');
  const panels = quadrantTransforms.map(t=>'<use href="#tile" transform="'+t+'"/>').join('');
  return '<svg xmlns="'+SVG_NS+'" viewBox="-5 -5 330 330"><title>一折一花 · 窗花纸样</title><defs><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="160"><rect width="160" height="160" fill="white"/><g fill="black">'+holes+'</g></mask><rect id="tile" width="160" height="160" fill="#b23a2c" mask="url(#m)"/></defs>'+panels+'</svg>';
}
