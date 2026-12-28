// Aufkleber und Schirme des abgestürzten Ringstücks, Quartierschilder wie in gang.bilder.js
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
 ringa(g,b,h){txt(g,'QUARTIERE  RING A',b/2,h/2+6,66,DUNKEL,'center');abrieb(g,b,h,900)},
 kind:haus,kaja:schild('K. VOSS','Technik  A-07','#c79a2c'),tuer1:schild('WILK','Fracht  A-01'),tuer3:schild('OKOYE','Kommando  A-05'),
 tresor:schild('TRESOR 01','nur Kommando',ROT),
 erebosgross(g,b,h){txt(g,'EREBOS',b/2,h/2+16,210,'#e6e4da','center');abrieb(g,b,h,1400)},
 strich(g,b,h){g.strokeStyle='rgba(20,12,10,.9)';g.lineWidth=7;g.lineCap='round';for(let k=0;k<33;k++){const r=k/5|0,x=20+(r%3)*78+(k%5)*13,y=26+(r/3|0)*78;g.beginPath();if(k%5===4){g.moveTo(x-50,y+44);g.lineTo(x-4,y+8)}else{g.moveTo(x+Z(-2,2),y);g.lineTo(x+Z(-2,2),y+50)}g.stroke()}},
});
Object.assign(S,{
 sprache(g){kopf(g,'SPRACHSCHLOSS',ROT,'A-05');txt(g,'Freigabe Okoye',256,96,44,W,'center');txt(g,'Tresor offen',256,190,34,ROT,'center')},
});
