// Original, dependency-free illustrations rendered on the existing arena canvas.
// Times in SKILL are release + first contact. Extra hits do not consume spins.
const ChronoFX = (() => {
  const SKILL = {
    mooncut:       {type:'sword', hue:'#66e3ff',wind:185,flight:545,tail:365},
    crossblade:    {type:'cross', hue:'#62c7ff',wind:240,flight:565,tail:410},
    swordstorm:    {type:'storm', hue:'#a3ecff',wind:225,flight:590,tail:525},
    arcane:        {type:'orb',   hue:'#c79cff',wind:200,flight:650,tail:390},
    meteor:        {type:'fall',  hue:'#ffad54',wind:255,flight:670,tail:520},
    thunder:       {type:'bolt',  hue:'#bdacff',wind:285,flight:580,tail:540},
    swordUltimate: {type:'gate',  hue:'#5ae2ff',wind:420,flight:730,tail:850},
    mageUltimate:  {type:'star',  hue:'#d3a8ff',wind:510,flight:775,tail:920}
    ,basic: {type:'sword',hue:'#d4e9ff',wind:155,flight:475,tail:310}
    ,heavy: {type:'cross',hue:'#ffc379',wind:210,flight:535,tail:385}
    ,fire: {type:'fire',hue:'#ff873d',wind:175,flight:590,tail:450}
    ,firestorm: {type:'firestorm',hue:'#ffa540',wind:225,flight:620,tail:490}
    ,bomb: {type:'bomb',hue:'#ffc25d',wind:210,flight:610,tail:500}
    ,poison: {type:'venom',hue:'#85ec67',wind:145,flight:535,tail:345}
    ,dark: {type:'orb',hue:'#c79cff',wind:155,flight:540,tail:390}
    ,gem: {type:'gem',hue:'#5debe8',wind:190,flight:590,tail:440}
    ,shield: {type:'gate',hue:'#89deff',wind:155,flight:500,tail:365}
  };
  const ranged=type=>!['sword','cross','storm','gate'].includes(type);
  const TAU=Math.PI*2;
  let effect=null;let after=null;let echo=null;
  const sat=x=>Math.min(1,Math.max(0,x));const smooth=x=>{x=sat(x);return x*x*(3-2*x)};
  const ease=x=>1-(1-sat(x))**3;
  const mix=(a,b,p)=>a+(b-a)*p;
  const polygon=(g,cx,cy,r,n,a=0)=>{
    g.beginPath();
    for(let i=0;i<n;i++){const t=a+i*TAU/n,x=cx+Math.cos(t)*r,y=cy+Math.sin(t)*r;i?g.lineTo(x,y):g.moveTo(x,y)}
    g.closePath();
  };
  function paint(g,style,x,y,r){
    const a=g.createRadialGradient(x,y,0,x,y,r);
    a.addColorStop(0,'#fffce9');a.addColorStop(.26,style);
    a.addColorStop(.55,style+'54');a.addColorStop(1,style+'00');
    g.fillStyle=a;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()
  }
  function link(g,p,width,color){
    g.beginPath();g.moveTo(p[0][0],p[0][1]);
    p.slice(1).forEach(([x,y])=>g.lineTo(x,y));
    g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.strokeStyle=color;g.stroke()
  }
  function glyph(g,x,y,r,ratio,spirit,t,alpha){
    g.save();g.translate(x,y);g.scale(1,ratio);g.rotate(t);
    g.strokeStyle=spirit;g.globalAlpha*=alpha;
    g.lineWidth=Math.max(1, r*.025);g.beginPath();g.arc(0,0,r,0,TAU);g.stroke();
    g.lineWidth*=.75;g.beginPath();g.arc(0,0,r*.84,0,TAU);g.stroke();
    polygon(g,0,0,r*.81,6,-Math.PI/2);g.stroke();
    polygon(g,0,0,r*.76,3,-Math.PI/2);g.stroke();polygon(g,0,0,r*.76,3,Math.PI/2);g.stroke();
    g.fillStyle=spirit;
    for(let j=0;j<6;j++){const a=j*TAU/6;polygon(g,Math.cos(a)*r*.94,Math.sin(a)*r*.94,r*.085,4,a);g.fill()}
    g.restore()
  }
  function blade(g,x,y,length,theta,hue,power=1,thin=1){
    g.save();
    g.translate(x,y);g.rotate(theta);
    const h=length*.25*thin;
    const a=g.createLinearGradient(-length*.7,0,length*.48,0);
    a.addColorStop(0,hue+'00');a.addColorStop(.32,hue+'38');a.addColorStop(.58,hue+'f8');a.addColorStop(.90,'#fffff7');a.addColorStop(1,hue+'52');
    g.beginPath();g.moveTo(-length*.63,h*.91);
    g.bezierCurveTo(-length*.24,h*.32,length*.28,-h*.79,length*.52,0);
    g.quadraticCurveTo(length*.23,h*.2,length*.05,h*.51);
    g.quadraticCurveTo(-length*.20,h*.97,-length*.63,h*.91);g.closePath();
    g.fillStyle=a;g.globalAlpha*=power;
    g.shadowBlur=12;g.shadowColor=hue;g.fill();g.shadowBlur=0;
    g.strokeStyle='#f8ffff';g.lineWidth=Math.max(1.3,length*.022);g.lineCap='round';
    g.beginPath();g.moveTo(-length*.21,h*.39);g.quadraticCurveTo(length*.19,-h*.46,length*.48,0);g.stroke();
    g.globalAlpha*=.67;
    g.strokeStyle=hue;g.lineWidth=2;
    for(let i=0;i<5;i++){
      const l=length*(.28+i*.125);
      g.beginPath();g.moveTo(-l*.54,-h*.42-i*4);g.quadraticCurveTo(-l*.15,-h*.87-i*4,l*.31,-h*.75-i*2);g.stroke();
    }
    g.restore();
  }
  function column(g,x,y,h,r,hue,p,salt=0){
    const k=1-p;
    const pts=Array.from({length:8},(_,j)=>[x+(j===7?0:Math.sin(j*46.8+salt)*r*.58),mix(-h*.055,y,j/7)]);
    const glow=g.createLinearGradient(x-r,0,x+r,0);
    glow.addColorStop(0,hue+'00');glow.addColorStop(.48,hue+'85');glow.addColorStop(1,hue+'00');
    g.globalAlpha*=k;g.fillStyle=glow;g.fillRect(x-r,-1,2*r,y);
    link(g,pts,Math.max(3,r*.29),hue);link(g,pts,Math.max(1.4,r*.10),'#fffbed');
    for(let j=1;j<6;j++)link(g,[pts[j], [pts[j][0]+((j%2)?r:-r)*1.2,pts[j][1]+h*.075]],1.1,hue)
  }
  function burst(g,x,y,s,hue,p,n,fracture){
    if(p>=1)return;
    g.save(); const k=1-p,reach=s*(.38+ease(p)*.72);
    g.globalAlpha*=k*.9;g.translate(x,y);
    for(let i=0;i<n;i++){
      const a=i*2.399963, l=reach*(.30+(i%6)*.13), b=.14+i%4*.03;
      g.save();g.rotate(a);g.fillStyle=i%3===0?'#fffbe5':hue;
      g.beginPath();g.moveTo(l,0);g.lineTo(l*.34,-(3.7+i%3)*k);g.lineTo(l*b,0);g.lineTo(l*.30,2*k);g.fill();
      if(fracture&&i%2===0){
        g.translate(l*.43,l*.07);g.rotate(i*.4+p*3);polygon(g,0,0,2+(i%5)*1.22,3);g.fill();
      }
      g.restore()
    }
    g.globalAlpha*=.76;g.scale(1,.40);g.strokeStyle=hue;g.lineWidth=2.8*k+1;
    g.beginPath();g.arc(0,0,reach*.98,0,TAU);g.stroke();
    g.lineWidth=1.1;g.beginPath();g.arc(0,0,reach*1.19,0,TAU);g.stroke();
    g.restore()
  }
  function dust(g,x,y,r,hue,cycle,n=14){
    for(let i=0;i<n;i++){
      const a=i*2.399963+cycle*.75, p=1-((i*.393+cycle*1.25)%1);
      g.fillStyle=i%3?'#fff3d0':hue;polygon(g,x+Math.cos(a)*r*p,y+Math.sin(a)*r*p,r*(.019+i%4*.01),4,a);g.fill()
    }
  }
  function state(t){
    if(!effect)return null;
    let a=0,release=0,p=0;
    if(effect.contact!==null){
      p=sat((t-effect.contact)/(effect.spec.tail*effect.scale));
      if(p>=1){effect=null;return null}
      a=effect.spec.wind+effect.spec.flight+p*effect.spec.tail;release=1;
    }else if(effect.launch!==null){
      release=sat((t-effect.launch)/effect.duration);a=effect.spec.wind+release*(effect.spec.flight-.01);
    }else a=Math.min(effect.spec.wind-.01,(t-effect.t0)/effect.scale);
    return {...effect,a,release,p};
  }
  function begin(key,speed,t,reduced){
    effect={key,scale:Math.max(.015,speed*(reduced?.38:1)),t0:t,spec:SKILL[key],launch:null,contact:null};after=null;
    return effect;
  }
  function launch(track,t,duration,source){Object.assign(track,{launch:t,duration,source});}
  function arrive(track,t){track.contact=t;}
  function clear(){effect=after=echo=null}
  function sendEcho(t,flight,hue,type,source){echo={t,flight,hue,type,source};}
  function rangedPoint(b,p,type){
    const s=Math.min(b.w*.246,b.h*.46);
    const x0=b.source?b.source.x*b.w:b.hx+(b.heroH||s)*.37;
    const y0=b.source?b.source.y*b.h:b.hy-(b.heroH||s)*.25;
    const x1=b.bx-(b.bossH||s)*.16,y1=b.by-(b.bossH||s)*.03;
    const lift=type==='fall'?1.2:type==='star'?.74:type==='bolt'?.28:type==='bomb'?.65:type==='orb'?.12:.21;
    const u=type==='fall'?1-(1-p)**1.36:p,arc=Math.sin(Math.PI*p)*s*lift;
    return [mix(x0,x1,u),mix(y0,y1,p)-arc];
  }
  // Original gravity-orb art: a hollow core, braided wake and a localized collapse.
  function gravityOrb(g,b,p,now,echoHit){
    const [x,y]=rangedPoint(b,p,'orb'),[xPrev,yPrev]=rangedPoint(b,Math.max(0,p-.035),'orb');
    const r=Math.min(b.w*.145,b.h*.226)*(echoHit?.61:1);
    const a=p>0?Math.atan2(y-yPrev,x-xPrev):0;
    g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=echoHit?.78:1;
    const flare=g.createRadialGradient(0,0,r*.13,0,0,r*1.18);
    flare.addColorStop(0,'#57159630');flare.addColorStop(.44,'#b536fc4d');flare.addColorStop(1,'#7d29fc00');
    g.fillStyle=flare;g.fillRect(-r*1.18,-r*1.18,r*2.36,r*2.36);
    for(let i=0;i<3;i++){
      const k=now*.02+i*2.094, sw=Math.sin(k), uy=Math.cos(k+1);
      const length=r*(1.13+.85*Math.min(1,p*3))*(1+i*.23);
      const grad=g.createLinearGradient(-length,0,r*.28,0);
      grad.addColorStop(0,'#6517d400');grad.addColorStop(.30,i===0?'#d54fff70':'#7537ff5f');
      grad.addColorStop(.74,i===0?'#f2a2ffc8':'#ae59ffb9');grad.addColorStop(1,'#db8fff00');
      g.beginPath();g.moveTo(-length,uy*r*.51);
      g.bezierCurveTo(-length*.72,-sw*r*.83,-length*.41,sw*r*.73,r*.14,uy*r*.29);
      g.bezierCurveTo(-length*.26,sw*r*.29,-length*.61,-sw*r*.48,-length,uy*r*.51);
      g.fillStyle=grad;g.fill();
      for(let j=0;j<4;j++){
        const f=((now*.003+j*.239+i*.193)%1),dx=-r*.26-length*f,dy=Math.sin(k+f*5)*r*.39*(.34+f);
        g.fillStyle=j===0?'#f5ceff':'#b05aec';g.beginPath();g.arc(dx,dy,r*(.048+j*.012)*(1-f*.52),0,TAU);g.fill();
      }
    }
    g.fillStyle='#100823';g.beginPath();g.arc(0,0,r*.49,0,TAU);g.fill();
    g.strokeStyle='#9129ed';g.lineWidth=r*.18;g.beginPath();g.arc(0,0,r*.51,0,TAU);g.stroke();
    g.lineCap='round';g.strokeStyle='#ffddff';g.lineWidth=r*.078;g.beginPath();g.arc(0,0,r*.53,-1.42,1.46);g.stroke();
    g.strokeStyle='#c25cff';g.lineWidth=r*.064;g.beginPath();g.arc(0,0,r*.70,1.02,2.18);g.stroke();
    g.restore();
  }
  function gravityContact(g,x,y,r,p,lite){
    g.save();g.translate(x,y);g.lineCap='round';
    const fall=1-p;
    if(lite){g.globalAlpha=.62*fall;g.strokeStyle='#e6b1ff';g.lineWidth=1.6;g.beginPath();g.ellipse(0,0,r*.61,r*.43,0,0,TAU);g.stroke();g.restore();return;}
    const collapse=sat(p/.28), recoil=sat((p-.20)/.80), rr=r*(.48+.58*(1-collapse)+.48*recoil);
    const aura=g.createRadialGradient(0,0,rr*.05,0,0,rr);
    aura.addColorStop(0,'#18072fdc');aura.addColorStop(.44,'#38126490');aura.addColorStop(.70,'#a630f34e');aura.addColorStop(1,'#b640ff00');
    g.globalAlpha=fall;g.fillStyle=aura;g.fillRect(-rr,-rr,rr*2,rr*2);
    for(let i=0;i<4;i++){
      const a=i*TAU/4+p*2.4;
      g.rotate(a);g.strokeStyle=i===0?'#ffdbff':'#b750fb';g.lineWidth=r*(i===0?.044:.064);
      g.beginPath();g.ellipse(0,0,rr*(.62+i*.07),rr*(.34+i*.072),0,.13,1.75);g.stroke();g.rotate(-a);
    }
    if(recoil>0){g.globalAlpha=.8*(1-recoil);g.lineWidth=r*.034;g.strokeStyle='#ead0ff';g.beginPath();g.ellipse(0,0,r*(.37+recoil*.81),r*(.25+recoil*.59),-.2,0,TAU);g.stroke();}
    g.restore();
  }
  function drawRanged(g,b,p,type,hue,t,echoHit){
    if(type==='orb'&&window.RK_GRAVITY)return gravityOrb(g,b,p,t,echoHit);
    const s=Math.min(b.w*.246,b.h*.46),r=s*(echoHit?.22:type==='star'?.4:type==='fall'?.32:.27);
    const [x,y]=rangedPoint(b,p,type),trail=[];
    for(let i=0;i<11;i++){
      const k=sat(p-i*.056),q=rangedPoint(b,k,type);
      if(type==='bolt'&&i>0&&k>0)q[1]+=Math.sin(i*2.55+t*.024)*s*.078;
      trail.push(q)
    }
    g.save();
    g.globalAlpha=echoHit?.82:.95;
    link(g,trail,r*.56,hue+'a6');link(g,trail,r*.17,'#fff6ed');
    paint(g,hue,x,y,r*1.3);
    if(type==='orb'||type==='star')glyph(g,x,y,r*.88,.92,hue,t*.008,.95);
    else{
      g.fillStyle='#fff9df';polygon(g,x,y,r*(type==='gem'?.62:.44),type==='bolt'||type==='gem'?4:5,t*.011);g.fill();
      if(type==='fire'||type==='firestorm'||type==='fall'||type==='bomb'){
        for(let i=1;i<8;i++){
          const q=trail[i],spread=r*(.13+i*.095),d=Math.sin(t*.021+i*2.3)*spread;
          paint(g,i%2?'#ff6b29':'#ffbc57',q[0],q[1]+d,r*((type==='firestorm'?.92:.64)-i*.064));
        }
      }
      if(type==='venom'||type==='gem')for(let i=1;i<7;i++){
        const q=trail[i],dy=Math.sin(t*.016+i*1.72)*r*.49;
        g.fillStyle=hue;polygon(g,q[0],q[1]+dy,r*(.25-i*.021),type==='gem'?4:6,t*.012+i);g.fill();
      }
      if(type==='bolt'){
        const l=[trail[1], [x-r*.32,y-r*.64],[x-r*1.02,y-r*.58]];
        link(g,l,r*.084,hue)
      }
    }
    if(type==='star'){
      g.fillStyle='#fff0a9';g.globalAlpha*=.92;
      for(let i=0;i<3;i++){
        const a=t*.014+i*TAU/3;polygon(g,x+Math.cos(a)*r*.75,y+Math.sin(a)*r*.48,r*.12,4,a);g.fill()
      }
    }
    g.restore()
  }
  function trackMark(g,b,p,type,hue,calm){
    const s=Math.min(b.w*.24,b.h*.43);
    const [x,y]=rangedPoint(b,p,type), origin=rangedPoint(b,0,type);
    const trail=Array.from({length:12},(_,i)=>rangedPoint(b,p*i/11,type));
    g.save();
    if(p>.02){
      // Only illuminate the path already flown, not a line drawn to the boss in advance.
      const ink=g.createLinearGradient(origin[0],origin[1],x,y);
      ink.addColorStop(0,hue+'00');ink.addColorStop(.43,hue+'7c');ink.addColorStop(1,'#fff4d9');
      link(g,trail,Math.max(4,s*.085),'#141023af');
      link(g,trail,Math.max(2,s*.043),ink);
    }
    if(calm){
      const r=Math.max(7,s*.135);
      if(ranged(type)){
        g.fillStyle='#140c25';g.strokeStyle=hue;g.lineWidth=3;
        polygon(g,x,y,r,type==='orb'?16:type==='bolt'||type==='gem'?4:6,-Math.PI/2);
        g.fill();g.stroke();
        g.fillStyle='#fff8e8';polygon(g,x+r*.15,y-r*.15,r*.32,4);g.fill();
      }else{
        blade(g,x,y,r*4.1,-.69,hue,1,1.13);
        if(type!=='sword')blade(g,x-r*.35,y+r*.38,r*3.8,.69,hue,.98,1.06);
      }
    }
    g.restore();
  }
  function drawMoving(g,b,p,type,hue,t,isEcho=false,calm=false){
    trackMark(g,b,p,type,hue,calm);
    if(calm)return;
    if(ranged(type))return drawRanged(g,b,p,type,hue,t,isEcho);
    const s=Math.min(b.w*.246,b.h*.46),[x,y]=rangedPoint(b,p,type);
    const reach=s*(isEcho?.92:type==='gate'?1.65:type==='cross'?1.37:1.23);
    const trail=Array.from({length:9},(_,i)=>rangedPoint(b,sat(p-i*.052),type));
    g.save();g.globalAlpha=isEcho?.76:.95;
    link(g,trail,s*.19,hue+'66');
    link(g,trail,s*.037,hue+'dc');
    const rot=type==='storm'?-.65+p*3.5:-.63;
    blade(g,x,y,reach,rot,hue,.97,1.20);
    if(type!=='sword')blade(g,x-s*.06,y+s*.12,reach*.86,rot+1.40,hue,.87,.95);
    if(type==='gate')blade(g,x-s*.22,y-s*.13,reach*.86,rot-.4,'#f1faff',.64,.54);
    g.restore();
  }
  function drawEcho(g,b,t,calm){
    if(!echo)return;
    const p=(t-echo.t)/echo.flight;
    if(p>=1){echo=null;return}
    if(p>=0)drawMoving(g,{...b,source:echo.source},p,echo.type,echo.hue,t,true,calm);
  }
  function extra(t,speed,tone){
    after={t,speed:Math.max(.015,speed),tone}
  }
  function back(g,b,t,reduced){
    const e=state(t);if(!e||reduced)return;
    const {wind,flight,hue,type}=e.spec;
    const big=e.key==='swordUltimate'||e.key==='mageUltimate',m=ranged(type);
    const s=Math.min(b.w*.24,b.h*.45),c=sat(e.a/wind),r=1-e.p;
    g.save();
    if(m||big){
      g.globalAlpha=.42*c*r;
      g.fillStyle=m?'#130e32':'#031d3d';g.fillRect(0,0,b.w,b.h);
      g.globalAlpha=.9*c*r;
      const ri=(big?1.23:.69)*s*(.6+.4*c);
      glyph(g,b.hx,b.hy+b.h*.24,ri,.26,hue,e.a*.003,c);
      if(e.contact!==null)glyph(g,b.bx,b.by+b.h*.22,ri*1.06,.28,hue,-e.a*.002,r);
      if(type==='star'&&e.contact!==null){
        glyph(g,b.bx,b.h*.25,ri*.77,.65,'#f3d8ff',-e.a*.001,c);
        dust(g,b.bx,b.h*.26,ri,hue,e.a*.003)
      }
    }
    if(e.a>=wind+flight&&!(type==='orb'&&window.RK_GRAVITY)){
      g.globalAlpha=.84*r;
      burst(g,b.bx,b.by+b.h*.21,s*(big?1.5:.98),hue,e.p,big?20:12,true);
    }
    g.restore();
  }
  function front(g,b,t,reduced){
    const e=state(t);
    if(reduced){
      if(e&&e.launch!==null&&e.contact===null)drawMoving(g,{...b,source:e.source},e.release,e.spec.type,e.spec.hue,t,false,true);
      drawEcho(g,b,t,true);
      return;
    }
    if(e){
      const {wind,flight,hue,type}=e.spec;
      const big=e.key==='swordUltimate'||e.key==='mageUltimate',m=ranged(type);
      const s=Math.min(b.w*.246,b.h*.46),c=sat(e.a/wind),p=e.release,q=e.p,k=Math.sqrt(1-q);
      const caster=m?rangedPoint(b,0,type):[b.hx+s*.31,b.hy-s*.18];
      const a=caster[0],y=caster[1],x=b.bx-s*.18,z=b.by-.03*b.h;
      g.save();
      if(e.a<wind){
        // Hand/staff gathers light; target glyph forms before the long-range attacks.
        g.globalAlpha=c*.76;
        if(m){glyph(g,a,y,s*(.42+c*.14),.93,hue,c*1.7,c);paint(g,hue,a,y,s*.39*c)}
        else{
          blade(g,a-s*.1,y+s*.06,s*(.55+.22*c),-1.15,hue,c,.56);
          dust(g,a,y,s*.60*c,hue,c,9)
        }
        if(big){
          g.globalAlpha=c*.61;
          glyph(g,b.w*.5,b.h*.51,s*.82,.98,hue,-e.a*.002,.85)
        }
      }else if(e.a<wind+flight){
        g.globalAlpha=.95;
        drawMoving(g,{...b,source:e.source},p,type,hue,t);
      }else if(!(type==='orb'&&window.RK_GRAVITY)){
        g.globalAlpha=k*.93;
        if(!m){
          // Short dark halo behind the crossing blades keeps ice and sky stages legible.
          g.save();
          const shade=g.createRadialGradient(x,z,0,x,z,s*1.15);
          shade.addColorStop(0,'#0b234fba');shade.addColorStop(1,'#0b234f00');g.fillStyle=shade;
          g.fillRect(x-s*1.15,z-s*1.15,s*2.3,s*2.3);g.restore();
          blade(g,x,z,s*(big?1.81:1.40)*(1+q*.25),type==='storm'?-.89+q*2.9:-.71,hue,k);
          if(type!=='sword')blade(g,x+s*.08,z+s*.135,s*(big?1.81:1.37),.74,hue,k,.92);
          if(type==='gate'||type==='storm'){
            blade(g,x-s*.33,z+s*.25,s*1.55,2.70,hue,k*.8,.75);
            blade(g,x+s*.34,z-s*.12,s*1.28,-2.00,hue,k*.8,1);
          }
        }else if(type==='bolt'||type==='star'){
          column(g,x,z+s*.26,b.h,s*(type==='star'?.52:.37),hue,q*.85,0);
          if(type==='star'&&q>.18)column(g,x+s*.44,z+s*.33,b.h,s*.31,'#f7caff',(q-.18)*1.18,3);
        }else{
          paint(g,hue,x,z,s*(type==='fall'?1.08:.79)*(.57+q*.69));
          glyph(g,x,z+s*.02,s*(.5+q*.62),.97,hue,q*1.4,k);
        }
        burst(g,x,z,s*(big?1.66:1.12),hue,q,big?24:17,true);
        if(type==='cross'){
          link(g,[[x+s*.1,z-s*.33],[x-s*.08,z-s*.1],[x+s*.12,z+s*.15],[x+s*.01,z+s*.48]],3.1,'#b8feff')
        }
      }
      g.restore()
    }
    drawEcho(g,b,t);
    if(after){
      const d=(t-after.t)/Math.max(.025,after.speed)/450;
      if(d>=1){after=null;return}
      g.save();g.globalAlpha=1-d;
      const r=Math.min(b.h*.35,b.w*.20);
      burst(g,b.bx-r*.15,b.by,r,after.tone,sat(d),16,true);g.restore()
    }
  }
  function pose(t,reduced){
    const e=state(t);if(!e||reduced)return 0;
    const sword=['sword','cross','storm','gate'].includes(e.spec.type);
    if(!sword)return 0;
    // Readable recoil before the hit and a tight pass through the weapon arc.
    return e.a<e.spec.wind?-.31*smooth(e.a/e.spec.wind):
      e.p>0?1.30*(1-ease(e.p*1.9)):-.31+1.61*ease(e.release)
  }
  return {skills:SKILL,begin,launch,arrive,clear,extra,back,front,pose,sendEcho,ranged,rangedPoint,gravityContact,sample:state};
})();
