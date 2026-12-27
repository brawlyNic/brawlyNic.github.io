// Nur die Teile von three.js, die das Spiel braucht. Bauen (in einem Ordner mit three@0.187.0 und esbuild):
// npx esbuild three-auswahl.js --bundle --minify --format=esm --legal-comments=inline --outfile=<Repo>/spiele/raumstation/three.min.js
export { AdditiveBlending, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, CubeCamera, CylinderGeometry, DepthTexture,
  DoubleSide, FloatType, Group, HalfFloatType, IcosahedronGeometry, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, LineBasicMaterial, LineSegments, Matrix4, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, NoBlending, NoToneMapping, Object3D, OrthographicCamera, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Points,
  RepeatWrapping, RingGeometry, Scene, ShaderMaterial, SphereGeometry, SpotLight, SRGBColorSpace, LinearSRGBColorSpace, Texture, UnsignedIntType,
  Vector2, Vector3, WebGLCubeRenderTarget, WebGLRenderer, WebGLRenderTarget } from 'three';
