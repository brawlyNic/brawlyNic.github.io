// Eigene Aufkleber und Schirme der Quartiere
const papier=(g,b,h,f='#d6d0be')=>{g.fillStyle=f;g.fillRect(0,0,b,h);g.fillStyle='rgba(70,50,20,.08)';for(let i=0;i<12;i++){g.beginPath();g.arc(Z(0,b),Z(0,h),Z(4,b*.2),0,7);g.fill()}};
const zeilen=(g,l,x,y,s,d,f='#26313a')=>l.forEach((t,i)=>{g.save();g.translate(x,y+i*d);g.rotate(Z(-.02,.02));txt(g,t,0,0,s,f);g.restore()});
const schild=(o,u,f=ORANGE)=>(g,b,h)=>{g.fillStyle='#1b2024';g.fillRect(0,0,b,h);g.fillStyle=f;g.fillRect(0,0,14,h);txt(g,o,30,44,46,HELL);txt(g,u,30,92,28,'#b9b5a8');abrieb(g,b,h,80)};
// Kinderzeichnung: Baumhaus mit zwei Geschwistern
const haus=(g,b,h)=>{const s=b/320;papier(g,b,h,'#d9d3c0');g.save();g.scale(s,s);const st=(f,w)=>{g.strokeStyle=f;g.lineWidth=w;g.lineCap='round'};
 st('#5d8a3c',7);for(let x=8;x<316;x+=9){g.beginPath();g.moveTo(x,222+Z(-4,4));g.lineTo(x+Z(-4,4),204+Z(-6,6));g.stroke()}
 st('#7a4a24',11);for(const x of [150,166,180]){g.beginPath();g.moveTo(x,214);g.lineTo(x+Z(-6,6),104);g.stroke()}
 st('#3f7a34',6);for(let i=0;i<70;i++){const a=Z(0,6.28),d=Z(20,64);g.beginPath();g.moveTo(166+Math.cos(a)*d*1.25,60+Math.sin(a)*d*.75);g.lineTo(166+Math.cos(a)*d*1.25+Z(-12,12),60+Math.sin(a)*d*.75+Z(-12,12));g.stroke()}
 st('#a8461a',6);g.strokeRect(128,66,78,50);g.beginPath();g.moveTo(120,68);g.lineTo(167,34);g.lineTo(214,68);g.stroke();g.strokeRect(156,86,20,29);
 const kind=(x,f,gips)=>{st(f,5);g.beginPath();g.arc(x,146,13,0,7);g.stroke();g.beginPath();g.moveTo(x,160);g.lineTo(x,190);g.lineTo(x-10,212);g.moveTo(x,190);g.lineTo(x+10,212);g.moveTo(x-18,172);g.lineTo(x,166);g.lineTo(x+18,174);g.stroke();if(gips){st('#f2efe6',11);g.beginPath();g.moveTo(x+4,168);g.lineTo(x+20,176);g.stroke()}g.fillStyle=f;g.beginPath();g.arc(x-4,144,1.8,0,7);g.arc(x+4,144,1.8,0,7);g.fill()};
 kind(70,'#28507a',true);kind(256,'#a02c1e',false);txt(g,'JONA',70,232,20,'#28507a','center');txt(g,'KAJA',256,232,20,'#a02c1e','center');
 st('#d9a01f',6);g.beginPath();g.arc(288,30,16,0,7);g.stroke();for(let i=0;i<8;i++){const a=i*.785;g.beginPath();g.moveTo(288+Math.cos(a)*22,30+Math.sin(a)*22);g.lineTo(288+Math.cos(a)*30,30+Math.sin(a)*30);g.stroke()}g.restore()};
