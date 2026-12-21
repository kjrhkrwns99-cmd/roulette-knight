// Combat feedback only: no changes to combat outcomes or skill travel.
const ImpactFeel = (() => {
  const profiles = {
    normal:{buzz:[23],shake:5.8,flinch:.84,hold:54,reach:39,flash:.48},
    heavy:{buzz:[38,26,23],shake:8.5,flinch:1.24,hold:82,reach:51,flash:.62},
    crit:{buzz:[31,24,62],shake:10.2,flinch:1.43,hold:102,reach:61,flash:.71},
    finish:{buzz:[46,31,76],shake:11.6,flinch:1.55,hold:102,reach:69,flash:.75},
    guard:{buzz:[14],shake:0,flinch:0,hold:0,reach:0,flash:0},
    hurt:{buzz:[52,34,23],shake:7,flinch:0,hold:0,reach:43,flash:0},
    tick:{buzz:null,shake:0,flinch:.18,hold:0,reach:17,flash:.11}
  };
  function haptic(style,{on,visible,active,vibrate}){
    const pattern=profiles[style]?.buzz;
    if(!on||!visible||!active||!pattern||typeof vibrate!=='function')return 'skipped';
    try{return vibrate(pattern.length===1?pattern[0]:pattern.slice())?'requested':'unavailable';}
    catch{return 'unavailable';}
  }
  function recoil(style,elapsed,k){
    const amp=profiles[style]?.shake||0;
    const p=Math.max(0,elapsed); if(p>230||!amp)return [0,0];
    const sign=style==='hurt'?-1:1;
    return [sign*amp*k*(Math.exp(-p/54)-.79*Math.exp(-((p-55)**2)/660)),
      -.23*amp*k*Math.exp(-p/72)*Math.cos(p/15)];
  }
  function ink(g,o,p,k,lite){
    if(o.kind==='tick'||o.kind==='guard'||p>=1)return;
    const hurt=o.kind==='hurt',large=/^(crit|finish|heavy)$/.test(o.kind);
    const a=(1-p)**1.85,r=o.reach*k*(.41+.85*(1-(1-p)**3));
    g.save();g.translate(o.x,o.y);
    if(!lite){
      const glow=g.createRadialGradient(0,0,1,0,0,r*.91);
      glow.addColorStop(0,hurt?'#ff677dbb':'#fff8e6e0');glow.addColorStop(.22,o.color+'91');glow.addColorStop(1,o.color+'00');
      g.globalAlpha=a*.66;g.fillStyle=glow;g.fillRect(-r,-r,r*2,r*2);
      const n=large?9:6;
      g.globalAlpha=a*.83;
      for(let i=0;i<n;i++){
        const th=i*2.39996+.2,cs=Math.cos(th),sn=Math.sin(th),ext=.58+(i%4)*.16;
        g.strokeStyle=i%3===0?'#fff5cf':o.color;g.lineWidth=(i%3===0?2.55:1.3)*k;
        g.beginPath();g.moveTo(cs*r*.36,sn*r*.30);
        g.lineTo(cs*r*ext,sn*r*ext*.78);g.stroke();
      }
    }
    g.globalAlpha=a*(lite?.63:.9);g.strokeStyle=o.color;g.lineWidth=(lite?1.7:2.9)*k;
    g.beginPath();g.ellipse(0,0,r,r*.62,-.20,.08,Math.PI*1.9);g.stroke();
    if(large&&!lite){
      g.globalAlpha=a*.42;g.lineWidth=1.4*k;
      g.beginPath();g.ellipse(0,0,r*1.23,r*.81,-.20,.22,Math.PI*1.78);g.stroke();
    }
    g.restore();
  }
  return {profiles,haptic,recoil,ink};
})();
