'use strict';

const racers = [
  ['TU','#54d9c7',7], ['MICA','#ff895a',41], ['LUME','#ffc652',22], ['VIOLA','#ba9df4',63]
];
const itemNames = ['NITRO','CRISTALLI','SCUDO','OLIO'];
const itemColors = ['#ffcc6c','#f7a5cd','#9ee4d7','#fba271'];
const totalLaps = 3;
const clamp = (x,min,max) => Math.max(min,Math.min(x,max));

function newRace() {
  const grid = racers.map(([name,color,number],i)=>({
    name,color,number,sprite:i,s:-7-Math.floor(i/2)*26,lane:i%2 ? 14 : -14,
    speed:0, steer:0, charge:0, boost:0, spin:0, cooldown:0,
    item:-1, drifting:false, finish:0, chute:false, shield:0
  }));
  return {
    grid, player:grid[0], items:circuit.items.map(tile=>({...tile})), traps:[],
    effects:[], time:0, countdown:3.75, status:'grid', paused:false,
    order:grid.slice(), message:'', messageTime:0, previousSpace:false
  };
}

function signal(race,message,notes) {
  race.message = message;
  race.messageTime = 1.65;
  rallyAudio.cue(notes);
}

function useItem(race,kart) {
  if (kart.item===0) {
    kart.boost=Math.max(kart.boost,1.85);
    signal(race,'NITRO  /  TURBO',[330,494,660]);
  }
  if (kart.item===1) {
    kart.charge=1;
    kart.boost=Math.max(kart.boost,.95);
    signal(race,'CRISTALLI  /  RIPRESA',[440,587,698]);
  }
  if (kart.item===2) {
    kart.shield=4.5;
    signal(race,'SCUDO ATTIVO',[392,523,659]);
  }
  if (kart.item===3) {
    race.traps.push({s:kart.s-19,lane:kart.lane,until:race.time+13,owner:kart});
    signal(race,'OLIO IN PISTA',[294,196]);
  }
  kart.item=-1;
}

function drivePlayer(race,input,dt) {
  const kart=race.player;
  const bend=circuit.bend(kart.s+24);
  const direction=Number(input.right)-Number(input.left);
  const drifting=input.drift&&direction!==0&&kart.speed>60&&!kart.spin;
  const onSalt=Math.abs(kart.lane)>24;
  if (kart.drifting&&!drifting&&kart.charge>.42) {
    kart.boost=Math.max(kart.boost,.46+kart.charge*.95);
    signal(race,'DERAPATA  /  TURBO',[392,587,784]);
  }
  if (drifting) kart.charge=clamp(kart.charge+dt*(.95+Math.abs(bend)*1.62),0,1);
  else kart.charge=0;
  kart.drifting=drifting;
  kart.steer+=(direction-kart.steer)*Math.min(1,dt*9);
  const slide=bend*kart.speed*.31*(drifting ? .42 : 1);
  kart.lane=clamp(kart.lane+(kart.steer*(drifting ? 31 : 67)-slide)*dt,-36,36);
  const cap=kart.boost>0 ? 188 : onSalt ? 72 : 136;
  const acceleration=input.brake ? -205 : input.throttle ? 104 : -67;
  const dragLimit=Math.max(cap,kart.speed-132*dt);
  kart.speed=clamp(kart.speed+acceleration*dt,0,dragLimit);
  const position=circuit.wrap(kart.s);
  if (!kart.chute&&position>=circuit.chute.from&&position<circuit.chute.from+20&&kart.lane>7&&kart.boost>0) {
    kart.chute=true;
    signal(race,'SCORCIATOIA APERTA',[440,660,880]);
  }
  if (kart.chute&&position>=circuit.chute.to) kart.chute=false;
  if (input.item&&!race.previousSpace&&kart.item>=0) useItem(race,kart);
  race.previousSpace=input.item;
}

function driveRival(kart,index,time,dt) {
  const corner=Math.abs(circuit.bend(kart.s+25));
  const rhythm=Math.sin(time*1.22+index*2.7);
  const targetLane=16*Math.sin(kart.s*.012+index)+5*rhythm;
  const targetSpeed=116-index*2.1-20*corner+7*rhythm+(kart.boost ? 27 : 0);
  kart.steer=clamp((targetLane-kart.lane)*.08,-1,1);
  kart.lane+=(targetLane-kart.lane)*dt*2.1;
  kart.speed+=clamp(targetSpeed-kart.speed,-78*dt,90*dt);
}

