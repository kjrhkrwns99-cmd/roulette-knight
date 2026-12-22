// Contact-only presentation. HP, shot flight, RNG, saves and timers are owned by the game.
window.ChainImpact1221=(()=>{
  const families=[
    {x:.22,y:.34,r:.045,hz:195,end:94,tone:'sine',noise:750},
    {x:.065,y:.04,r:.21,hz:510,end:118,tone:'triangle',noise:3100},
    {x:.145,y:.08,r:-.12,hz:340,end:138,tone:'triangle',noise:1500},
    {x:.28,y:.05,r:.072,hz:1250,end:430,tone:'sine',noise:5400},
    {x:.31,y:.18,r:-.18,hz:291,end:66,tone:'triangle',noise:1250}
  ];
  function boss(round){return families[Math.floor(Math.max(0,(round||1)-1)/5)%families.length];}
  function streak(part){return Math.min(3,1+(Number.isInteger(part)?Math.max(0,part):0));}
  function paint(g,o,p,k,lite){
    if(!o.skillKey&&!o.critical)return;
    const step=o.streak||1,ult=/Ultimate$/.test(o.skillKey),mage=/^(arcane|thunder|meteor|mage)/.test(o.skillKey),crit=o.critical;
    if(step===1&&!ult&&!crit&&!o.fracture)return;
    const ink=mage?'#cdbaff':'#b5f3ff',dim=mage?'#7526e4':'#095f99',fade=Math.pow(1-p,1.35);
    const size=(17+step*7+(ult?19:0))*(.83+.53*p)*k;
    g.save();g.translate(o.x,o.y);g.lineCap='round';g.lineJoin='round';
    function trace(color,w,a,fn){
      g.lineWidth=w*k;g.strokeStyle=color;g.globalAlpha=fade*a;
      g.beginPath();fn();g.stroke();
    }
    function diamond(r,rotation,axes=1){for(let i=0;i<=4;i++){
      const a=rotation+i*Math.PI/2,x=Math.cos(a)*r,y=Math.sin(a)*r*axes;
      i?g.lineTo(x,y):g.moveTo(x,y);
    }}
    if(mage){
      trace(dim,6,.65,()=>g.ellipse(0,0,size*1.12,size*.80,-.22,0,Math.PI*2));
      trace(ink,2.0,.9,()=>g.ellipse(0,0,size*1.12,size*.80,-.22,0,Math.PI*2));
      trace('#eee7ff',1.08,.83,()=>diamond(size,Math.PI*.25+(lite?0:p*.30),.75));
      if(ult&&step>=2){
        trace('#c094ff',2.2,.92,()=>diamond(size*.72,0,.76));
        trace('#fff4cc',2.1,.88,()=>g.ellipse(0,0,size*.51,size*.47,.2,0,Math.PI*2));
      }
    } else if(o.skillKey) {
      for(let i=0;i<(lite?1:step);i++){
        const angle=-.37+(i-1)*.38;
        g.save();g.rotate(angle);
        const slash=()=>{g.moveTo(-size,-size*.24);g.quadraticCurveTo(0,size*.58,size,size*.02);};
        trace(dim,8,.76,slash);trace(ink,2.5,.98,slash);
        g.restore();
      }
      if(ult)trace('#fff4cc',2.2,.85,()=>diamond(size,.75,.88));
    }
    if(step>=2||ult||crit){
      const count=lite?2:ult?9:crit?7:4, reach=size*(.75+1.5*p);
      const glow=crit?'#ffe19c':ink;
      for(let i=0;i<count;i++){
        const ang=(i+.35)*Math.PI*2/count+(mage?.25:-.35),x=Math.cos(ang)*reach,y=Math.sin(ang)*reach*.66;
        const s=(ult?7:4)*(1-p);
        trace(glow,ult?2.24:1.64,.88,()=>{g.moveTo(x-s,y);g.lineTo(x,y+s*.8);g.lineTo(x+s*.82,y-s*.4);});
      }
      if(!lite&&(ult||crit)){
        trace(crit?'#ffeecc':ink,ult?3:2,.68,()=>g.ellipse(0,0,reach,reach*.62,-.22,0,Math.PI*2));
      }
    }
    if(o.fracture){
      const rim=size*(1.2+p*.85);
      trace('#fff5d5',lite?2:3,.95,()=>diamond(rim,.78,.84));
      trace('#ffb971',2,.96,()=>{g.moveTo(-rim*.24,-rim*.7);g.lineTo(.11*rim,-.2*rim);g.lineTo(-.16*rim,.07*rim);g.lineTo(.28*rim,.54*rim);});
      if(!lite)for(let i=0;i<6;i++){const a=i*1.0472+p*.35;trace('#f9e0b6',2,.84,()=>{g.moveTo(Math.cos(a)*rim*.82,Math.sin(a)*rim*.62);g.lineTo(Math.cos(a+.10)*rim*1.24,Math.sin(a+.10)*rim*.95);});}
    }
    if(crit){
      trace('#ffcc70',2.35,.97,()=>diamond(size*1.27,0,.72));
      if(!lite)for(let i=0;i<4;i++){
        const a=i*Math.PI/2,bx=Math.cos(a)*size,by=Math.sin(a)*size*.76;
        trace('#fff7da',2.3,.88,()=>{g.moveTo(bx,by);g.lineTo(bx*1.32,by*1.32);});
      }
    }
    g.restore();
  }
  return {boss,streak,paint};
})();
