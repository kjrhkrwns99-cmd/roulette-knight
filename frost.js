// 백야 설원 • spell warning. Presentation only, no gameplay state or RNG.
const FrostSigil = (() => {
  const tau = Math.PI * 2;
  function shape(g, pts, style) {
    g.beginPath();
    for (let i=0;i<pts.length;i+=2) g.lineTo(pts[i],pts[i+1]);
    g.closePath(); g.fillStyle=style;g.fill();
  }
  function gem(g,x,y,r,a) {
    g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);
    shape(g,[0,-1,.36,0,0,1,-.36,0],'#ecffff');
    shape(g,[0,-.9,.30,0,0,.88,-.3,0],'#67ecff');
    shape(g,[0,-.9,.30,0,.02,.14],'#298efa');
    shape(g,[0,.89,.30,0,.02,.14],'#3c48be');
    shape(g,[0,.88,-.30,0,.02,.14],'#439bfb');
    shape(g,[-.30,0,.02,.14,.12,-.13],'#ffffff');
    g.restore();
  }
  // Cache the crystal dial. Only transform the bitmap when it rotates.
  let seal;
  function getSeal(){
    if(seal)return seal;
    seal=document.createElement('canvas');seal.width=seal.height=512;
    const g=seal.getContext('2d');
    g.translate(256,256);
    const field=g.createRadialGradient(0,0,0,0,0,256);
    field.addColorStop(0,'#06134f29');field.addColorStop(.63,'#0b32838f');
    field.addColorStop(.79,'#4394f7b0');field.addColorStop(.86,'#1fddffc5');
    field.addColorStop(1,'#39bfff00');
    g.fillStyle=field;g.fillRect(-256,-256,512,512);
    g.shadowColor='#46ffff';g.shadowBlur=9;g.strokeStyle='#c6fdff';
    for(const [radius,width] of [[185,2],[204,5],[216,1.7]]){
      g.lineWidth=width;g.beginPath();g.arc(0,0,radius,0,tau);g.stroke();
    }
    g.lineJoin='round';
    for(let k=0;k<12;k++){
      g.rotate(tau/12);
      g.strokeStyle='#d8ffff';g.lineWidth=2;
      g.beginPath();g.moveTo(-96,-163);g.lineTo(0,-212);g.lineTo(96,-163);g.stroke();
      for(let j=1;j<6;j++){
        g.save();g.rotate(tau/72*j);
        g.beginPath();g.moveTo(0,-203);g.lineTo(0,-(j===3?214:210));g.stroke();g.restore();
      }
      if(k%2===0){
        g.strokeStyle='#b4f8ff';g.lineWidth=4;
        g.beginPath();g.moveTo(0,-90);g.lineTo(0,-189);
        for(let i=0;i<2;i++) {
          const y=-115-i*33;
          g.moveTo(-24,y-20);g.lineTo(0,y);g.lineTo(24,y-20);
        }
        g.stroke();gem(g,0,-204,42,0);
      }else{
        shape(g,[0,-237,5,-215,20,-210,5,-205,0,-183,-5,-205,-20,-210,-5,-215],'#eeffff');
      }
    }
    return seal;
  }
  function behind(g,x,y,r,t,w,h){
    g.save();
    const vignette=g.createRadialGradient(x,y,0,x,y,w*.78);
    vignette.addColorStop(0,'#08256955');vignette.addColorStop(.36,'#071d5ca8');vignette.addColorStop(1,'#061b3e62');
    g.fillStyle=vignette;g.fillRect(0,0,w,h);
    g.translate(x,y);g.rotate(t*.14+.25);
    g.drawImage(getSeal(),-r,-r,r*2,r*2);g.restore();
  }
  function orbit(g,x,y,r,t){
    g.save();g.translate(x,y);
    // Don't obscure the dragon's face or the caster: orbit inside the lower half.
    g.globalAlpha=.95;
    const ring=r*.8;
    g.strokeStyle='#bcfaffb5';g.lineWidth=1;
    for(let i=0;i<2;i++){
      g.beginPath();g.ellipse(0,r*.19,ring,ring*.25,-.18+i*.06,.03,Math.PI-.05);g.stroke();
    }
    for(let i=0;i<7;i++){
      const a=i*tau/7+t*.76;
      const X=Math.cos(a)*ring,Y=Math.sin(a)*r*.20+r*.19-X*.16;
      if(Math.sin(a)<0)continue;
      const rr=r*(.118+.033*Math.cos(i*233)),A=.17*Math.sin(a)+.24;
      gem(g,X,Y,rr,A);
      const b=1+.3*Math.sin(3*t+i);
      g.save();g.translate(X-rr*.11,Y-rr*.56);g.scale(rr*b,rr*b);
      shape(g,[0,-.65,.07,-.09,.48,0,.08,.07,0,.55,-.06,.08,-.48,0,-.06,-.07],'#fff');
      g.restore();
    }
    g.restore();
  }
  function wave(g,x,y,r,t){
    const p=Math.max(0,Math.min(1,t)),a=Math.sin(Math.PI*p);
    if(a<=0)return;
    g.save();g.globalAlpha=a;
    g.strokeStyle='#89eaff';g.lineWidth=3*(1-p)+.7;
    g.beginPath();g.ellipse(x,y,r*p,r*p*.36,0,0,tau);g.stroke();
    for(let i=0;i<9;i++){
      const theta=i*tau/9;
      gem(g,x+Math.cos(theta)*p*r,y+Math.sin(theta)*p*r*.45,r*(.1+.16*(i%2)),theta+Math.PI*.5);
    }
    g.restore();
  }
  return {behind,orbit,wave};
})();