Object.assign(K,{
 ringa(g,b,h){txt(g,'QUARTIERE  RING A',b/2,h/2+6,66,DUNKEL,'center');abrieb(g,b,h,240)},
 kind:haus,kindgross:haus,
 foto(g,b,h){g.fillStyle='#d9d5c9';g.fillRect(0,0,b,h);const x=14,y=14,w=b-28,k=h-52;let v=g.createLinearGradient(0,y,0,y+k);v.addColorStop(0,'#9db4b8');v.addColorStop(.55,'#c7b48c');v.addColorStop(.56,'#59683a');v.addColorStop(1,'#3a4426');g.fillStyle=v;g.fillRect(x,y,w,k);g.save();g.beginPath();g.rect(x,y,w,k);g.clip();
  g.fillStyle='#3c2a1a';g.fillRect(150,60,26,150);for(let i=0;i<90;i++){g.fillStyle=`rgba(${Z(40,80)|0},${Z(66,100)|0},${Z(28,44)|0},.8)`;g.beginPath();g.arc(163+Z(-95,95),44+Z(-40,32),Z(6,18),0,7);g.fill()}g.fillStyle='#5c4028';g.fillRect(118,66,92,48);g.fillStyle='#20160e';g.fillRect(150,78,26,36);
  const p=(q,f,c)=>{g.fillStyle=f;g.beginPath();g.moveTo(q-17,206);g.lineTo(q-14,158);g.quadraticCurveTo(q,146,q+14,158);g.lineTo(q+17,206);g.fill();g.fillStyle='#c79a78';g.beginPath();g.arc(q,138,12,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(q,134,13,3.1,6.3);g.fill()};p(118,'#3c5a72','#2a1a10');p(212,'#9a4a28','#4a2e18');g.fillStyle='#efece2';g.fillRect(122,166,26,12);g.restore();txt(g,'Sommer, das Baumhaus',b/2,h-20,22,'#2a3036','center')},
 poster(g,b,h){let v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,'#13202e');v.addColorStop(1,'#3b6f86');g.fillStyle=v;g.fillRect(0,0,b,h);g.fillStyle='#cfe2e6';g.beginPath();g.arc(b*.62,h*1.02,h*.66,0,7);g.fill();g.fillStyle='rgba(40,90,110,.35)';for(let i=0;i<9;i++)g.fillRect(b*.2,h*.55+i*13,b*.8,Z(2,7));g.fillStyle='#fff';for(let i=0;i<40;i++)g.fillRect(Z(0,b),Z(0,h*.5),1.6,1.6);txt(g,'NYX IV',18,44,58,'#f0e6cf');txt(g,'Eis, älter als das Leben',20,84,21,'#f0b060');abrieb(g,b,h,50)},
 dienst(g,b,h){papier(g,b,h);txt(g,'DIENSTPLAN',14,28,34,'#20282e');[['Okoye','Wache'],['Wilk','Fracht'],['K. Voss','Technik'],['Dr. Haddad','Klinik'],['Dr. Sørensen','Gärten'],['Brandt','Gärten']].forEach((z,i)=>{const y=70+i*37;txt(g,z[0],14,y,24,'#2a333a');txt(g,z[1],b-14,y,22,'#2a333a','right');g.fillStyle='#8c1a10';if(i==1||i==5||i==3){g.fillRect(10,y,b-20,4)}});txt(g,'wer fehlt?',60,298,28,'#8c1a10')},
 notiz1(g,b,h){papier(g,b,h);zeilen(g,['Nicht rennen.','Nicht rufen.','Türen leise','schließen.'],16,52,30,46)},
 notiz2(g,b,h){papier(g,b,h,'#cfc7a6');zeilen(g,['Brandt hat','heute Nacht','angeklopft.','Brandt ist','seit Montag','tot.'],16,36,28,38,'#5c1a12')},
 notiz3(g,b,h){papier(g,b,h);zeilen(g,['Jona anrufen','(ehrlich','diesmal)','','K.'],16,46,30,42)},
 kaja:schild('K. VOSS','Technik  A-07','#c79a2c'),tuer1:schild('WILK','Fracht  A-01'),tuer2:schild('BRANDT','Gärten  A-04'),tuer3:schild('OKOYE','Kommando  A-05'),tuer4:schild('DR. HADDAD','Klinik  A-06'),waschraum(g,b,h){g.fillStyle='#1b2024';g.fillRect(0,0,b,h);txt(g,'WASCHRAUM',b/2,h/2+3,40,HELL,'center');abrieb(g,b,h,60)},tuer5:schild('A-09','nicht belegt'),
});
Object.assign(S,{
 sprache(g){kopf(g,'SPRACHSCHLOSS',ROT,'A-10');txt(g,'Bitte sprechen',256,82,46,W,'center');g.strokeStyle=ROT;g.lineWidth=4;g.beginPath();for(let x=30;x<482;x+=3)g.lineTo(x,150+Math.sin(x*.21)*Math.sin(x*.03)*34);g.stroke();txt(g,'Stimme nicht erkannt',256,220,30,ROT,'center')},
});
