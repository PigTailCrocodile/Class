// 后景只绘制一次。固定种子保证训练场重置后背景一致。
window.paintStage = function (ctx) {
  let seed=314159;
  function rng(){ seed=seed*16807%2147483647; return seed/2147483647; }
  function poly(color,pts){
    ctx.beginPath();
    pts.forEach(([x,y],i)=> i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();ctx.fillStyle=color;ctx.fill();
  }
  function line(color,w,...pts){
    ctx.beginPath(); ctx.lineWidth=w;ctx.strokeStyle=color;
    pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
  }
  function circle(x,y,r,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
  }
  function sky(y,h,...colors){
    const g=ctx.createLinearGradient(0,y,0,y+h);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    ctx.fillStyle=g;ctx.fillRect(0,y,1000,h);
  }
  function glow(x,y,r,c){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,c);g.addColorStop(1,"transparent");circle(x,y,r,g);
  }
  function ring(x,y,r,c,w=1){
    ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();
  }
  sky(0,340,"#111d40","#295281","#5798ae","#f4bea1");
  glow(510,150,300,"#9bfff57a");
  for(let i=0;i<210;i++){
    const x=rng()*1000,y=rng()*180;
    circle(x,y,rng()*1.4,"#cff9fbb0");
    if(i%14===0){line("#fff7cc",1,[x-3,y],[x+3,y]);line("#fff7cc",1,[x,y-5],[x,y+5]);}
  }
  glow(500,124,142,"#f8ffcfb0");
  circle(500,124,62,"#fff6d8");
  ring(500,124,72,"#fff4cda1");ring(500,124,98,"#f7e6ac66");
  for(let i=0;i<16;i++){
    const x=300+rng()*480,y=60+rng()*140;
    poly("#d9f8eb38",[[x-175,y+4],[x-25,y-3],[x,y-8],[x+125,y]]);
  }
  for(let i=0;i<3;i++){
    const peaks=[[0,320]];
    for(let x=-40;x<1100;x+=30) peaks.push([x,190+i*38-Math.abs(x-490)*.14-rng()*46+Math.sin(x/43+i*3)*22]);
    poly(["#417396","#275577","#163957"][i],[...peaks,[1050,330]]);
  }
  function pine(x,y,h,color){
    poly(color,[[x,y-h],[x-h*.09,y],[x+h*.09,y]]);
    for(let j=0;j<7;j++){
      const a=h*(.23+.11*j),w=a*.27;
      poly(color,[[x,y-h+a*.42],[x-w,y-h+a],[x-4,y-h+a*.88],[x+w,y-h+a*1.03]]);
    }
  }
  for(let i=0;i<90;i++){
    const x=rng()*1100-25;
    pine(x,290,Math.abs(x-500)*rng()*.34+35,"#15334a");
  }
  sky(210,80,"#85c7ca00","#88e3dca8");
  // 远方山门
  ctx.save();ctx.translate(500,207);
  for(const k of [-1,1]){
    poly("#29455b",[[k*41,-39],[k*50,-39],[k*57,70],[k*45,70]]);
    line("#dc9f75",2,[k*47,-32],[k*52,47]);
  }
  line("#20384a",8,[-68,-14],[68,-14]);
  line("#1b3347",11,[-92,-51],[-64,-42],[64,-42],[92,-51]);
  line("#ffdf97",2,[-93,-57],[-65,-48],[65,-48],[93,-57]);
  ctx.fillStyle="#26394a";ctx.fillRect(-9,-39,18,26);
  ctx.fillStyle="#ffca83";ctx.fillRect(-2,-35,4,15);
  ctx.restore();
  for(const k of [-1,1]){
    ctx.save();ctx.translate(k<0?0:1000,0);ctx.scale(-k,1);
    for(let j=0;j<9;j++) pine(24+j*21,293,60+rng()*150,"#0c2538");
    ctx.restore();
  }
  // 青石平台和法阵
  sky(254,346,"#4d7986","#244457","#112b42","#0c1b32");
  for(let row=0;row<8;row++){
    const y=254+row*29+row*row*2.3,h=31+row*4.6;
    for(let j=-7;j<=7;j++){
      const x=500+(j+row%2*.45)*125*(1+row*.075);
      poly(rng()>.52?"#97c5cf0b":"#0e203421",[[x-66,y],[x+65,y],[x+76,y+h],[x-55,y+h]]);
      line("#112c4099",2,[x,y],[x+(x-500)*.06,y+h]);
    }
    line("#13283f91",2,[0,y],[1000,y]);line("#c5fffa25",1,[0,y+2],[1000,y+2]);
  }
  ctx.save();ctx.translate(500,392);ctx.scale(1,.48);
  for(const r of [92,106,181,279,304]) ring(0,0,r,"#99e1d342",2);
  for(let i=0;i<24;i++){
    ctx.rotate(Math.PI/12);
    poly("#c7f0d360",[[0,-282],[6,-292],[0,-302],[-6,-292]]);
    if(i%3===0) line("#bdf5eb36",2,[0,-278],[74,-83],[0,-44],[-74,-83],[0,-278]);
  }
  poly("#ffd39366",[[0,-80],[15,-15],[67,0],[15,15],[0,80],[-15,15],[-67,0],[-15,-15]]);
  ctx.restore();
  // 石灯和近景
  function lamp(x,y,s){
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);
    ctx.fillStyle="#132338";ctx.fillRect(-10,-46,20,46);
    poly("#112135",[[-28,0],[-15,-10],[15,-10],[28,0]]);
    ctx.fillRect(-17,-66,34,33);ctx.fillStyle="#ffe8a1";ctx.fillRect(-10,-62,20,21);
    glow(0,-51,62,"#ff9a46b0");ctx.fillStyle="#2c2732";ctx.fillRect(-1,-62,2,21);
    poly("#152637",[[-30,-63],[0,-81],[30,-63]]);
    line("#ba926d",2,[-29,-63],[0,-81],[29,-63]);circle(0,-82,4,"#efb16f");
    ctx.restore();
  }
  for(const x of [90,305,695,910])lamp(x,267,x===90||x===910?1.12:.65);
  for(const side of [0,1]){
    ctx.save();ctx.translate(side*1000,0);ctx.scale(side?-1:1,1);
    line("#111b31",21,[-8,364],[27,143],[155,26]);
    line("#101b30",10,[16,173],[152,92],[261,61]);
    line("#101b30",6,[95,90],[180,71],[210,0]);
    for(let i=0;i<880;i++){
      const x=rng()*315,y=rng()*152-x*.29;
      if(y<0||y>118+14*Math.cos(x/20)-x*.29) continue;
      const size=4+rng()*11;
      const c=["#18223c","#42294b","#76395a","#a84866","#dc7480"][Math.floor(rng()*3+Math.max(0,y)/60)];
      poly(c,[[x-size,y],[x-4,y-size*.6],[x+size,y],[x+4,y+size*.58]]);
    }
    for(let i=0;i<125;i++){
      const x=rng()*390,y=600-rng()*Math.max(20,78-x*.18);
      pine(x,y+38,25+rng()*58,"#07182a");
      circle(x,y,2+rng()*6,["#142642","#26465b","#186260","#713e60"][i%4]);
    }
    lamp(48,548,1.4);
    ctx.restore();
  }
  for(let i=0;i<90;i++){
    const x=rng()*1000,y=260+rng()*336;
    poly("#e982934f",[[x,y],[x+6,y-2],[x+3,y+2],[x-2,y+2]]);
  }
};
