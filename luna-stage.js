// An arena is a painterly backplate, animated drifting foreground and two sigils.
// Stage images are decoded once per set of five regions, never in the draw loop.
const LunaStage=(()=>{
  const sky=new Image(),vault=new Image(),TAU=Math.PI*2;
  sky.src='assets/luna-west.webp';vault.decoding='async';
  const colors=['#9dfcea','#ffbc5b','#ff884c','#b7fcff','#aafc6e','#ffdf7b','#c1e4ff','#dea8ff','#ffbadf','#ffe09b','#a9e9ff'];
  const dust=['#dcff90','#f38b55','#ff762c','#d0faff','#b7ff66','#ffca4f','#cefaff','#be67ff','#ffc5e4','#fff4a9','#e3faff'];
  const chapter=r=>Math.min(10,Math.max(0,Math.floor((r-1)/5)));
  function select(round,region){
    const c=chapter(round);
    if(c>=4&&!vault.getAttribute('src'))vault.src='assets/luna-east.webp';
    document.documentElement.style.setProperty('--accent',colors[c]);
    document.querySelector('#mapName').textContent=region||'무한 심연';
    document.querySelector('#chapter').textContent=round<=50?'CH. '+String(c+1).padStart(2,'0'):'∞';
    document.querySelector('#way').innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(round>50||i<(round-1)%5?'past':i===(round-1)%5?'here':'')+'"></i>').join('');
  }
  function blit(g,w,h,image,n,t=0){
    if(!image?.naturalWidth)return false;
    const c=image.naturalWidth/2,r=image.naturalHeight/3;
    const u=n%2*c,v=Math.floor(n/2)*r;
    // A portrait phone sees the center of the clearing. Keep the sky and horizon
    // in widescreen too; the only crop bias is towards the near foot of the stage.
    const cw=c*.968,rh=r*.973;
    const sw=Math.min(cw,rh*(w/h)*1.08),sh=Math.min(rh,Math.max((sw*h/w)*1.08,rh*.82));
    g.drawImage(image,u+(c-sw)*(.50+.28*Math.sin(t*.28)),v+4,sw,sh,0,0,w,h);
    return true;
  }
  function field(g,w,h,t,round,reduced){
    const c=chapter(round);
    return blit(g,w,h,c<5?sky:vault,c<5?c:c-5,reduced?0:t);
  }
  function star(g,x,y,r,tint){
    g.fillStyle=tint;g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.17,y-r*.18);g.lineTo(x+r*.75,y);g.lineTo(x+r*.17,y+r*.18);g.lineTo(x,y+r);g.lineTo(x-r*.17,y+r*.18);g.lineTo(x-r*.75,y);g.lineTo(x-r*.17,y-r*.18);g.closePath();g.fill()
  }
  function under(g,w,h,t,round,X,Y,radius,hero,charge,warning){
    const c=chapter(round),col=hero?'#9cdfff':warning?'#ff5a47':colors[c];
    g.save();g.translate(X,Y-2);
    const r=radius*(1+.018*Math.sin(t*3.1));
    g.scale(1,.24);
    const halo=g.createRadialGradient(0,0,0,0,0,r*1.28);
    halo.addColorStop(.02,'#080b22a1');halo.addColorStop(.65,'#04091ba9');halo.addColorStop(.77,col+'77');halo.addColorStop(1,col+'00');
    g.fillStyle=halo;g.fillRect(-r*1.3,-r*1.3,2.6*r,2.6*r);
    g.rotate(t*(hero?.20:-.25));g.strokeStyle=col;g.fillStyle=col;g.globalAlpha=charge||warning?.90:.54;
    g.lineWidth=2;g.beginPath();g.arc(0,0,r*.84,0,TAU);g.stroke();
    if(charge||warning||round%5===0){
      g.beginPath();g.arc(0,0,r,0,TAU);g.stroke();
      for(let i=0;i<8;i++){g.rotate(TAU/8);star(g,r,0,6,col)}
    }
    g.restore();
  }
  // snow, sparks, cherry petals, and soft motes differ by world.
  function air(g,w,h,t,round,reduced){
    if(reduced)return;
    const c=chapter(round),fall=c===3||c===8||c===9;
    g.save();
    for(let i=0;i<20;i++){
      const f=(i*0.618033989+t*(.05+.023*(i%4)))%1;
      const x=(((i*113.29+(t*(3+i%7)*1.8))%(w+20))-10)+Math.sin(i+t*.95)*11;
      const y=(fall?f:1-f)*h*.97;const r=.75+i%5*.35;
      g.globalAlpha=Math.sin(f*Math.PI)*(.56+.32*Math.sin(i+t*2.2));
      if(c===8){g.fillStyle=dust[c];g.beginPath();g.ellipse(x,y,r*1.9,r*.74,i+t,0,TAU);g.fill()}
      else if(i%4===0&&c!==3)star(g,x,y,r*4.8,dust[c]);
      else {g.fillStyle=dust[c];g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
    }
    g.restore();
  }
  function strike(g,w,h,impact,p,reduced){
    if(reduced||!impact||p>=1||impact.kind==='tick'||impact.kind==='guard')return;
    const fin=impact.kind==='crit'||impact.kind==='finish';
    const r=(fin?.48:.32)*Math.min(w,h),k=1-p;
    g.save();g.translate(impact.x,impact.y);g.globalCompositeOperation='lighter';
    g.rotate(-.54);g.globalAlpha=k*k*.74;
    const flare=g.createRadialGradient(0,0,0,0,0,r);
    flare.addColorStop(0,'#fffbe7');flare.addColorStop(.26,impact.color);flare.addColorStop(1,'transparent');
    g.fillStyle=flare;g.fillRect(-r,-r,r*2,r*2);
    for(let j=0;j<(fin?14:8);j++){
      g.rotate(2.39996);const reach=r*(1-k*k*k)*(.63+j%4*.23),start=reach*(.2+p*.8);
      g.beginPath();g.moveTo(reach,0);g.lineTo(start,5*k);g.lineTo(start*.7,0);g.lineTo(start,-2*k);g.closePath();
      g.fillStyle=j%2?impact.color:'#fff8e8';g.fill()
    }
    g.restore()
  }
  return {field,under,air,strike,select};
})();