function updateRace(race,input,dt) {
  if (race.paused||race.status==='grid'||race.status==='finished') return;
  if (race.countdown>0) {
    const before=Math.ceil(race.countdown);
    race.countdown=Math.max(0,race.countdown-dt);
    if (Math.ceil(race.countdown)<before) rallyAudio.cue([race.countdown ? 330 : 660]);
    return;
  }
  race.time+=dt;
  for (const [index,kart] of race.grid.entries()) {
    if (kart.finish) continue;
    kart.boost=Math.max(0,kart.boost-dt);
    kart.shield=Math.max(0,kart.shield-dt);
    kart.cooldown=Math.max(0,kart.cooldown-dt);
    if (kart.spin>0) {
      kart.spin=Math.max(0,kart.spin-dt);
      kart.speed=Math.max(30,kart.speed-60*dt);
    } else if (index===0) drivePlayer(race,input,dt);
    else driveRival(kart,index,race.time,dt);
    kart.s+=kart.speed*dt*(kart.chute ? 1.37 : 1);
    if (kart.s>=totalLaps*circuit.length) kart.finish=race.time;
  }
  const player=race.player;
  for (const rival of race.grid.slice(1)) {
    if (player.cooldown||Math.abs(rival.s-player.s)>10||Math.abs(rival.lane-player.lane)>10) continue;
    if (!player.shield) player.speed*=.91;
    rival.speed*=.92;
    player.lane=clamp(player.lane+(player.lane<rival.lane ? -7 : 7),-36,36);
    player.cooldown=.7;
  }
  for (const tile of race.items) {
    if (tile.ready>race.time) continue;
    for (const kart of race.grid) {
      const delta=circuit.wrap(kart.s-tile.s+circuit.length/2)-circuit.length/2;
      if (Math.abs(delta)>10||Math.abs(kart.lane-tile.lane)>8||kart.finish) continue;
      if (kart===player&&kart.item>=0) continue;
      tile.ready=race.time+5;
      if (kart===player) {
        kart.item=tile.type;
        signal(race,itemNames[tile.type]+' RACCOLTO',[523,698,880]);
      } else if (tile.type===3) {
        race.traps.push({s:kart.s-18,lane:kart.lane,until:race.time+5,owner:kart});
      } else if (tile.type===2) kart.shield=2.8;
      else kart.boost=.42;
      break;
    }
  }
  for (const trap of race.traps) {
    for (const kart of race.grid) {
      if (trap.until<=race.time||kart===trap.owner||kart.spin||kart.finish) continue;
      if (Math.abs(circuit.wrap(kart.s-trap.s+circuit.length/2)-circuit.length/2)>9||Math.abs(trap.lane-kart.lane)>9) continue;
      if (!kart.shield) {
        kart.spin=.7;
        kart.speed*=.68;
        if (kart===player) signal(race,'OLIO  /  TESTACODA',[262,196]);
      }
      trap.until=race.time;
    }
  }
  race.traps=race.traps.filter(trap=>trap.until>race.time);
  race.effects=race.effects.filter(effect=>effect.until>race.time);
  race.order.sort((a,b)=>{
    if (a.finish&&b.finish) return a.finish-b.finish;
    if (a.finish||b.finish) return a.finish ? -1 : 1;
    return b.s-a.s;
  });
  if (player.finish) {
    race.status='finished';
    rallyAudio.cue(race.order[0]===player ? [392,494,587,784] : [392,330,294]);
  }
}

function kartPoint(kart) {
  const normal=circuit.point(kart.s,kart.lane);
  if (!kart.chute) return normal;
  const {from,to}=circuit.chute;
  const a=circuit.point(from,14);
  const b=circuit.point(to,kart.lane);
  const t=clamp((circuit.wrap(kart.s)-from)/(to-from),0,1);
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,angle:Math.atan2(b.y-a.y,b.x-a.x)};
}
