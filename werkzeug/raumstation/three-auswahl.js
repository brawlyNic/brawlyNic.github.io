// three.js komplett, damit alle Teile des Spiels dieselbe Datei nutzen. Bauen (in einem Ordner mit three@0.187.0 und esbuild):
// npx esbuild three-auswahl.js --bundle --minify --format=esm --legal-comments=inline --outfile=<Repo>/spiele/raumstation/three.min.js
export * from 'three';
