// Only the game engine changes health. This track covers the full approach and retreat.
const DuelMotion=(()=>{
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>1-(1-clamp(x))**3;
  const soft=x=>{x=clamp(x);return x*x*(3-2*x)};
  const mix=(a,b,n)=>a+(b-a)*n,TAU=Math.PI*2;
  const presets={
    novice:[130,285,230],heavy:[170,290,265],shot:[95,195,205],
    boss:[200,310,240],special:[300,330,310]};
  function begin(side,kind,t,tempo,lite,o={}){
    const p=presets[kind]||presets.novice;
    return {side,kind,t,prep:o.prep??p[0],travel:o.travel??p[1],retreat:p[2],
      scale:Math.max(.014,tempo*(lite?.38:1)),contact:null,back:null,ranged:kind==='shot',guard:!!o.guard};
  }
  function sample(a,t,b,lite){
    const {h1,h2,y,hh,bh,w,h}=b;
    const make=x=>({x,y,lean:0,wide:1,tall:1,lift:0});
    const hero=make(h1),boss=make(h2);
    if(!a||lite)return {hero,boss,a,phase:!a?'idle':a.back!==null?'return':a.contact!==null?'contact':'windup',step:0};
    const t1=(t-a.t)/a.scale,side=a.side,dir=side==='hero'?1:-1;
    const u=side==='hero'?hero:boss,target=side==='hero'?boss:hero;
    // Ranged caster never leaves the home X. Only the opponent advances on a counter.
    if(side==='hero'&&a.job==='mage'){
      const phase=a.back!==null?'return':a.contact!==null?'contact':t1<a.prep?'windup':'cast';
      const easeOut=a.back===null?1:1-soft((t-a.back)/(a.retreat*a.scale));
      const hold=easeOut*soft(t1/Math.max(50,a.prep));
      hero.y-=h*.013*Math.sin(hold*Math.PI*.55);
      hero.lean=-.041*hold;
      return {hero,boss,a,phase,step:0,amount:0};
    }
    const knight=a.side==='hero'&&a.job==='sword', mage=a.side==='hero'&&a.job==='mage';
    const from=u.x;
    // Anchor distances to the live viewport; silhouettes overlap only at the weapon edge.
    const reach=Math.min((h2-h1)*.437,hh*.20+bh*.16);
    const end=a.ranged?mix(h1,h2,.431):target.x-dir*reach;
    let n=0,p=0,phase='windup',step=0;
    if(a.back!==null){
      p=clamp((t-a.back)/(a.retreat*a.scale));
      n=1-soft(p);phase=p>=1?'idle':'return';
      u.lean=-dir*Math.sin(p*Math.PI)*.082;
      u.lift=Math.sin(p*Math.PI)*(mage?13:knight?5:a.ranged?3:9)*(h/240);
      if(knight)u.tall=1-.07*Math.sin(p*Math.PI);
    }else if(t1<a.prep){
      p=soft(t1/a.prep);
      n=-(knight?.123:mage?.04:.094)*Math.sin(p*Math.PI*.76);
      u.lean=-dir*p*(knight?.215:mage?.063:side==='hero'?.172:.107);
      u.wide=1+p*(knight?.085:mage?.015:.065);u.tall=1-p*(knight?.105:mage?.015:.069);
    }else if(t1<a.prep+a.travel){
      phase='advance';p=clamp((t1-a.prep)/a.travel);
      n=mix(knight?-.084:mage?-.024:-.064,1,knight?Math.pow(soft(p),1.36):soft(p));
      step=Math.abs(Math.sin(p*Math.PI*(side==='hero'?3:2)));
      u.lean=dir*(knight?.25:mage?.062:side==='hero'?.181:.15)*Math.sin(p*Math.PI*.8);
      u.lift=(knight?step*3.7:mage?Math.sin(p*Math.PI)*12:step*(side==='hero'?8.4:11.2))*(h/240);
      u.wide=1+(knight?.06:mage?.018:.048)*step;u.tall=1+(mage?.065:.025)*step;
    }else {
      phase=a.contact===null&&a.ranged?'cast':'contact';
      n=1;p=a.contact===null?0:clamp((t-a.contact)/(138*a.scale));
      u.lean=dir*(knight?.20:a.ranged?.06:.146)*(1-p);
      if(mage)u.lift=(a.contact===null?3:5*(1-p))*h/240;
      u.wide=1+.074*(1-p);u.tall=1-.054*(1-p);
    }
    u.x=mix(from,end,n);u.y=y-u.lift;
    return {hero,boss,a,phase,step,amount:p};
  }
  function ground(g,p,t,w,h,color){
    if(!p.a||p.phase==='idle')return;
    const isHero=p.a.side==='hero',u=isHero?p.hero:p.boss,tar=isHero?p.boss:p.hero;
    const y=u.y+u.lift;
    g.save();
    if(p.phase==='windup'&&!isHero){
      const k=Math.min(1,(t-p.a.t)/p.a.scale/p.a.prep),s=Math.min(w*.153,h*.178);
      g.translate(tar.x,y+3);g.scale(1,.34);
      g.lineWidth=2.2;g.globalAlpha=.22+k*.64;g.strokeStyle=color;
      g.beginPath();g.arc(0,0,s*(1.25-k*.23),0,TAU);g.stroke();
      g.lineWidth=1.6;g.setLineDash([5,4]);g.beginPath();g.arc(0,0,s*.76,0,TAU);g.stroke();g.setLineDash([]);
      g.fillStyle=color;
      for(let i=0;i<4;i++){
        g.rotate(TAU/4);g.beginPath();g.moveTo(s*1.22,-s*.1);g.lineTo(s*1.01,0);g.lineTo(s*1.22,s*.1);g.closePath();g.fill()
      }
    }
    if(p.phase==='advance'){
      const width=Math.min(62,w*.153)*(1+p.step*.19),dir=isHero?1:-1,back=u.x-dir*width*.72,py=y-3;
      const glow=g.createLinearGradient(back,py,u.x,py);
      glow.addColorStop(0,'#ffffff00');glow.addColorStop(.65,color+'38');glow.addColorStop(1,color+'b4');
      g.fillStyle=glow;
      for(let i=0;i<4;i++){
        const ht=4+i*3;
        g.beginPath();g.moveTo(back-dir*i*4,py-ht*.5);g.lineTo(u.x-dir*i*6,py-ht);g.lineTo(u.x-dir*i*6,py-ht-2);g.fill()
      }
    }
    g.restore()
  }
  function clash(g,fx,t,w,h,lite){
    if(!fx||lite)return;
    const p=clamp((t-fx.t)/fx.duration);if(p>=1)return;
    const x=fx.x*w,y=fx.y*h,k=1-p,r=Math.min(w*.16,h*.27)*(fx.special?1.33:1);
    g.save();g.translate(x,y);g.rotate(fx.side==='boss'? .38 : -.46);
    const a=g.createRadialGradient(0,0,0,0,0,r*(.5+ease(p)*.51));
    a.addColorStop(0,'#fffde8');a.addColorStop(.24,fx.tint);
    a.addColorStop(.67,fx.tint+'30');a.addColorStop(1,fx.tint+'00');
    g.globalAlpha=k*k*.9;g.fillStyle=a;g.fillRect(-r,-r,2*r,2*r);
    g.globalAlpha=k;g.lineWidth=3*k+1;g.strokeStyle=fx.guard?'#e1feff':'#fff3dd';
    g.beginPath();g.ellipse(0,0,r*(.22+ease(p)*.69),r*(.13+ease(p)*.43),0,-1.68,1.84);g.stroke();
    for(let i=0;i<(fx.special?13:9);i++){
      g.rotate(2.399);const s=r*(.37+i%4*.2)*ease(p+.13);
      g.fillStyle=i%3?fx.tint:'#fff2d4';
      g.beginPath();g.moveTo(s,0);g.lineTo(s*(.27+p*.43),-3*k);g.lineTo(s*.2,1*k);g.closePath();g.fill()
    }
    g.restore()
  }
  return {begin,sample,ground,clash};
})();

