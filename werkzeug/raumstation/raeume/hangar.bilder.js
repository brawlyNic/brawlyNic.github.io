// Eigene Schirme des Hangars
Object.assign(S,{
 funk(g){kopf(g,'FUNK',ROT,'KANAL 4');txt(g,'Kaja Voss',16,74,42,W);txt(g,'Sprachzugang: aktiv',16,116,27,ROT);g.strokeStyle=ROT;g.lineWidth=3;g.beginPath();for(let x=16;x<496;x+=2){const e=.4+.6*Math.abs(Math.sin(x*.021));g.lineTo(x,168+Math.sin(x*.35)*22*e*Math.sin(x*.05))}g.stroke();txt(g,'41 Stimmen auf einer Leitung',16,228,27,'#ffb39c')},
 pumpe(g){kopf(g,'BETANKUNG',A,'LUMEN');txt(g,'Tank',16,80,30,W);g.globalAlpha=.2;g.fillStyle=A;g.fillRect(110,66,380,30);g.globalAlpha=1;for(let x=0;x<70;x+=14){g.fillRect(110+x,66,10,30)}txt(g,'18 %',498,130,44,A,'right');txt(g,'Pumpe steht',16,150,30,ROT);txt(g,'Klammern geschlossen',16,206,30,W)},
});
