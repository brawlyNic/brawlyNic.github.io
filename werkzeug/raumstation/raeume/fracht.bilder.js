// Eigene Schirme des Frachtraums
Object.assign(K,{buero(g,b,h){g.fillStyle='#1b2024';g.fillRect(0,0,b,h);g.fillStyle=ORANGE;g.fillRect(0,0,10,h);txt(g,'FRACHTBÜRO',b/2+4,h/2+3,36,HELL,'center');abrieb(g,b,h,60)}});
Object.assign(S,{
 kran(g){kopf(g,'KRANSTEUERUNG',A,'NOTSTROM');g.strokeStyle=A;g.lineWidth=3;g.strokeRect(24,60,250,160);g.beginPath();g.moveTo(24,84);g.lineTo(274,84);g.moveTo(150,84);g.lineTo(150,134);g.stroke();g.fillStyle=ROT;g.globalAlpha=.75;g.fillRect(104,134,92,44);g.globalAlpha=1;
  txt(g,'Energiezellen',296,78,26,W);for(let i=0;i<3;i++){g.strokeStyle=ROT;g.lineWidth=3;g.strokeRect(298+i*66,100,50,66);txt(g,String(i+1),323+i*66,134,36,ROT,'center')}txt(g,'Tor blockiert',296,204,30,ROT)},
 liste(g){kopf(g,'FRACHTBUCH',C,'TAG 209');[['0409','Hydraulik','A'],['0411','Saatgut','A'],['0412','Eisproben Nyx IV','B'],['0413','Eisproben Nyx IV','B'],['0414','leer gemeldet','?']].forEach((z,i)=>{const y=64+i*37,f=i>3?ROT:i>1?'#ffb35c':W;txt(g,z[0],14,y,27,f);txt(g,z[1],104,y,27,f);txt(g,z[2],496,y,27,f,'right')})},
});
