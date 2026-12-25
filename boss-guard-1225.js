// R10+ chapter bosses. One bounded shield, no RNG or new saved fields.
// A hit is applied once, and only after the existing flight/contact resolves.
(function(root){
  'use strict';
  function capacity(round,maxHp){
    return round>=10&&round%5===0?Math.max(4,Math.floor(maxHp*.08)):0;
  }
  function hit(hp,shield,raw){
    raw=Math.max(1,Math.round(raw));
    shield=Math.max(0,shield||0);
    const absorbed=Math.min(shield,raw);
    const damage=Math.min(hp,raw-absorbed);
    return {hp:hp-damage,shield:shield-absorbed,absorbed,damage,broken:shield>0&&absorbed===shield};
  }
  function paint(g,x,y,r,remaining,max,phase,lite){
    if(max<=0&&phase<0)return;
    const t=phase,breaking=t>=0&&t<=1;
    if(remaining<=0&&!breaking)return;
    const count=lite?6:12, open=breaking?1+1.15*Math.sin(Math.PI*.5*t):1;
    g.save();g.translate(x,y);g.lineJoin='round';
    const a=breaking?Math.pow(1-t,.75):.64;
    const width=Math.max(1,r*.026);
    for(let i=0;i<count;i++){
      const p0=(i/count)*Math.PI*2, p1=p0+.83*Math.PI*2/count, pm=(p0+p1)*.5;
      const dx=breaking?Math.cos(pm)*r*.70*t:0,dy=breaking?Math.sin(pm)*r*.78*t:0;
      const z=breaking?Math.PI*t*(i%2?-.32:.32):0;
      g.save();g.translate(dx,dy);g.rotate(z);g.globalAlpha=a;
      g.strokeStyle=breaking?'#fff5cb':'#79e9ff';g.fillStyle=breaking?'#ffd68e':'#5eaad1';
      g.lineWidth=width;g.beginPath();g.moveTo(Math.cos(p0)*r*open,Math.sin(p0)*r*1.15*open);g.lineTo(Math.cos(pm)*r*1.07*open,Math.sin(pm)*r*1.21*open);g.lineTo(Math.cos(p1)*r*open,Math.sin(p1)*r*1.15*open);g.stroke();
      if(breaking){g.lineTo(Math.cos(pm)*r*.72*open,Math.sin(pm)*r*.85*open);g.closePath();g.globalAlpha=a*.64;g.fill()}
      g.restore();
    }
    if(breaking&&!lite){g.globalAlpha=.75*(1-t);g.strokeStyle='#d7f8ff';g.lineWidth=width*1.3;g.beginPath();g.ellipse(0,0,r*(.8+1.55*t),r*(.6+1.2*t),.13,0,Math.PI*2);g.stroke();}
    g.restore();
  }
  root.BossGuard1225={capacity,hit,paint};
})(typeof window==='undefined'?globalThis:window);
