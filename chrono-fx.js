// Original, dependency-free illustrations rendered on the existing arena canvas.
// Times in SKILL are release + first contact. Extra hits do not consume spins.
const ChronoFX = (() => {
  const SKILL = {
    mooncut:       {type:'sword', hue:'#66e3ff',wind:185,flight:155,tail:365},
    crossblade:    {type:'cross', hue:'#62c7ff',wind:240,flight:145,tail:410},
    swordstorm:    {type:'storm', hue:'#a3ecff',wind:225,flight:140,tail:525},
    arcane:        {type:'orb',   hue:'#c79cff',wind:200,flight:245,tail:390},
    meteor:        {type:'fall',  hue:'#ffad54',wind:255,flight:265,tail:520},
    thunder:       {type:'bolt',  hue:'#bdacff',wind:285,flight:145,tail:540},
    swordUltimate: {type:'gate',  hue:'#5ae2ff',wind:420,flight:210,tail:850},
    mageUltimate:  {type:'star',  hue:'#d3a8ff',wind:510,flight:300,tail:920}
  };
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
    const a=(t-effect.t0)/effect.speed;
    if(a>effect.spec.wind+effect.spec.flight+effect.spec.tail){effect=null;return null}
    return {...effect,a,release:sat((a-effect.spec.wind)/effect.spec.flight),p:sat((a-effect.spec.wind-effect.spec.flight)/effect.spec.tail)};
  }
  function begin(key,speed,t,reduced){
    const spec=SKILL[key];if(!spec)return;
    const quick=reduced? .33:1;
    effect={key,speed:Math.max(.015,speed*quick),t0:t,spec}; after=null;
  }
  function clear(){effect=after=echo=null}
  function sendEcho(t,flight,hue,type){echo={t,flight,hue,type};}
  function rangedPoint(b,p,type){
    const s=Math.min(b.w*.246,b.h*.46);
    const x0=b.hx+(b.heroH||s)*.38, y0=b.hy-(b.heroH||s)*.30;
    const x1=b.bx-s*.18,y1=b.by-.028*b.h;
    const lift=type==='fall'?.71:type==='star'?.41:type==='orb'?.40:.15;
    const u=type==='bolt'?p:smooth(p),arc=Math.sin(Math.PI*p)*s*lift;
    return [mix(x0,x1,u),mix(y0,y1,p)-arc];
  }
  function drawRanged(g,b,p,type,hue,t,echoHit){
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
      g.fillStyle='#fff9df';polygon(g,x,y,r*.36,type==='bolt'?4:5,t*.011);g.fill();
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
  function drawEcho(g,b,t){
    if(!echo)return;
    const p=(t-echo.t)/echo.flight;
    if(p>=1){echo=null;return}
    if(p>=0)drawRanged(g,b,p,echo.type,echo.hue,t,true);
  }
  function extra(t,speed,tone){
    after={t,speed:Math.max(.015,speed),tone}
  }
  function back(g,b,t,reduced){
    const e=state(t);if(!e||reduced)return;
    const {wind,flight,hue,type}=e.spec;
    const big=type==='gate'||type==='star',m=type==='orb'||type==='fall'||type==='bolt'||type==='star';
    const s=Math.min(b.w*.24,b.h*.45),c=sat(e.a/wind),r=1-e.p;
    g.save();
    if(m||big){
      g.globalAlpha=.42*c*r;
      g.fillStyle=m?'#130e32':'#031d3d';g.fillRect(0,0,b.w,b.h);
      g.globalAlpha=.9*c*r;
      const ri=(big?1.23:.69)*s*(.6+.4*c);
      glyph(g,b.hx,b.hy+b.h*.24,ri,.26,hue,e.a*.003,c);
      if(type!=='orb')glyph(g,b.bx,b.by+b.h*.22,ri*1.06,.28,hue,-e.a*.002,r);
      if(type==='star'){
        glyph(g,b.bx,b.h*.25,ri*.77,.65,'#f3d8ff',-e.a*.001,c);
        dust(g,b.bx,b.h*.26,ri,hue,e.a*.003)
      }
    }
    if(e.a>=wind+flight){
      g.globalAlpha=.84*r;
      burst(g,b.bx,b.by+b.h*.21,s*(big?1.5:.98),hue,e.p,big?20:12,true);
    }
    g.restore();
  }
  function front(g,b,t,reduced){
    const e=state(t); if(reduced)return;
    if(e){
      const {wind,flight,hue,type}=e.spec;
      const big=type==='gate'||type==='star',m=['orb','fall','bolt','star'].includes(type);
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
        if(m){
          drawRanged(g,b,p,type,hue,t,false);
        }else{
          const ex=mix(a,x,ease(p)),ey=mix(y,z,p);
          g.globalAlpha=.88;
          blade(g,ex,ey,s*(big?1.72:type==='cross'?1.30:1.2),-.73+p*.11,hue,p+.3);
          if(type!=='sword')blade(g,ex+s*.09,ey+s*.16,s*(big?1.53:1.14),.78,hue,p+.2,.86)
        }
      }else{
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
  return {skills:SKILL,begin,clear,extra,back,front,pose,sendEcho,rangedPoint};
})();
