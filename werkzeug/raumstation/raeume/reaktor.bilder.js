// Eigene Aufkleber und Schirme des Reaktors
const kreis=t=>(g,b,h)=>{g.strokeStyle='#e6e4da';g.lineWidth=12;g.beginPath();g.arc(b/2,h/2,b/2-14,0,7);g.stroke();txt(g,t,b/2,h/2+8,120,'#e6e4da','center');abrieb(g,b,h,150)};
Object.assign(K,{
 reaktor(g,b,h){txt(g,'REAKTOR',b/2,h/2+8,112,HELL,'center');abrieb(g,b,h,300)},
 leitstand(g,b,h){txt(g,'LEITSTAND',b/2,h/2+8,92,HELL,'center');abrieb(g,b,h,240)},
 kreis1:kreis('1'),kreis2:kreis('2'),kreis3:kreis('3'),
 strahlung(g,b,h){g.fillStyle='#d9a01f';g.beginPath();g.arc(b/2,h/2,b/2-4,0,7);g.fill();g.fillStyle='#17191b';for(let i=0;i<3;i++){const a=i*2.094-2.094;g.beginPath();g.arc(b/2,h/2,b/2-20,a,a+1.047);g.arc(b/2,h/2,26,a+1.047,a,true);g.fill()}g.beginPath();g.arc(b/2,h/2,15,0,7);g.fill();abrieb(g,b,h,160)},
 // Mit dem Finger in Fett auf die Scheibe geschrieben
 fett(g,b,h){g.lineCap='round';const zeile=(t,y,s)=>{for(let i=0;i<9;i++){g.save();g.translate(b/2+Z(-2.4,2.4),y+Z(-2.4,2.4));g.rotate(-.025);txt(g,t,0,0,s,`rgba(226,222,200,${Z(.16,.34)})`,'center');g.restore()}for(let i=0;i<9;i++){const x=Z(b*.16,b*.84);g.strokeStyle=`rgba(226,222,200,${Z(.1,.3)})`;g.lineWidth=Z(2,5);g.beginPath();g.moveTo(x,y+s*.3);g.lineTo(x+Z(-2,2),y+s*.3+Z(10,58));g.stroke()}};zeile('SPRICH NICHT',120,98);zeile('SIE LERNEN',250,98);for(let i=0;i<5;i++){g.fillStyle='rgba(226,222,200,.16)';g.beginPath();g.ellipse(530+i*13,350-Math.sin(i*.8)*26,8,16,.2*(i-2),0,7);g.fill()}g.beginPath();g.ellipse(552,378,34,26,0,0,7);g.fill()},
});
Object.assign(S,{
 kernbild(g){kopf(g,'KERN 1',A,'LAST 31 %');g.strokeStyle=A;g.lineWidth=3;for(let i=0;i<4;i++){g.globalAlpha=1-i*.2;g.beginPath();g.ellipse(118,72+i*46,72,15,0,0,7);g.stroke()}g.globalAlpha=1;g.strokeRect(88,60,60,164);g.fillStyle=A;g.globalAlpha=.4;g.fillRect(92,120,52,100);g.globalAlpha=1;txt(g,'Kühlung',226,74,27,W);txt(g,'1  zu',226,112,27,ROT);txt(g,'2  zu',326,112,27,ROT);txt(g,'3  zu',426,112,27,ROT);txt(g,'Brennstäbe 0 von 3',226,162,27,W);txt(g,'Triebwerke gesperrt',226,210,29,ROT)},
});
