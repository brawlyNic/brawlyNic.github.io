// Zusätzliche Aufkleber für alle späteren Räume, gezeichnet mit den Helfern aus aufkleber.html
function blutfleck(g,b){for(let i=0;i<9;i++){const x=b/2+Z(-60,60),y=b/2+Z(-50,50),r=Z(18,62);g.fillStyle=`rgba(${Z(36,52)|0},4,3,.82)`;g.beginPath();for(let k=0;k<24;k++){const a=k/24*6.283,q=r*Z(.75,1.2);g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q*.8)}g.fill()}
 for(let i=0;i<150;i++){const a=Z(0,6.28),d=60+Math.pow(R(),2)*130;g.fillStyle=`rgba(46,5,4,${Z(.5,.9)})`;g.beginPath();g.ellipse(b/2+Math.cos(a)*d,b/2+Math.sin(a)*d*.8,Z(.8,5),Z(.6,2.4),a,0,7);g.fill()}
 g.lineCap='round';for(let i=0;i<5;i++){g.strokeStyle='rgba(44,5,4,.7)';g.lineWidth=Z(8,20);g.beginPath();const y=b/2+Z(-40,40);g.moveTo(b/2,y);g.quadraticCurveTo(b*.75,y+Z(-18,18),b-Z(6,50),y+Z(-14,30));g.stroke()}}
Object.assign(K,{
 blut:blutfleck,
 frachtb(g,b,h){txt(g,'FRACHTRAUM B',b/2,h/2+6,84,DUNKEL,'center');abrieb(g,b,h,240)},
 hangar1(g,b,h){txt(g,'HANGAR 1',b/2,h/2+8,112,DUNKEL,'center');abrieb(g,b,h,300)},
 anker(g,b,h){txt(g,'HALTEKLAMMERN',b/2,h/2+8,74,HELL,'center');abrieb(g,b,h,240)},
 treibstoff(g,b,h){g.fillStyle='#d9a01f';g.fillRect(0,0,b,h);txt(g,'TREIBSTOFF',b/2,44,50,DUNKEL,'center');txt(g,'Keine Funken',b/2,94,34,DUNKEL,'center');abrieb(g,b,h,160)},
 lande(g,b){g.strokeStyle='#c79a2c';g.lineWidth=16;g.beginPath();g.arc(b/2,b/2,b/2-14,0,7);g.stroke();g.lineWidth=5;g.beginPath();g.arc(b/2,b/2,b/2-34,0,7);g.stroke();txt(g,'1',b/2,b/2+10,150,'#c79a2c','center');abrieb(g,b,b,420)},
 labor(g,b,h){txt(g,'KRANKENSTATION',b/2,h/2+8,74,HELL,'center');abrieb(g,b,h,240)},
 erdspur(g,b){for(let i=0;i<190;i++){const a=Z(0,6.28),d=Math.pow(R(),1.4)*b*.42;g.fillStyle=`rgba(${Z(24,44)|0},${Z(18,28)|0},14,${Z(.35,.85)})`;g.beginPath();g.ellipse(b/2+Math.cos(a)*d,b/2+Math.sin(a)*d*.7,Z(1,14)*(1-d/b),Z(1,8)*(1-d/b),a,0,7);g.fill()}},
 gaerten(g,b,h){txt(g,'GÄRTEN',b/2,h/2+8,100,HELL,'center');abrieb(g,b,h,240)},
 nyx(g,b,h){g.fillStyle=HELL;txt(g,'NYX IV',14,62,92,HELL);txt(g,'EISPROBEN',16,132,54,HELL);g.fillStyle=ORANGE;g.fillRect(16,168,b-40,10);abrieb(g,b,h,420)},
 gefahr(g,b,h){g.translate(128,128);g.rotate(.785);g.fillStyle='#c9c4b4';g.fillRect(-84,-84,168,168);g.strokeStyle=DUNKEL;g.lineWidth=6;g.strokeRect(-74,-74,148,148);g.rotate(-.785);g.fillStyle=DUNKEL;for(let i=0;i<3;i++){g.save();g.rotate(i*2.094);g.beginPath();g.arc(0,-34,24,0,7);g.arc(0,-41,17,0,7,true);g.fill();g.restore()}g.beginPath();g.arc(0,0,9,0,7);g.fill();txt(g,'BIO',0,72,30,DUNKEL,'center');g.setTransform(1,0,0,1,0,0);abrieb(g,b,h,170)},
 last(g,b,h){txt(g,'TRAGLAST 12 t',b/2,h/2+5,66,'#17191b','center');abrieb(g,b,h,180)},
 nr12(g,b,h){txt(g,'EREB 0412',b/2,42,56,HELL,'center');txt(g,'MAX 14.200 kg',b/2,94,34,HELL,'center');abrieb(g,b,h,120)},
 pfeil(g,b,h){g.fillStyle='#c79a2c';g.beginPath();g.moveTo(128,20);g.lineTo(222,128);g.lineTo(164,128);g.lineTo(164,236);g.lineTo(92,236);g.lineTo(92,128);g.lineTo(34,128);g.fill();abrieb(g,b,h,420)},
 b1(g,b,h){zahl(g,b,h,'1')},b2(g,b,h){zahl(g,b,h,'2')},b3(g,b,h){zahl(g,b,h,'3')},
 bitte(g,b,h){g.fillStyle='#d8d5c8';g.fillRect(0,0,b,h);g.save();g.rotate(-.03);txt(g,'nicht öffnen',b/2,34,46,'#8c1a10','center');txt(g,'es antwortet',b/2,74,34,'#8c1a10','center');g.restore();abrieb(g,b,h,40)},
});
function zahl(g,b,h,t){g.strokeStyle='#c79a2c';g.lineWidth=14;g.strokeRect(16,16,b-32,h-32);txt(g,t,b/2,h/2+14,210,'#c79a2c','center');abrieb(g,b,h,420)}
