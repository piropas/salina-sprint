'use strict';

const canvas=document.querySelector('#rally');
const pen=canvas.getContext('2d',{alpha:false});
const terrain=document.createElement('canvas');
terrain.width=canvas.width;
terrain.height=canvas.height;
const ground=terrain.getContext('2d');

function polygon(ctx,points,color) {
  ctx.beginPath();
  points.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.closePath();
  ctx.fillStyle=color;
  ctx.fill();
}
function oval(ctx,x,y,rx,ry,color) {
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  ctx.fillStyle=color;
  ctx.fill();
}
function stripe(ctx,points,color,width,dash=[]) {
  ctx.beginPath();
  points.forEach(({x,y},i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.strokeStyle=color;
  ctx.lineWidth=width;
  ctx.lineJoin='round';
  ctx.lineCap='round';
  ctx.setLineDash(dash);
  ctx.stroke();
  ctx.setLineDash([]);
}
function label(ctx,text,x,y,size,color='#ffefd4',weight=750,align='left',font='system-ui') {
  ctx.fillStyle=color;
  ctx.font=weight+' '+size+'px '+font;
  ctx.textAlign=align;
  ctx.textBaseline='alphabetic';
  ctx.fillText(text,x,y);
}
function route(lane=0) {
  return circuit.samples.map(node=>circuit.point(node.length,lane));
}
function seedNoise(seed) {
  return ()=>{
    seed=(Math.imul(seed,1664525)+1013904223)|0;
    return (seed>>>0)/4294967296;
  };
}

function drawSaltBasin(ctx) {
  const rand=seedNoise(7714);
  const sunset=ctx.createLinearGradient(0,0,0,480);
  sunset.addColorStop(0,'#26263e');
  sunset.addColorStop(.21,'#b95559');
  sunset.addColorStop(.36,'#d78469');
  sunset.addColorStop(1,'#743d53');
  ctx.fillStyle=sunset;
  ctx.fillRect(0,0,1120,480);
  oval(ctx,928,100,58,58,'#f7b478');
  oval(ctx,928,100,44,44,'#ffd9a1');
  polygon(ctx,[[0,122],[84,83],[133,93],[212,48],[286,82],[374,111],[482,130],
    [572,87],[622,98],[709,72],[770,99],[844,116],[925,126],[1000,85],[1120,111],
    [1120,216],[0,216]],'#724957');
  polygon(ctx,[[0,155],[97,109],[151,121],[216,81],[268,108],[352,127],
    [444,147],[570,125],[657,116],[740,134],[824,122],[934,140],[1016,108],
    [1120,132],[1120,216],[0,216]],'#a76464');
  const salt=ctx.createLinearGradient(0,134,30,480);
  salt.addColorStop(0,'#ca8574');
  salt.addColorStop(.55,'#ac6571');
  salt.addColorStop(1,'#744758');
  ctx.fillStyle=salt;
  ctx.fillRect(0,143,1120,337);
  for (let i=0;i<1450;i++) {
    const x=rand()*1120,y=143+rand()*337;
    const w=2+rand()*17*(y/420);
    ctx.fillStyle=i%4 ? '#f5bc971f' : '#3f2a4c24';
    ctx.fillRect(x,y,w,rand()*2+.4);
  }
  for (const [x,y,w,h] of [[48,238,172,78],[543,103,158,53],[574,251,198,62],[933,371,170,77]]) {
    const corners=[[x,y],[x+w,y-11],[x+w+26,y+h-10],[x+19,y+h]];
    polygon(ctx,corners.map(([px,py])=>[px+2,py+5]),'#563a52');
    polygon(ctx,corners,'#ffd092');
    const water=[[x+5,y+4],[x+w-3,y-7],[x+w+19,y+h-14],[x+22,y+h-4]];
    polygon(ctx,water,'#c96183');
    ctx.save();
    ctx.beginPath();
    water.forEach(([px,py],i)=>i ? ctx.lineTo(px,py) : ctx.moveTo(px,py));
    ctx.closePath();
    ctx.clip();
    for (let i=0;i<75;i++) {
      ctx.fillStyle=i%2 ? '#f6abc765' : '#9a41695a';
      ctx.fillRect(x+rand()*(w+28),y-11+rand()*(h+11),4+rand()*w/3,1+rand()*2);
    }
    ctx.restore();
    for (let i=0;i<3;i++) {
      const px=x+32+i*43, py=y+h+12+(i%2)*6, peak=9+i*4;
      polygon(ctx,[[px-17,py],[px+19,py+2],[px+1,py-peak]],'#ffe0c4');
      polygon(ctx,[[px+1,py-peak],[px+19,py+2],[px-1,py+1]],'#c799aa');
    }
  }
  for (let i=0;i<145;i++) {
    const x=rand()*1120,y=170+rand()*298,k=1+rand()*8;
    polygon(ctx,[[x,y],[x+k,y-4],[x+k*2,y-1],[x+k*1.5,y+2]],i%2 ? '#f0a380' : '#734b61');
  }
  for (const [x,y,color] of [[361,234,'#ffb47c'],[383,248,'#eb9375'],[425,231,'#9ccdd0'],
    [882,257,'#ffb47c'],[863,268,'#9ccdd0'],[886,275,'#e68884']]) {
    polygon(ctx,[[x-5,y+5],[x+18,y+5],[x+23,y+10],[x,y+10]],'#543b54');
    polygon(ctx,[[x-7,y],[x,y-9],[x+14,y-9],[x+21,y]],color);
    ctx.fillStyle='#653e53';
    ctx.fillRect(x-4,y,2,6);
    ctx.fillRect(x+17,y,2,6);
  }
}

function drawCircuit(ctx) {
  const center=route();
  stripe(ctx,center.map(({x,y})=>({x:x+2,y:y+9})),'#452e49a9',77);
  stripe(ctx,center,'#e3ac85',71);
  stripe(ctx,center,'#1b3943',64);
  stripe(ctx,center,'#244751',58);
  for (const lane of [-29,29]) {
    const edge=route(lane);
    stripe(ctx,edge,'#f1cb9f',5);
    stripe(ctx,edge,'#ca684f',5,[10,13]);
  }
  stripe(ctx,center,'#f1cb9f54',1,[9,15]);
  const {from,to}=circuit.chute;
  const cut=[circuit.point(from,14),circuit.point(to,14)];
  stripe(ctx,cut,'#343547bf',16);
  stripe(ctx,cut,'#ffd07b',2,[5,6]);
  label(ctx,'TAGLIO DEL SALE',647,319,11,'#ffdea8',850,'center','monospace');
  label(ctx,'ENTRA COL TURBO',647,333,9,'#ffdea8',800,'center','monospace');
  const gate=circuit.point(0);
  ctx.save();
  ctx.translate(gate.x,gate.y);
  ctx.rotate(gate.angle);
  for (let row=0;row<8;row++) for (let col=0;col<2;col++) {
    ctx.fillStyle=(row+col)%2 ? '#fcdeb1' : '#251f32';
    ctx.fillRect(col*6-6,row*7-28,6,7);
  }
  for (let i=0;i<6;i++) {
    const box=circuit.point(-7-Math.floor(i/2)*26,i%2 ? 14 : -14);
    ctx.save();
    ctx.translate((box.x-gate.x)*Math.cos(gate.angle)+(box.y-gate.y)*Math.sin(gate.angle),
      -(box.x-gate.x)*Math.sin(gate.angle)+(box.y-gate.y)*Math.cos(gate.angle));
    ctx.strokeStyle='#ffdcac65';
    ctx.lineWidth=1;
    ctx.strokeRect(-11,-9,22,18);
    ctx.restore();
  }
  ctx.restore();
  label(ctx,'PARTENZA / ARRIVO',gate.x-26,gate.y+51,10,'#ffe7c0',900,'left','monospace');
  for (const s of [90,188,362,706,905,1190,1440]) {
    const p=circuit.point(s,-38);
    ctx.fillStyle='#261f35';
    ctx.fillRect(p.x-2,p.y-7,4,10);
    ctx.fillStyle='#ffe2a1';
    ctx.fillRect(p.x-3,p.y-8,6,3);
  }
}

drawSaltBasin(ground);
drawCircuit(ground);

function drawPickup(tile,time) {
  const p=circuit.point(tile.s,tile.lane);
  const bob=Math.sin(time*5+tile.s)*2;
  oval(pen,p.x,p.y+3,9,5,'#201e347d');
  if (!drawSprite(pen,tile.type,1,p.x,p.y-bob,23)) {
    oval(pen,p.x,p.y-bob,7,7,itemColors[tile.type]);
  }
}

function drawKart(kart,time) {
  const p=kartPoint(kart);
  oval(pen,p.x+2,p.y+4,14,9,'#17192a9e');
  pen.save();
  pen.translate(p.x,p.y);
  pen.rotate(p.angle+kart.steer*.24+(kart.spin ? kart.spin*9 : 0));
  pen.scale(1.13,1.13);
  if (kart.boost>0||kart.drifting) {
    for (let i=0;i<8;i++) {
      const t=(time*(kart.boost ? 15 : 10)+i*.147)%1;
      const side=i%2 ? -1 : 1;
      pen.globalAlpha=1-t;
      oval(pen,-9-t*(kart.boost ? 34 : 24),side*(5+t*6),
        2+t*3,1+t,kart.boost ? '#ffd08a' : '#ffe9ca');
    }
    pen.globalAlpha=1;
  }
  pen.rotate(-Math.PI/2);
  if (!drawSprite(pen,kart.sprite,0,0,0,36)) {
    polygon(pen,[[-7,-9],[7,-9],[7,4],[0,11],[-7,4]],kart.color);
  }
  if (kart.shield) {
    pen.beginPath();
    pen.arc(0,0,16,0,Math.PI*2);
    pen.strokeStyle='#9ee4d7';
    pen.lineWidth=1.5;
    pen.stroke();
  }
  pen.restore();
  if (kart.name==='TU') {
    polygon(pen,[[p.x-4,p.y-16],[p.x+4,p.y-16],[p.x,p.y-10]],'#ffefd4');
    label(pen,'07',p.x,p.y-20,10,'#fff2dc',950,'center','monospace');
  }
}

function timeCode(seconds) {
  return Math.floor(seconds/60)+':'+(seconds%60).toFixed(2).padStart(5,'0');
}

function drawHud(race) {
  const player=race.player;
  const lap=clamp(1+Math.floor(player.s/circuit.length),1,totalLaps);
  const position=race.order.indexOf(player)+1;
  pen.fillStyle='#162532f2';
  pen.fillRect(0,0,213,480);
  pen.fillStyle='#ffaa72';
  pen.fillRect(211,0,2,480);
  label(pen,'SALINA',18,47,32,'#ffe5bc',950);
  label(pen,'S P R I N T',20,69,15,'#ffae79',900);
  label(pen,'VASCA ROSA',20,98,11,'#adcbca',800,'left','monospace');

  pen.fillStyle='#52626b';
  pen.fillRect(18,115,176,1);
  label(pen,'POSIZIONE',19,137,10,'#adcbca',850,'left','monospace');
  label(pen,'GIRO',125,137,10,'#adcbca',850,'left','monospace');
  label(pen,String(position).padStart(2,'0'),16,181,42,'#ffb276',900,'left','monospace');
  label(pen,lap+' / '+totalLaps,125,174,23,'#ffe5bc',850,'left','monospace');
  for (const [index,kart] of race.order.entries()) {
    const y=209+index*26;
    if (kart===player) {
      pen.fillStyle='#fa976626';
      pen.fillRect(16,y-13,180,18);
    }
    label(pen,String(index+1).padStart(2,'0'),20,y,11,'#d1ccd0',750,'left','monospace');
    oval(pen,52,y-4,4,4,kart.color);
    label(pen,kart.name,64,y,12,kart===player ? '#ffbd88' : '#f5e1cb',800,'left','monospace');
    label(pen,String(kart.number).padStart(2,'0'),186,y,11,'#adcbca',750,'right','monospace');
  }
  pen.fillStyle='#52626b';
  pen.fillRect(18,322,176,1);
  label(pen,timeCode(race.time),19,351,25,'#ffe5bc',850,'left','monospace');
  label(pen,Math.round(player.speed*1.15)+' KM/H',20,375,12,'#adcbca',850,'left','monospace');
  pen.fillStyle='#3c4d58';
  pen.fillRect(20,390,168,5);
  pen.fillStyle=player.boost ? '#ffae79' : '#9ee4d7';
  pen.fillRect(20,390,(player.boost ? Math.min(player.boost/1.85,1) : player.charge)*168,5);
  label(pen,player.boost ? 'TURBO' : 'CARICA DERAPATA',20,410,10,'#adcbca',800,'left','monospace');
  pen.fillStyle='#31414b';
  pen.fillRect(19,426,175,35);
  if (player.item>=0) {
    pen.save();
    pen.translate(37,443);
    drawSprite(pen,player.item,1,0,0,25);
    pen.restore();
  }
  label(pen,player.item>=0 ? itemNames[player.item] : 'NESSUN OGGETTO',54,448,11,
    player.item>=0 ? itemColors[player.item] : '#adcbca',850,'left','monospace');
}

function drawStatus(race) {
  const player=race.player;
  if (race.status==='grid'||race.paused||race.status==='finished') {
    const title=race.paused ? 'PAUSA' : race.status==='grid' ? 'GRIGLIA DI PARTENZA' :
      race.order[0]===player ? 'VITTORIA' : 'TRAGUARDO';
    const detail=race.paused ? 'ESC  /  RIPRENDI' : race.status==='grid' ? 'INVIO  /  PARTI' :
      'P'+(race.order.indexOf(player)+1)+'  ·  '+timeCode(player.finish)+'  ·  INVIO PER RIPROVARE';
    polygon(pen,[[785,19],[1098,19],[1098,90],[764,90]],'#152635f5');
    label(pen,title,1081,52,27,'#ffe3bd',950,'right');
    label(pen,detail,1081,74,11,'#9ee4d7',850,'right','monospace');
  } else if (race.countdown>0||race.time<.72) {
    const count=Math.ceil(race.countdown);
    label(pen,count ? count===4 ? 'PRONTI' : String(count) : 'VIA!',620,80,56,'#ffe4b9',950,'center');
  }

  if (race.messageTime>0&&race.status==='racing') {
    pen.fillStyle='#172738ee';
    pen.fillRect(765,425,333,34);
    label(pen,race.message,1086,447,14,'#ffd5a1',900,'right','monospace');
  } else if (race.status==='grid') {
    label(pen,'3 GIRI  /  4 KART',1098,449,12,'#ffdfb8',900,'right','monospace');
  }
}

function drawRace(race) {
  pen.drawImage(terrain,0,0);
  for (const tile of race.items) if (tile.ready<=race.time) drawPickup(tile,race.time);
  for (const trap of race.traps) {
    const p=circuit.point(trap.s,trap.lane);
    oval(pen,p.x,p.y,11,6,'#142935');
    oval(pen,p.x-2,p.y,7,3,'#835848');
  }
  for (const kart of race.grid.slice().sort((a,b)=>kartPoint(a).y-kartPoint(b).y)) drawKart(kart,race.time);
  drawHud(race);
  drawStatus(race);
}


function drawMenu() {
  pen.fillStyle='#0c3039';
  pen.fillRect(0,0,1120,480);
  if (menuArt.complete && menuArt.naturalWidth) {
    const scale=canvas.width/menuArt.naturalWidth;
    const visibleHeight=canvas.height/scale;
    pen.drawImage(menuArt,0,(menuArt.naturalHeight-visibleHeight)*.50,menuArt.naturalWidth,
      visibleHeight,0,0,canvas.width,canvas.height);
  }
  const shade=pen.createLinearGradient(0,0,535,0);
  shade.addColorStop(0,'#06212ee8');
  shade.addColorStop(.59,'#06212e99');
  shade.addColorStop(1,'#06212e00');
  pen.fillStyle=shade;
  pen.fillRect(0,0,535,480);
  label(pen,'VASCA ROSA    /    3 GIRI',49,109,14,'#ffc69f',800,'left','monospace');
  label(pen,'SALINA',43,190,84,'#fff0d3',950);
  label(pen,'SPRINT',43,251,80,'#ffd597',950);
  pen.fillStyle='#ffc170';
  pen.fillRect(45,276,202,46);
  label(pen,'VAI IN GRIGLIA   ↵',62,305,15,'#152c32',900,'left','monospace');
  label(pen,'FRECCE  /  GUIDA',48,357,12,'#ffecdb',750,'left','monospace');
  label(pen,'SHIFT  /  DERAPA      SPAZIO  /  OGGETTO',48,379,11,'#ffecdb',750,'left','monospace');
}
