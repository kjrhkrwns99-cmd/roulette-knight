// Original enamel sigils, hand-drawn in a common 40-unit em. Cached by ability.
const LunaWheel=(()=>{
  const TAU=Math.PI*2,tiles=new Map();
  let plate,key;
  function gradient(g,colors,x0,y0,x1,y1) {
    const grad=g.createLinearGradient(x0,y0,x1,y1);
    colors.forEach((color,i)=>grad.addColorStop(i/(colors.length-1),color)); return grad;
  }
  const fills={
    blade:['#fffef4','#cbf4ff','#74cfff','#4176d6'],gold:['#fffbd3','#ffe986','#eba53a','#a14e13'],
    lunar:['#fff8eb','#dcc1ff','#a673fa','#572bc0'],fire:['#fff3b0','#ffb637','#ff5620','#b5161c'],
    jade:['#eeffe7','#99f5bd','#3eda9e','#027277'],ruby:['#ffdbcf','#ff86bf','#f51c6c','#93123d']
  };
  function art(k){
    if(tiles.has(k))return tiles.get(k);
    const c=document.createElement('canvas');c.width=c.height=144;
    const g=c.getContext('2d');g.scale(3,3);g.translate(4,4);g.lineJoin='round';g.lineCap='round';
    const grad=(color,top=3,btm=37)=>gradient(g,fills[color],15,top,22,btm);
    const ink='#211331';
    function fill(path,color,line=ink,lw=1.6){
      const a=new Path2D(path);g.fillStyle=fills[color]?grad(color):color;g.fill(a);if(line){g.strokeStyle=line;g.lineWidth=lw;g.stroke(a)}
    }
    function oval(x,y,rx,ry,color,line=ink){
      g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fillStyle=color;g.fill();if(line){g.strokeStyle=line;g.lineWidth=1.6;g.stroke()}
    }
    const glint=(x,y,r)=>{g.save();g.translate(x,y);g.scale(r,r);fill('M0 -1Q.1 -.12 .8 0Q.08 .12 0 1Q-.1 .1 -.8 0Q-.08 -.12 0 -1','#fffde2',null);g.restore()};
    function sword(flip,w=5){
      g.save();g.translate(20,20);g.rotate(flip?-.81:.81);g.translate(0,1);
      fill('M-2 -1L-2 15L2 15L2 -1Z','#733640');
      fill('M0 -24L'+w+' -16L'+(w-1)+' 6H'+(1-w)+'L'+(-w)+' -16Z','blade');
      fill('M0 -22V5L'+(w-1)+' 5L'+w+' -16Z','#609ce9',null);
      fill('M-10 3L-7 5L0 3L7 5L10 3L9 9L0 8L-9 9Z',grad('gold',3,10));
      oval(0,6,2.5,2.7,'#38d9ff');oval(0,17,3,2.8,'#ffba40');
      g.restore()
    }
    switch(k) {
      case 'basic20': case 'crossblade':sword(true);sword(false);glint(26,8,4);break;
      case 'heavy35':case 'basic15':sword(false,k==='heavy35'?8:5);glint(22,9,4.5);break;
      case 'meteor':case 'firestorm':case 'fire25':
        fill('M16 1C25 6 25 11 26 17Q29 15 29 10C42 24 31 38 20 38C8 38 0 25 11 14Q10 19 14 20Q20 14 16 1Z','fire');
        fill('M19 36Q10 34 14 24L17 28Q21 25 21 17Q33 31 22 36Z','#ffed75',null);glint(20,32,4);break;
      case 'coin4': case 'coin7': case 'jackpot': case 'goldpower':
        oval(20,21,15,16,grad('gold'));oval(20,20,15,15,grad('gold'),'#ffecae');
        oval(20,20,11,11,'#f19629','#b15d0e');fill('M20 10L27 20L20 30L13 20Z','gold','#fff3b5',1.3);glint(10,9,6);glint(33,24,3);break;
      case 'respin':case 'chain':case 'thunder':
        fill('M22 2L35 2L24 16L34 15L9 39L16 24L5 25Z','gold','#fff0a5',1.7);
        fill('M20 17L10 23L18 22L13 33L30 17Z','#ff941d',null);glint(17,10,4);break;
      case 'poison18':case 'poison10':
        fill('M12 33L10 28Q1 25 5 14Q7 5 20 5Q33 5 35 14Q39 25 30 28L28 33L24 35L20 34L16 35Z','jade','#0f2b38',2);
        fill('M7 16L17 21Q16 26 12 25Q7 25 7 16M33 16L23 21Q24 26 28 25Q33 25 33 16M20 24L23 29H17ZM16 30H18V35H16M22 30H24V35H22','#14324b',null);glint(12,10,3);break;
      case 'shield12':case 'shield22':
        fill('M3 7Q16 6 20 2Q24 6 37 7Q37 31 20 38Q3 31 3 7Z','gold');
        fill('M7 10Q16 10 20 6Q24 10 33 10Q33 28 20 34Q7 28 7 10Z','blade');glint(20,19,9);break;
      case 'swordstorm':
        fill('M20 3Q36 4 38 22Q29 8 19 12Q10 15 18 20Q8 19 9 13Q10 6 20 3 M4 12Q3 27 16 28Q25 28 23 21Q31 28 23 33Q7 41 4 12 M35 20Q38 38 20 39Q34 34 28 21Q24 15 19 18Q26 10 35 20','blade','#102954',1.25);glint(20,21,5);break;
      case 'mult3':
        fill('M20 1L25 13L39 14L28 23L31 37L20 30L8 37L12 23L1 14L15 13Z','gold');glint(20,19,7);break;
      case 'arcane':
        fill('M20 1L34 14L20 38L6 14Z','lunar','#f7e3ff');fill('M20 2L25 15L20 36L15 15Z','#c591fc',null);glint(19,15,9);break;
      case 'mooncut':
        fill('M25 3A17 17 0 1 0 37 24Q27 31 19 23Q10 12 25 3Z','blade');glint(29,13,7);break;
      case 'boom55':case 'bomb':
        oval(18,24,14,14,grad('ruby'));fill('M19 8L29 5L33 12L24 15Z','gold');glint(32,5,6);glint(12,19,4);break;
      default:
        fill('M5 34L10 29H30L35 34L33 37H7Z','gold');
        oval(20,17,14,14,grad('lunar',4,31));oval(16,10,5,3,'#ffeffe',null);
        fill('M3 21Q16 34 37 14Q35 32 13 31Q5 29 3 21Z','gold');glint(30,17,6);glint(5,10,3);break;
    }
    tiles.set(k,c);return c;
  }
  function enamel(k,d){
    if(k==='thunder'||k==='arcane'||d.type==='respin')return ['#5c2e9c','#4b349c','#291b5d'];
    if(d.type==='mult')return ['#a8377e','#86205f','#51153f'];
    if(d.type==='poison')return ['#187255','#107062','#083139'];
    if(d.type==='coin'||d.type==='jackpot'||d.type==='goldpower')return ['#ad6010','#98571e','#52260e'];
    if(d.burn||d.type==='bomb'||k==='boom55')return ['#ad3121','#a93123','#580f29'];
    return ['#2361aa','#23468c','#172758'];
  }
  function dial(keys,defs,dpr,W,placing){
    let id=keys.join('|')+'-'+W+'-'+dpr+'-'+!!placing;
    if(id===key)return plate;
    key=id;plate=document.createElement('canvas');plate.width=plate.height=Math.round(W*dpr);
    let g=plate.getContext('2d'),R=W/2,seg=TAU/keys.length;g.scale(dpr,dpr);g.translate(R,R);g.scale(R/160,R/160);
    function rim(radius,width,color){
      g.beginPath();g.arc(0,0,radius,0,TAU);g.strokeStyle=color;g.lineWidth=width;g.stroke();
    }
    const brass=gradient(g,['#814221','#ffe7a2','#ad6636','#fff5c7','#d4993d','#f9d78f','#87401c'],-124,-144,140,159);
    rim(152,12,brass);rim(152,6.2,'#361e27');rim(152,4.5,'#554049');rim(146.8,1,'#fff0c5');
    rim(157.8,.9,'#ffeeab');rim(144,3,'#20162c');
    for(let i=0;i<keys.length;i++){
      let k=keys[i], [light,base,dark]=enamel(k,defs[k]);
      const grad=g.createRadialGradient(0,0,46,0,0,144);
      [[0,'#101635'],[.23,dark],[.67,base],[.88,light],[1,dark]].forEach(([v,s])=>grad.addColorStop(v,s));
      g.save();g.rotate(i*seg);
      g.fillStyle=grad;g.beginPath();g.moveTo(0,0);g.arc(0,0,144,0,seg);g.closePath();g.fill();
      g.strokeStyle=placing?'#fff2ae':'#e6b270';g.lineWidth=1.2;g.stroke();
      g.beginPath();g.arc(0,0,140,.03,seg-.03);g.arc(0,0,62,seg-.05,.05,true);g.closePath();g.strokeStyle='#ffedb955';g.lineWidth=.8;g.stroke();
      g.rotate(seg*.5);g.fillStyle='#ffffe714';g.beginPath();g.moveTo(60,0);g.lineTo(134,Math.sin(seg*.4)*138);g.lineTo(141,0);g.lineTo(134,-Math.sin(seg*.4)*138);g.closePath();g.fill();g.restore();
    }
    for(let i=0;i<keys.length*6;i++){
      g.save();g.rotate(i*seg/6);g.translate(152,0);g.beginPath();
      if(i%6===0){g.moveTo(-11,0);g.lineTo(0,-6);g.lineTo(7,0);g.lineTo(0,6);g.closePath();g.fillStyle='#facf74';g.fill();
        g.beginPath();g.moveTo(-6,0);g.lineTo(0,-3.4);g.lineTo(4.5,0);g.lineTo(0,3.4);g.closePath();g.fillStyle=placing?'#fff8dc':'#3cbeee';g.fill();
      }else{g.arc(0,0,i%3===0?2.7:1.25,0,TAU);g.fillStyle=i%3===0?'#ffffce':'#d79651';g.fill()}
      g.restore()
    }
    rim(55,8,brass);rim(54.5,4,'#44202b');rim(55,1,'#efbd79');
    return plate;
  }
  function paint(ctx,W,dpr,rot,keys,defs,placing,selected){
    const n=keys.length,seg=TAU/n,r=W/2;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,W);
    ctx.save();ctx.translate(r,r);ctx.save();ctx.rotate(rot);
    ctx.drawImage(dial(keys,defs,dpr,W,placing),-r,-r,W,W);
    if(selected!=null){
      ctx.beginPath();ctx.arc(0,0,r*.89,seg*selected,seg*(selected+1));ctx.arc(0,0,r*.37,seg*(selected+1),seg*selected,true);ctx.closePath();
      ctx.fillStyle='#fffbd238';ctx.fill();ctx.strokeStyle='#fff6a0';ctx.lineWidth=2;ctx.stroke();
    }
    ctx.restore();ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
    const s=r*(n>10?.207:.249), label=Math.max(10,Math.min(20,W*(n>10?.041:.047)));
    ctx.font='900 '+label+'px system-ui,"Noto Sans CJK KR",sans-serif';
    for(let i=0;i<n;i++){
      const a=rot+seg*(i+.5),x=Math.cos(a)*r*.65,y=Math.sin(a)*r*.65;
      const k=keys[i],d=defs[k],txt=d.tag;
      ctx.drawImage(art(k),x-s/2,y-s*.76,s,s);
      ctx.lineWidth=3;ctx.strokeStyle='#140b26';ctx.strokeText(txt,x,y+s*.41,s*1.28);
      ctx.fillStyle='#fff9e4';ctx.fillText(txt,x,y+s*.41,s*1.28)
    }
    ctx.restore();
  }
  return {paint,art};
})();
