// Eigene Schirme der Gärten
Object.assign(K,{pumpenhaus(g,b,h){g.fillStyle='#1b2024';g.fillRect(0,0,b,h);g.fillStyle=ORANGE;g.fillRect(0,0,10,h);txt(g,'PUMPENHAUS',b/2+4,h/2+3,36,HELL,'center');abrieb(g,b,h,60)},giesslied(g,b,h){g.fillStyle='#d8d5c8';g.fillRect(0,0,b,h);txt(g,'Gießlieder, E. S.',b/2,h/2+2,30,'#2a4a36','center');abrieb(g,b,h,40)}});
Object.assign(S,{
 wasser(g){kopf(g,'BEWÄSSERUNG',C,'KREIS NYX');[['Ventil 1','offen'],['Ventil 2','offen'],['Ventil 3','offen']].forEach((z,i)=>{txt(g,z[0],16,68+i*36,27,W);txt(g,z[1],250,68+i*36,27,A,'right')});g.strokeStyle=C;g.lineWidth=3;g.beginPath();for(let x=280;x<500;x+=2)g.lineTo(x,120+Math.sin(x*.11)*20*(x/500)+Math.sin(x*.43)*8);g.stroke();txt(g,'Fremdstoff im Wasser',16,192,30,ROT);txt(g,'Quelle: Eisprobe 0412',16,228,26,'#ffb39c')},
});
