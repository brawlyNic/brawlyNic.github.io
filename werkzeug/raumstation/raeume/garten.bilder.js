// Eigene Schirme der Gärten
Object.assign(S,{
 wasser(g){kopf(g,'BEWÄSSERUNG',C,'KREIS NYX');[['Ventil 1','offen'],['Ventil 2','offen'],['Ventil 3','offen']].forEach((z,i)=>{txt(g,z[0],16,68+i*36,27,W);txt(g,z[1],250,68+i*36,27,A,'right')});g.strokeStyle=C;g.lineWidth=3;g.beginPath();for(let x=280;x<500;x+=2)g.lineTo(x,120+Math.sin(x*.11)*20*(x/500)+Math.sin(x*.43)*8);g.stroke();txt(g,'Fremdstoff im Wasser',16,192,30,ROT);txt(g,'Quelle: Eisprobe 0412',16,228,26,'#ffb39c')},
});
