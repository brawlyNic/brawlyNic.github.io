// Eigener Schirm des Beobachtungsdecks: Außenkamera an Schleuse 2
Object.assign(S,{
 kragen(g){g.fillStyle='#0b1418';g.fillRect(0,0,512,256);const v=g.createRadialGradient(256,300,20,256,300,260);v.addColorStop(0,'#4d7c90');v.addColorStop(1,'#0b1418');g.fillStyle=v;g.fillRect(0,130,512,126);
  g.fillStyle='#2c383e';g.fillRect(0,36,512,40);for(let i=0;i<13;i++){g.fillStyle='#1a2327';g.fillRect(i*42+6,42,26,24)}
  g.lineWidth=16;for(let k=0;k<4;k++){g.strokeStyle=k%2?'#8b9599':'#5d686d';g.beginPath();for(let i=0;i<=26;i++){const a=.35+i/26*2.45,q=92+k*4+(i%5===k?14:0)*(i>9&&i<19?1:0);g.lineTo(256+Math.cos(a)*q*1.35,92+k*22+Math.sin(a)*q*.32)}g.stroke()}
  g.fillStyle='#0b1418';g.beginPath();g.moveTo(236,96);g.lineTo(300,92);g.lineTo(284,140);g.lineTo(322,226);g.lineTo(262,196);g.lineTo(226,230);g.lineTo(244,150);g.fill();g.strokeStyle='#c8591b';g.lineWidth=4;g.beginPath();g.moveTo(228,120);g.lineTo(206,206);g.moveTo(306,126);g.lineTo(352,214);g.stroke();
  for(let i=0;i<70;i++){g.fillStyle=`rgba(200,225,235,${Z(.1,.5)})`;g.fillRect(Z(120,430),Z(110,250),Z(1,5),Z(1,3))}
  g.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<256;y+=4)g.fillRect(0,y,512,1);kopf(g,'AUSSENKAMERA  SCHLEUSE 2',ROT,'KRAGEN GERISSEN');txt(g,'kein Druck',498,236,24,ROT,'right')},
});
