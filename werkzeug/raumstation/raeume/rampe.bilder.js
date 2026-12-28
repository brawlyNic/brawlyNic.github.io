// Aufkleber und Schirme der Startrampe: wie im Bohrlager, mit eigenen Schildern
const zettel=(g,b,h,l,s,d,f='#26313a',grund='#d6d0be')=>{g.fillStyle=grund;g.fillRect(0,0,b,h);g.fillStyle='rgba(70,50,20,.08)';for(let i=0;i<12;i++){g.beginPath();g.arc(Z(0,b),Z(0,h),Z(4,b*.2),0,7);g.fill()}l.forEach((t,i)=>{g.save();g.translate(16,48+i*d);g.rotate(Z(-.02,.02));txt(g,t,0,0,s,f);g.restore()})};
Object.assign(K,{
 nyx1(g,b,h){g.fillStyle='#c8591b';g.fillRect(0,0,b,h);g.fillStyle='#e6e0d0';g.fillRect(10,10,b-20,h-20);g.fillStyle='#c8591b';g.fillRect(18,18,b-36,h-36);txt(g,'NYX-1',b/2,h*.42,74,'#f0ead8','center');txt(g,'BOHRLAGER   7 PERSONEN',b/2,h*.80,24,'#f0ead8','center');abrieb(g,b,h,260)},
 lkarte(g,b,h){g.fillStyle='#c9c2ab';g.fillRect(0,0,b,h);g.strokeStyle='rgba(70,60,40,.55)';for(let k=0;k<9;k++){g.lineWidth=k%3?1.2:2.4;for(const [x,y,r] of [[110,120,1],[400,250,1.3],[330,60,.7]]){g.beginPath();for(let i=0;i<=60;i++){const a=i/60*6.283,q=(16+k*15)*r*(1+.18*Math.sin(a*3+x)+.08*Math.sin(a*7+y));g.lineTo(x+Math.cos(a)*q*1.2,y+Math.sin(a)*q)}g.stroke()}}
  const p=(x,y,t,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,7,0,7);g.fill();txt(g,t,x+12,y,20,f)};p(250,170,'NYX-1','#1b2a34');p(70,290,'Schiff?','#a02c1e');p(430,120,'WRACK','#a02c1e');p(150,240,'Schlucht','#1b2a34');p(330,310,'Rampe','#1b2a34');g.strokeStyle='#a02c1e';g.lineWidth=4;g.setLineDash([12,9]);g.beginPath();g.moveTo(250,170);g.lineTo(430,120);g.stroke();g.setLineDash([]);g.beginPath();g.arc(250,170,30,0,7);g.stroke();txt(g,'hier wohnt einer',150,140,18,'#a02c1e')},
 bohr3(g,b,h){g.fillStyle='#1b2024';g.fillRect(0,0,b,h);g.fillStyle=ORANGE;g.fillRect(0,0,14,h);txt(g,'BOHRUNG 3',34,44,54,HELL);txt(g,'2140 m',34,98,40,'#c79a2c');abrieb(g,b,h,120)},
 leute(g,b,h){zettel(g,b,h,[],30,40);txt(g,'BELEGSCHAFT',16,34,28,'#20282e');['Tamm','Reyes','Lindqvist','Mbeki','Sato','Mirna'].forEach((n,i)=>{txt(g,n,20,80+i*36,27,'#2a333a');g.strokeStyle='#8c1a10';g.lineWidth=4;g.beginPath();g.moveTo(14,80+i*36+Z(-3,3));g.lineTo(b-30,80+i*36+Z(-5,5));g.stroke()});txt(g,'Falk',20,80+6*36,27,'#2a333a')},
 wort(g,b,h){zettel(g,b,h,['Wer klopft:','etwas Neues','sagen lassen.','','Keiner von','uns klopft.'],27,40,'#5c1a12')},
 pruefer(g,b,h){g.fillStyle='#b9b3a2';g.fillRect(0,0,b,h);g.strokeStyle='#30363b';g.lineWidth=4;g.strokeRect(8,8,b-16,h-16);txt(g,'Heizung H-2',24,40,30,'#20282e');txt(g,'Prüfer: K. VOSS',24,84,28,'#20282e');abrieb(g,b,h,60)},
 poster(g,b,h){let v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,'#1a2d3c');v.addColorStop(1,'#7fa3b0');g.fillStyle=v;g.fillRect(0,0,b,h);g.fillStyle='#dfe8ea';g.beginPath();g.moveTo(0,h);for(let x=0;x<=b;x+=20)g.lineTo(x,h*.62-Math.abs(Math.sin(x*.021+1))*h*.28+Z(-4,4));g.lineTo(b,h);g.fill();txt(g,'NYX IV',b/2,40,44,'#e8e2d0','center');txt(g,'Bleib doch noch',b/2,h-22,24,'#26313a','center')},
});
Object.assign(S,{
 alarm(g){kopf(g,'NYX-1',ROT,'Tag 41');txt(g,'Bohrung 3 bleibt zu',256,90,38,W,'center');txt(g,'Nicht auf Stimmen',256,152,34,ROT,'center');txt(g,'im Schacht antworten',256,196,34,ROT,'center')},
 befund(g){kopf(g,'BOHRUNG 3',ORANGE,'2140 m');g.strokeStyle='#5fb8d0';g.lineWidth=3;for(let k=0;k<4;k++){g.beginPath();for(let x=20;x<492;x+=4)g.lineTo(x,90+k*34+Math.sin(x*.05+k*2)*6+Z(-3,3)*(k===3?4:1));g.stroke()}g.fillStyle=ORANGE;g.fillRect(250,60,8,180);txt(g,'Hohlraum, 31 Grad',270,222,26,ORANGE)},
 probe(g){kopf(g,'ECHOLOT',C,'Kanal 2');for(let i=0;i<460;i++){const x=Z(20,492),y=Z(60,244),d=Math.hypot(x-300,(y-190)*1.7);g.fillStyle=d<70?`rgba(255,150,60,${Z(.3,.9)})`:`rgba(80,200,225,${Z(.05,.35)})`;g.fillRect(x,y,Z(2,9),2)}txt(g,'antwortet',40,86,28,ORANGE)},
});
Object.assign(K,{
 bohr3(g,b,h){g.fillStyle='#e6e0d0';g.fillRect(0,0,b,h);g.fillStyle='#1b2024';g.fillRect(8,8,b-16,h-16);txt(g,'RAMPE 1',b/2,h/2,64,'#f0ead8','center');abrieb(g,b,h,160)},
 lkarte(g,b,h){zettel(g,b,h,['STARTFOLGE','1  Navigation einsetzen','2  Tankleitung auf','3  Zellen 1, 2, 3','4  Halden rufen','5  Freigabe: Zelle 2, dann Funk','Rückkapsel: 3 Plätze'],27,44)},
 poster(g,b,h){zettel(g,b,h,['Für den Tag,','an dem wir','heimfahren.','      Mirna'],34,50,'#3a2418','#d9cdaa')},
});
