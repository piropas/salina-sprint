'use strict';

const circuit = (() => {
  const anchors = [
    [273,282], [359,297], [432,338], [520,350], [600,319], [667,356],
    [790,364], [908,332], [979,257], [959,173], [867,126], [768,144],
    [693,215], [603,204], [552,140], [457,126], [363,143], [285,202]
  ];
  const width = 31;
  const samples = [];
  let length = 0;
  let previous;
  for (let i = 0; i < anchors.length; i++) {
    const points = [-1,0,1,2].map(n => anchors[(i+n+anchors.length)%anchors.length]);
    for (let step = 0; step < 32; step++) {
      const t = step/32;
      const coords = [0,1].map(axis => {
        const [a,b,c,d] = points.map(p => p[axis]);
        return b + .5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*b-a-3*c+d)));
      });
      const [x,y] = coords;
      if (previous) length += Math.hypot(x-previous.x,y-previous.y);
      previous = {x,y,length};
      samples.push(previous);
    }
  }
  length += Math.hypot(samples[0].x-previous.x,samples[0].y-previous.y);
  samples.push({...samples[0],length});
  const wrap = distance => (distance%length+length)%length;
  function point(distance, lane = 0) {
    const s = wrap(distance);
    let lo = 0;
    let hi = samples.length-1;
    while (hi-lo>1) {
      const mid = (lo+hi)>>1;
      if (samples[mid].length>s) hi=mid;
      else lo=mid;
    }
    const a=samples[lo], b=samples[hi];
    const blend=(s-a.length)/(b.length-a.length);
    const angle=Math.atan2(b.y-a.y,b.x-a.x);
    return {x:a.x+(b.x-a.x)*blend-Math.sin(angle)*lane,
      y:a.y+(b.y-a.y)*blend+Math.cos(angle)*lane,angle};
  }
  function bend(distance) {
    const delta=point(distance+19).angle-point(distance-19).angle;
    return Math.atan2(Math.sin(delta),Math.cos(delta));
  }
  const chute = {from:samples[32*3].length+5,to:samples[32*6].length-9};
  const items = [70,259,505,765,1050,1300,1490].filter(s=>s<length-75).flatMap(
    (s,row)=>[-17,0,17].map((lane,column)=>({s,lane,type:(row+column)%4,ready:0}))
  );
  return {samples,length,point,bend,wrap,width,chute,items};
})();