// The book is original vector game art. The face, costume, and staff are in the dedicated sprite.
const CareerKit=(()=>{
  function grimoire(g,hx,hy,h,casting,t){
    const x=hx-h*(casting?.40:.435),y=hy-h*.48-h*.014*Math.sin(t*3);
    g.save();g.translate(x,y);g.rotate(-.16+Math.sin(t*2.3)*.085);g.scale(h/130,h/130);
    const grad=g.createRadialGradient(0,0,0,0,0,casting?33:22);
    grad.addColorStop(0,casting?'#d9bcfab3':'#7d67bc74');grad.addColorStop(1,'#8c6afe00');g.fillStyle=grad;
    g.beginPath();g.arc(0,0,casting?33:22,0,Math.PI*2);g.fill();
    g.lineJoin='round';g.lineWidth=1.35;
    g.beginPath();g.moveTo(-14,-8);g.quadraticCurveTo(-6,-11,0,-5);g.quadraticCurveTo(8,-11,14,-8);g.lineTo(16,6);g.quadraticCurveTo(5,4,0,10);g.quadraticCurveTo(-10,6,-16,9);g.closePath();
    g.fillStyle='#26274d';g.fill();g.strokeStyle='#d9ab79';g.stroke();
    g.beginPath();g.moveTo(-12,-7);g.quadraticCurveTo(-6,-9,0,-3);g.quadraticCurveTo(8,-9,12,-8);g.lineTo(14,4);g.quadraticCurveTo(7,2,0,8);g.quadraticCurveTo(-6,3,-14,6);g.closePath();
    g.fillStyle='#e9e4fa';g.fill();g.strokeStyle='#8a6dab';g.stroke();
    g.beginPath();g.moveTo(0,-4);g.lineTo(0,7);g.stroke();
    g.lineWidth=.9;
    for(let i=0;i<3;i++){
      g.beginPath();g.moveTo(-10,-4+i*2.4);g.quadraticCurveTo(-5,-5+i*2.4,-2,-1+i*2.3);g.stroke();
      g.beginPath();g.moveTo(3,0+i*2.1);g.quadraticCurveTo(7,-4+i*2.1,10,-4+i*2.1);g.stroke();
    }
    if(casting){
      g.globalAlpha=.89;g.strokeStyle='#fbdeff';g.lineWidth=1.4;g.beginPath();g.ellipse(0,1,20,13,0,-.2,3.9);g.stroke();
      g.fillStyle='#fff3d6';g.beginPath();g.moveTo(0,-18);g.lineTo(3,-12);g.lineTo(0,-7);g.lineTo(-3,-12);g.fill();
    }
    g.restore()
  }
  return {grimoire};
})();
