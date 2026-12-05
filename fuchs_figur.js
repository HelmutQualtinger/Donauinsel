/* Figur „Königin Esther“ (Ernst Fuchs, Fuchs-Villa Wien) als prozedurales Modell – 1:1 aus dem Projekt FuchsVilla kopiert (keine Referenz).
   Marmor mit Vertexfarben, Goldlocken/-schmuck, Schlange, goldene Rose, Sockel mit Akanthus. 1 Einheit = 1 m, auf 3,6 skaliert (Figur ≈ 13 m + Sockel).
   Zwei Figuren auf dem Dach des Siegesbogens „FINIS · VICTORIA“ (Zielbogen; Quadriga ausgeblendet), 14 m Sockelabstand, spiegelsymmetrisch zur Bogenachse (je 20° zur Mitte gedreht): rechts (von Norden gesehen) die schwarze Esther, links eine spiegelverkehrte weiße; beide blicken nach Norden; nur sichtbar, wenn die Kamera < 1800 m entfernt ist. */
(function () {
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  let ENV = null;
  function makeEnv() {                                  // kleine Studio-/Himmelsumgebung nur für die Reflexion des schwarzen Lacks (nicht scene.environment)
    const es = new THREE.Scene(), g = new THREE.SphereGeometry(50, 32, 16), cols = [], p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = (p.getY(i) / 50 + 1) / 2, c = new THREE.Color().lerpColors(new THREE.Color(0x6a6458), new THREE.Color(0x8fb8e8), t); cols.push(c.r, c.g, c.b) }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); es.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const box = (x, y, z, w, h, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .5), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i * .95) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m) };
    box(20, 25, 20, 18, 12, 9); box(-25, 12, 15, 10, 18, 5); box(0, 30, -25, 25, 8, 6); box(-20, 8, -25, 8, 14, 3);
    const pm = new THREE.PMREMGenerator(renderer); const t = pm.fromScene(es, 0.02).texture; return t;
  }
  function buildFuchsFigur(white) {
const marbleMat = new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:0.3,metalness:0,clearcoat:1,clearcoatRoughness:0.12,side:THREE.DoubleSide});
if(white){marbleMat.color.setScalar(.55);marbleMat.roughness=.2;marbleMat.clearcoat=.5;marbleMat.clearcoatRoughness=.15;marbleMat.envMap=ENV;marbleMat.envMapIntensity=.35;}   // weiße Esther: Marmor mit Maserung, poliert
else{marbleMat.vertexColors=false;marbleMat.color.set(0x060608);marbleMat.roughness=.07;marbleMat.metalness=.3;marbleMat.clearcoat=1;marbleMat.clearcoatRoughness=.03;marbleMat.envMap=ENV;marbleMat.envMapIntensity=1.5;}   // glänzend schwarz (Gold bleibt unverändert)
const goldMat = new THREE.MeshStandardMaterial({color:0xd69a1c,metalness:.55,roughness:.3,emissive:0x2e1c04,side:THREE.DoubleSide});
const darkMat = new THREE.MeshStandardMaterial({color:0x2a2a33,roughness:0.5});
const irisMat = new THREE.MeshStandardMaterial({color:0x8aa2b8,roughness:0.3});
const lipMat  = new THREE.MeshStandardMaterial({color:0xe3b8ae,roughness:0.4});
const tealMat = new THREE.MeshStandardMaterial({color:0x72d3c8,roughness:0.45});
const blueMat = new THREE.MeshStandardMaterial({color:0x2234b0,metalness:0.55,roughness:0.35,envMapIntensity:0.8});
const stoneMat= new THREE.MeshStandardMaterial({color:0xeeeae2,roughness:0.6});
const groundMat=new THREE.MeshStandardMaterial({color:0xd8d2c4,roughness:0.9});
function hash(x,y,z){const h=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return h-Math.floor(h);}
function vnoise(x,y,z){
  const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z);
  const s=t=>t*t*(3-2*t), fx=s(x-xi),fy=s(y-yi),fz=s(z-zi);
  const l=(a,b,t)=>a+(b-a)*t;
  return l(l(l(hash(xi,yi,zi),hash(xi+1,yi,zi),fx),l(hash(xi,yi+1,zi),hash(xi+1,yi+1,zi),fx),fy),
           l(l(hash(xi,yi,zi+1),hash(xi+1,yi,zi+1),fx),l(hash(xi,yi+1,zi+1),hash(xi+1,yi+1,zi+1),fx),fy),fz);
}
function fbm(x,y,z){let s=0,a=.5;for(let i=0;i<4;i++){s+=a*vnoise(x,y,z);x*=2;y*=2;z*=2;a*=.5;}return s;}
function marbleize(geo){
  const p=geo.attributes.position, c=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const f=fbm(x*2.2,y*2.2,z*2.2);
    const v=Math.pow(1-Math.abs(Math.sin(y*2.5+x*1.2+f*7)),14);
    const s=0.86-0.035*f-0.01*v;
    c[i*3]=s; c[i*3+1]=s*0.945; c[i*3+2]=s*0.74;
  }
  geo.setAttribute('color',new THREE.BufferAttribute(c,3));
}
const statue = new THREE.Group();
function addMesh(geo,mat,parent=statue){const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function W(geo){marbleize(geo);return addMesh(geo,marbleMat);}
function G(geo){return addMesh(geo,goldMat);}
function ellipsoid(cx,cy,cz,rx,ry,rz,opts={}){
  const g=new THREE.SphereGeometry(1,opts.w||40,opts.h||28);
  if(opts.pre)opts.pre(g);
  g.applyMatrix4(new THREE.Matrix4().makeScale(rx,ry,rz));
  g.applyMatrix4(new THREE.Matrix4().makeTranslation(cx,cy,cz));
  return g;
}
function xform(geo,M){geo.applyMatrix4(M);return geo;}

/* variabler Röhrenquerschnitt entlang Kurve */
function tubeGeo(pts,radii,seg=48,rad=18){
  const curve=new THREE.CatmullRomCurve3(pts.map(p=>V3(...p)),false,'catmullrom',0.5);
  const rc=new THREE.CatmullRomCurve3(radii.map(r=>V3(r,0,0)),false,'catmullrom',0.5);
  const fr=curve.computeFrenetFrames(seg,false);
  const pos=[],idx=[];
  for(let i=0;i<=seg;i++){
    const t=i/seg,P=curve.getPointAt(t),r=Math.max(0.004,rc.getPoint(t).x);
    for(let j=0;j<rad;j++){
      const a=j/rad*Math.PI*2,cs=Math.cos(a),sn=Math.sin(a);
      pos.push(P.x+r*(cs*fr.normals[i].x+sn*fr.binormals[i].x),
               P.y+r*(cs*fr.normals[i].y+sn*fr.binormals[i].y),
               P.z+r*(cs*fr.normals[i].z+sn*fr.binormals[i].z));
    }
  }
  for(let i=0;i<seg;i++)for(let j=0;j<rad;j++){
    const a=i*rad+j,b=i*rad+(j+1)%rad,c=(i+1)*rad+j,d=(i+1)*rad+(j+1)%rad;
    idx.push(a,c,b,b,c,d);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setIndex(idx);g.computeVertexNormals();
  return {geo:g,curve,frames:fr,radiusAt:t=>rc.getPoint(t).x};
}
/* Röhre inkl. Endkugeln */
function tube(pts,radii,mat,opts={}){
  const t=tubeGeo(pts,radii,opts.seg,opts.rad);
  if(mat==='W')W(t.geo);else addMesh(t.geo,mat);
  if(!opts.noCaps){
    const s=pts[0],e=pts[pts.length-1];
    const add=(p,r)=>{const g=ellipsoid(p[0],p[1],p[2],r,r,r,{w:16,h:12});mat==='W'?W(g):addMesh(g,mat);};
    add(s,radii[0]);add(e,radii[radii.length-1]);
  }
  return t;
}

/* Torso: elliptische Ringe  [y, rx, rz, z-Versatz] */
function loft(profile,rings=90,seg=64){
  const A=new THREE.CatmullRomCurve3(profile.map(p=>V3(p[0],p[1],p[2])),false,'catmullrom',0.5);
  const B=new THREE.CatmullRomCurve3(profile.map(p=>V3(p[3],0,0)),false,'catmullrom',0.5);
  const pos=[],idx=[];
  for(let i=0;i<=rings;i++){
    const t=i/rings,a=A.getPoint(t),cz=B.getPoint(t).x;
    for(let j=0;j<seg;j++){
      const th=j/seg*Math.PI*2;
      pos.push(a.y*Math.cos(th),a.x,cz+a.z*Math.sin(th));
    }
  }
  for(let i=0;i<rings;i++)for(let j=0;j<seg;j++){
    const a=i*seg+j,b=i*seg+(j+1)%seg,c=(i+1)*seg+j,d=(i+1)*seg+(j+1)%seg;
    idx.push(a,c,b,b,c,d);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setIndex(idx);g.computeVertexNormals();
  return g;
}

/* ============================================================
   FIGUR  (Proportionen nach Seitenansicht: große Brüste, weit
   ausladendes Gesäß, säulenartige Beine, lockiger Goldhelm mit Kamm)
   ============================================================ */
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const R=rng(11);
const pearlMat=new THREE.MeshPhysicalMaterial({color:0xf2eef8,roughness:.15,metalness:0,clearcoat:1,iridescence:.6});

/* Gold-Locken als Instanzen */
function curls(list){
  const im=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),goldMat,list.length);
  const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();
  list.forEach((c,i)=>{
    e.set(R()*6.28,R()*6.28,R()*6.28);q.setFromEuler(e);
    m.compose(c.p,q,V3(c.r*(c.sx||1),c.r*(c.sy||.8),c.r*(c.sz||1.25)));
    im.setMatrixAt(i,m);
  });
  im.castShadow=true;im.receiveShadow=true;statue.add(im);return im;
}
function leafGeo(L,Wd,bend){ // gebogenes Blatt entlang +z
  const g=new THREE.SphereGeometry(1,14,10);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    let x=p.getX(i)*Wd,y=p.getY(i)*.012,z=p.getZ(i)*L;
    y+=bend*z*z; // aufwärts gebogen
    x*=1+.4*Math.sin(z*45); y+=.012*Math.sin(z*40+x*30); // gewellter, gekräuselter Rand
    p.setXYZ(i,x,y,z+L);
  }
  g.computeVertexNormals();return g;
}

/* ---------- Torso ---------- [y, rx, rz, z-Mitte] */
W(loft([
  [3.04,.085,.085,0],[2.94,.10,.10,0],[2.84,.19,.13,0],[2.70,.38,.20,-.02],
  [2.55,.44,.26,-.03],[2.38,.47,.30,-.02],[2.15,.48,.33,0],[2.0,.50,.40,.03],
  [1.82,.57,.50,.0],[1.60,.61,.52,-.08],[1.40,.58,.45,-.12],[1.22,.46,.34,-.08]
],110,72));
// Bauch mit Falten, Hüftpolster
for(const s of[-1,1]){
  W(ellipsoid(s*.40,1.75,.0,.2,.26,.3));           // Hüftpolster
  // gewaltiges Gesäß
  W(ellipsoid(s*.26,1.42,-.42,.33,.54,.34,{w:56,h:40}));
  // Brüste (weit nach vorne)
  W(ellipsoid(s*.21,2.38,.38,.25,.27,.33,{w:56,h:40}));
  W(ellipsoid(s*.20,2.52,.28,.22,.2,.22));          // Brustansatz
  // Schultern / Oberarmmuskeln
  W(ellipsoid(s*.47,2.64,0,.18,.17,.17));
}
// Schlüsselbein-/Nackenpartie
W(ellipsoid(0,2.80,-.02,.26,.1,.15));

/* ---------- Angedeutete Muskel- und Faltenlinien (feine Ritzungen) ---------- */
const grooveMat=new THREE.MeshStandardMaterial({color:0x6f6350,roughness:.6});
function groove(pts,r=.0055){}   // Muskel-/Faltenlinien entfernt: nur glatter schwarzer Marmor
function legLine(lt,s,t0,t1,psi0,psi1,n=26,off=.007,r=.0048){
  const pts=[];
  for(let i=0;i<=n;i++){const u=i/n,t=t0+(t1-t0)*u,P=lt.curve.getPointAt(t),rr=lt.radiusAt(t)+off,psi=psi0+(psi1-psi0)*u;
    pts.push([P.x+s*rr*Math.sin(psi),P.y,P.z+rr*Math.cos(psi)]);}
  groove(pts,r);
}
/* ---------- Beine ---------- */
for(const s of[-1,1]){
  const lt=tube([[s*.22,1.42,-.10],[s*.21,1.05,-.06],[s*.20,.72,.0],[s*.18,.42,-.03],[s*.17,.12,-.02]],
       [.43,.33,.22,.17,.082],'W',{seg:60,rad:26});
  // Muskellinien: Oberschenkel (außen, innen, Mitte), Kniescheibe, Schienbein, Wade
  legLine(lt,s,.07,.47,.95,.50);
  legLine(lt,s,.10,.46,-.60,-.28);
  legLine(lt,s,.15,.47,.28,.10,26,.007,.004);
  { const pts=[];for(let i=0;i<=28;i++){const a=i/28*Math.PI*2,dx=.09*Math.cos(a);
      pts.push([s*(.20+dx),.72+.095*Math.sin(a),.012+Math.sqrt(Math.max(.01,.23*.23-dx*dx))]);}
    groove(pts,.003); }
  legLine(lt,s,.58,.90,.40,.12);
  legLine(lt,s,.56,.84,1.50,1.15);
  legLine(lt,s,.56,.80,-.9,-.5,20);
  // Gesäßfalte (Linie zwischen Gesäß und Oberschenkel)
  { const pts=[];for(let i=0;i<=30;i++){const u=i/30,x=s*(.03+.50*u),dx=x-s*.26,y=1.14+.07*Math.sin(Math.PI*u);
      const k=Math.max(0,1-(dx/.33)**2-((y-1.42)/.54)**2);pts.push([x,y,-.42-.34*Math.sqrt(k)-.004]);}
    groove(pts,.004); }
  // Fuß
  W(ellipsoid(s*.17,.06,.09,.085,.055,.20));
  W(ellipsoid(s*.17,.09,-.03,.07,.08,.08));
  for(let k=0;k<5;k++){
    W(ellipsoid(s*.17+(k-2)*.033,.034,.275-Math.abs(k-2)*.014,.019,.019,.03,{w:12,h:8}));
    addMesh(ellipsoid(s*.17+(k-2)*.033,.04,.30-Math.abs(k-2)*.014,.011,.007,.012,{w:8,h:6}),pearlMat);
  }
}

/* ---------- Hals & Kopf ---------- */
tube([[0,2.84,0],[0,2.97,.01],[0,3.07,.02]],[.105,.085,.08],'W');
const lineMat=new THREE.MeshStandardMaterial({color:0x8d8a90,roughness:.5});
/* Kopf als eine durchgehende Fläche; Gesichtszüge werden als weiche Gauß-Wölbungen eingearbeitet */
(function(){
  const g=new THREE.SphereGeometry(1,150,110),p=g.attributes.position;
  const CY=3.12,CZ=.01,RX=.185,RY=.215,RZ=.19;
  const G2=(x,y,cx,cy,sx,sy,a)=>a*Math.exp(-((x-cx)*(x-cx)/(2*sx*sx)+(y-cy)*(y-cy)/(2*sy*sy)));
  const ink=new Float32Array(p.count);
  for(let i=0;i<p.count;i++){
    let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(y<0){const k=1+0.22*y;x*=k;z*=1+0.08*y;}
    if(y<-.55&&z>0)z+=.05*(-y-.55);                 // kleines rundes Kinn
    if(y>.3)x*=1-.05*(y-.3);
    let X=x*RX,Y=CY+y*RY,Z=CZ+z*RZ,d=0,k=0;
    if(Z>CZ+.02){
      const ax=Math.abs(X);
      d+=G2(ax,Y,.075,3.172,.034,.014,.011);        // Oberlid-Wulst
      d+=G2(ax,Y,.075,3.145,.036,.005,-.0065);      // Lidspalte (geschlossen)
      d+=G2(ax,Y,.075,3.126,.030,.010,.005);        // Unterlid
      d+=G2(ax,Y,.078,3.222,.052,.012,.008);        // Brauenwulst
      d+=G2(ax,Y,.040,3.185,.030,.030,-.004);       // Nasenwurzel-Mulde
      d+=G2(X,Y,0,3.115,.015,.048,.013);            // Nasenrücken
      d+=G2(X,Y,0,3.064,.026,.020,.023);            // Nasenspitze
      d+=G2(ax,Y,.031,3.056,.014,.013,.011);        // Nasenflügel
      d+=G2(ax,Y,.092,3.040,.048,.042,.017);        // volle Wangen
      d+=G2(X,Y,0,3.030,.008,.011,-.003);           // Philtrum
      d+=G2(X,Y,0,3.013,.033,.0095,.009);           // Oberlippe
      d+=G2(X,Y,0,2.983,.031,.012,.011);            // Unterlippe
      d+=G2(X,Y,0,2.997,.036,.0035,-.006);          // Mundspalte
      d+=G2(X,Y,0,2.945,.036,.024,.012);            // Kinn
      d+=G2(ax,Y,.062,3.012,.012,.03,-.004);        // Nasolabialfalte
      // feine dunkle Linien (Lidspalte, Mund, Nasenlöcher)
      const u=(ax-.075)/.04, ys=3.143+.012*u*u;
      if(Math.abs(u)<1.3)k=Math.max(k,G2(ax,Y,.075,ys,.034,.0022,1));
      k=Math.max(k,G2(X,Y,0,2.997,.034,.0022,1));
      k=Math.max(k,G2(ax,Y,.017,3.047,.007,.004,1));
    }
    const dx=X,dy=Y-CY,dz=Z-CZ,l=Math.hypot(dx,dy,dz);
    d*=1.3;p.setXYZ(i,X+dx/l*d,Y+dy/l*d,Z+dz/l*d);
    ink[i]=k;
  }
  g.computeVertexNormals();
  marbleize(g);
  const c=g.attributes.color;
  for(let i=0;i<c.count;i++){const f=1-.6*Math.min(1,ink[i]);c.setXYZ(i,c.getX(i)*f,c.getY(i)*f,c.getZ(i)*f);}
  addMesh(g,marbleMat);
})();
for(const s of[-1,1]){
  W(ellipsoid(s*.185,3.12,-.02,.022,.05,.03,{w:14,h:10}));       // Ohren
}

/* ---------- Arme ---------- */
const armL=[[-.50,2.64,0],[-.82,2.40,.06],[-.98,2.05,.06],[-1.07,1.72,.08]];
const armR=[[.50,2.64,0],[.82,2.50,.0],[1.00,2.30,-.04],[1.14,2.12,-.02]];
const armRad=[.16,.145,.11,.062];
const aL=tube(armL,armRad,'W',{seg:50,rad:22});
const aR=tube(armR,armRad,'W',{seg:50,rad:22});

function hand(wrist,dir,roll=0,curl=1){
  const q=new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),dir.clone().normalize());
  const qr=new THREE.Quaternion().setFromAxisAngle(V3(0,1,0),roll);
  const M=new THREE.Matrix4().compose(wrist,q.multiply(qr),V3(1,1,1));
  W(xform(ellipsoid(0,.07,0,.062,.078,.028),M));
  W(xform(ellipsoid(.05,.04,.0,.025,.04,.022),M));  // Daumenballen
  const lens=[.11,.135,.125,.095];
  for(let f=0;f<4;f++){
    const x=-.042+f*.028,L=lens[f];
    const pts=[[x,.12,0],[x*1.1,.12+L*.45,.02*curl],[x*1.2,.12+L*.8,.045*curl],[x*1.25,.12+L,.06*curl]];
    W(xform(tubeGeo(pts,[.017,.0155,.0135,.011],12,8).geo,M));
    W(xform(ellipsoid(x*1.25,.12+L,.06*curl,.011,.011,.011,{w:8,h:6}),M));
    addMesh(xform(ellipsoid(x*1.25,.12+L-.004,.06*curl+.007,.0085,.011,.003,{w:8,h:6}),M),pearlMat);
  }
  const t=tubeGeo([[.058,.04,0],[.098,.10,.035],[.112,.16,.06*curl]],[.021,.017,.013],10,8);
  W(xform(t.geo,M));
  W(xform(ellipsoid(.112,.16,.06*curl,.013,.013,.013,{w:8,h:6}),M));
  addMesh(xform(ellipsoid(.112,.165,.067*curl,.009,.011,.003,{w:8,h:6}),M),pearlMat);
  return M;
}
hand(V3(...armL[3]),V3(-.35,-.9,.15),0.2,1);
const dirR=V3(.75,-.45,.35);
hand(V3(...armR[3]),dirR,-0.4,1.6);

for(const [P,dir] of [[armL[3],V3(.3,.9,-.1)],[armR[3],V3(-.6,.8,0)]]){
  const g=new THREE.TorusGeometry(.078,.016,10,28);
  const q=new THREE.Quaternion().setFromUnitVectors(V3(0,0,1),dir.normalize());
  g.applyMatrix4(new THREE.Matrix4().compose(V3(P[0],P[1],P[2]).add(dir.clone().multiplyScalar(-.03)),q,V3(1,1,1)));
  G(g);
}

// Schlange am Arm
(function(){
  const pts=[],radii=[],N=70,turns=3.6;
  for(let i=0;i<=N;i++){
    const t=0.1+0.82*i/N,P=aL.curve.getPointAt(t);
    const k=Math.min(Math.floor(t*50),50),n=aL.frames.normals[k],b=aL.frames.binormals[k];
    const a=i/N*turns*Math.PI*2,r=aL.radiusAt(t)+0.02;
    pts.push([P.x+r*(Math.cos(a)*n.x+Math.sin(a)*b.x),P.y+r*(Math.cos(a)*n.y+Math.sin(a)*b.y),P.z+r*(Math.cos(a)*n.z+Math.sin(a)*b.z)]);
    radii.push(0.008+0.024*Math.sin(Math.PI*Math.min(1,i/N*1.15))*0.9+0.006*i/N);
  }
  tube(pts,radii,goldMat,{seg:200,rad:10});
  const hp=pts[pts.length-1];
  G(ellipsoid(hp[0],hp[1],hp[2],.034,.026,.04,{w:16,h:12}));
  for(const sx of[-1,1])G(ellipsoid(hp[0]+sx*.016,hp[1]+.014,hp[2]+.025,.007,.007,.007,{w:8,h:6}));
})();

/* ---------- Goldene Rose (rechte Hand) ---------- */
(function(){
  const wr=V3(...armR[3]),d=dirR.clone().normalize();
  const F=wr.clone().add(d.clone().multiplyScalar(.2)).add(V3(.03,.12,.05));
  const stem=tube([[F.x-.2,F.y-.36,F.z-.03],[F.x-.09,F.y-.17,F.z-.01],[F.x-.02,F.y-.05,F.z]],[.011,.011,.013],goldMat);
  const layers=[[5,.2,.6,.022],[7,.55,.8,.03],[9,.85,1.0,.04],[10,1.15,1.15,.052]];
  layers.forEach(([n,tilt,sz,rad],li)=>{
    for(let i=0;i<n;i++){
      const a=i/n*Math.PI*2+li*.5;
      const g=new THREE.SphereGeometry(1,14,10);
      g.applyMatrix4(new THREE.Matrix4().makeScale(.032*sz,.052*sz,.010));
      g.applyMatrix4(new THREE.Matrix4().makeTranslation(0,.05*sz,0));
      g.applyMatrix4(new THREE.Matrix4().makeRotationZ(tilt));
      g.applyMatrix4(new THREE.Matrix4().makeTranslation(rad*.4,li*-.008,0));
      const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,a,0));
      g.applyMatrix4(new THREE.Matrix4().compose(F,q,V3(1,1,1)));
      G(g);
    }
  });
  G(ellipsoid(F.x,F.y+.03,F.z,.025,.03,.025,{w:12,h:10}));
  // Kelchblätter + Blätter am Stiel
  for(let i=0;i<5;i++){
    const g=leafGeo(.07,.016,.9);
    g.applyMatrix4(new THREE.Matrix4().makeRotationX(-.7));
    g.applyMatrix4(new THREE.Matrix4().makeRotationY(i/5*Math.PI*2));
    g.applyMatrix4(new THREE.Matrix4().makeTranslation(F.x,F.y-.05,F.z));G(g);
  }
  [[.25,.5],[.5,-2.4],[.75,1.9]].forEach(([t,rot])=>{
    const P=stem.curve.getPointAt(t);
    const g=leafGeo(.15,.045,1.4);
    g.applyMatrix4(new THREE.Matrix4().makeRotationX(-.5));
    g.applyMatrix4(new THREE.Matrix4().makeRotationY(rot));
    g.applyMatrix4(new THREE.Matrix4().makeTranslation(P.x,P.y,P.z));G(g);
  });
})();

/* ---------- Goldschmuck ---------- */
for(const s of[-1,1]){
  // Brustplatte: Muschel-/Blattform mit Rippen und Rand-Locken
  const cx=s*.20,cy=2.34,cz=.70,rot=s*.45;
  const place=g=>{g.applyMatrix4(new THREE.Matrix4().makeRotationY(rot));g.applyMatrix4(new THREE.Matrix4().makeTranslation(cx,cy,cz));return g;};
  G(place(ellipsoid(0,0,0,.115,.125,.03,{w:28,h:18})));
  for(let k=1;k<=4;k++){const t=new THREE.TorusGeometry(.02*k,.004,6,24);t.applyMatrix4(new THREE.Matrix4().makeTranslation(0,0,.026));G(place(t));}
  const lst=[];for(let i=0;i<14;i++){const a=i/14*Math.PI*2;
    const p=V3(Math.cos(a)*.115,Math.sin(a)*.125,.01).applyMatrix4(new THREE.Matrix4().makeRotationY(rot)).add(V3(cx,cy,cz));
    lst.push({p,r:.017+R()*.01});}
  curls(lst);
}
// Lockenkragen am Hals
(function(){
  const l=[];
  for(let i=0;i<46;i++){const a=i/46*Math.PI*2;
    if(Math.sin(a)>.2)continue;
    l.push({p:V3(Math.cos(a)*.14,2.87+R()*.03,Math.sin(a)*.12+.01),r:.022+R()*.012});}
  curls(l);
})();

/* ---------- Goldene Locken-Haube + Kamm ---------- */
(function(){
  const HC=V3(0,3.13,0),HR=V3(.195,.235,.205),l=[];
  for(let i=0;i<1800;i++){
    const ct=1-R()*(1-Math.cos(2.0)),th=Math.acos(ct),ph=R()*Math.PI*2;
    const front=Math.abs(Math.atan2(Math.sin(ph),Math.cos(ph)))<1.15;
    if(front&&th>1.15)continue;                 // Gesicht frei
    const k=1.02+R()*.07;
    l.push({p:V3(HC.x+Math.sin(th)*Math.sin(ph)*HR.x*k,HC.y+Math.cos(th)*HR.y*k,HC.z+Math.sin(th)*Math.cos(ph)*HR.z*k),r:.017+R()*.012});
  }
  // Stirn-Locken (Haaransatz)
  for(let i=0;i<40;i++){const a=-1.1+i/39*2.2;
    l.push({p:V3(Math.sin(a)*.17,3.30-Math.abs(a)*.03+R()*.015,Math.cos(a)*.17),r:.014+R()*.008});}
  // Wangen-/Nacken-Locken
  for(const s of[-1,1])for(let i=0;i<110;i++){
    l.push({p:V3(s*(.17+R()*.05),3.12-R()*.28,-.10+R()*.12),r:.015+R()*.010});}
  for(let i=0;i<90;i++)l.push({p:V3((R()-.5)*.26,3.1-R()*.35,-.14-R()*.06),r:.017+R()*.01});

  // Kamm entlang einer Kurve
  const C=new THREE.CatmullRomCurve3([[0,3.33,.15],[0,3.50,.14],[0,3.66,.04],[0,3.72,-.12],[0,3.62,-.32],[0,3.38,-.5],[0,3.05,-.60],[0,2.72,-.63],[0,2.50,-.56]].map(p=>V3(...p)));
  const wd=t=>.06+.12*Math.pow(Math.sin(Math.PI*Math.min(1,t*1.2+.05)),.7)*(1-.45*t*t);
  const th=t=>.05+.05*Math.sin(Math.PI*Math.min(1,t*1.4))+.02*t;
  const frame=t=>{const T=C.getTangentAt(t),S=V3(1,0,0),N=new THREE.Vector3().crossVectors(S,T).normalize();return {P:C.getPointAt(t),S,N};};
  for(let i=0;i<3200;i++){
    const t=Math.pow(R(),.9),f=frame(t);
    const u=(R()*2-1),v=(R()*2-1);
    const p=f.P.clone().addScaledVector(f.S,u*wd(t)).addScaledVector(f.N,v*th(t));
    l.push({p,r:.02+R()*.014,sx:1+R()*.4,sy:.7,sz:1.4});
  }
  // große eingerollte Stirnlocke vorne oben
  for(let i=0;i<28;i++){const t=.08+R()*.14,f=frame(t);
    l.push({p:f.P.clone().addScaledVector(f.S,(R()*2-1)*.13).addScaledVector(f.N,.04+R()*.04),r:.03+R()*.018});}
  curls(l);
  // wellige Strähnen (Fluss)
  for(let k=-4;k<=4;k++){
    const pts=[],rad=[];
    for(let i=0;i<=40;i++){
      const t=.05+.93*i/40,f=frame(t);
      const off=(k/4)*wd(t)*.85+Math.sin(t*22+k*1.3)*.016;
      pts.push(f.P.clone().addScaledVector(f.S,off).addScaledVector(f.N,th(t)*.9+Math.cos(t*18+k)*.012).toArray());
      rad.push(.016+.01*Math.sin(t*9+k));
    }
    tube(pts,rad,goldMat,{seg:80,rad:8,noCaps:true});
  }
})();

/* ---------- Sockel (weiße Scheibe auf türkisem Block) ---------- */
const creamMat=new THREE.MeshPhysicalMaterial({color:0xf3eedf,roughness:.3,clearcoat:.6});
addMesh(new THREE.CylinderGeometry(1.2,1.25,.22,72).translate(0,-.11,0),creamMat);
const ped=new THREE.Mesh(new THREE.BoxGeometry(2.5,.3,2.0),tealMat);
ped.position.y=-.43;ped.castShadow=ped.receiveShadow=true;statue.add(ped);

// Akanthus-Blätter, Locken und goldene Ranken auf dem Sockel
function acanthus(x,z,rot,sc){
  const l=[];
  for(let i=0;i<9;i++){
    const a=rot+(i-4)*.42+(R()-.5)*.2;
    const g=leafGeo((.14+R()*.1)*sc,(.045+R()*.02)*sc,2.2+R()*1.5);
    g.applyMatrix4(new THREE.Matrix4().makeRotationX(-.12));
    g.applyMatrix4(new THREE.Matrix4().makeRotationY(a));
    g.applyMatrix4(new THREE.Matrix4().makeTranslation(x,.025+i%3*.015,z));
    G(g);
    const e=V3(0,0,1).multiplyScalar((.28+R()*.12)*sc).applyAxisAngle(V3(0,1,0),a);
    { // eingerollte Ranke an der Blattspitze
      const tip=V3(x+e.x*1.05,.05,z+e.z*1.05),dh=V3(e.x,0,e.z).normalize(),pts=[],n=18;
      for(let q=0;q<=n;q++){const t=q/n,an=t*Math.PI*2*1.4,r=.04*sc*(1-t*.75);
        pts.push(tip.clone().addScaledVector(dh,Math.sin(an)*r+t*.02).addScaledVector(V3(0,1,0),(1-Math.cos(an))*r*1.2+.01).toArray());}
      tube(pts,pts.map((_,q)=>.009*sc*(1-q/n*.7)+.003),goldMat,{rad:8,seg:30,noCaps:true});
    }
    for(let k=0;k<3;k++)l.push({p:V3(x+e.x*(.7+k*.15),.05+k*.012,z+e.z*(.7+k*.15)),r:(.02+R()*.015)*sc});
  }
  curls(l);
}
acanthus(-.62,.50,.9,1.1); acanthus(-.35,.72,.2,.8); acanthus(.68,.45,-.9,.85);
acanthus(.35,-.62,3.4,.7); acanthus(-.62,-.45,2.3,.8);
for(const [x0,z0,x1,z1] of [[.15,.45,.95,.05],[-.2,.3,.3,.8],[.2,-.4,.9,-.5]]){
  const pts=[];for(let i=0;i<=24;i++){const t=i/24;pts.push([x0+(x1-x0)*t+Math.sin(t*14)*.04,.03+Math.abs(Math.sin(t*9))*.03,z0+(z1-z0)*t+Math.cos(t*14)*.04]);}
  tube(pts,pts.map((_,i)=>.012*(1-i/30)+.004),goldMat,{rad:8,noCaps:true});
}
statue.position.y=0.0;

/* ---------- Kopf tiefer setzen (kurzer Hals, Kinn nach vorn/oben wie im Foto) ---------- */
(function(){
  const PY=3.0,hg=new THREE.Group();
  hg.position.set(0,PY-.11,.06);hg.rotation.x=-.13;statue.add(hg);
  const cy=c=>{
    if(c.isInstancedMesh){const m=new THREE.Matrix4(),v=new THREE.Vector3();let t=0;
      for(let i=0;i<c.count;i++){c.getMatrixAt(i,m);t+=v.setFromMatrixPosition(m).y;}return t/c.count;}
    c.geometry.computeBoundingBox();return (c.geometry.boundingBox.min.y+c.geometry.boundingBox.max.y)/2;};
  statue.children.slice().forEach(c=>{
    if(c===hg||!(c.isMesh))return;
    if(cy(c)>3.0){statue.remove(c);c.position.y-=PY;hg.add(c);}
  });
})();
statue.position.y=0.0;
    /* Beschriftung „Schwarze Esther“ auf dem Sockel (vorn und hinten) */
    const cvs = document.createElement('canvas'); cvs.width = 1024; cvs.height = 150; const cg = cvs.getContext('2d'); if (white) { cg.translate(1024, 0); cg.scale(-1, 1) }       // gespiegelte Figur: Schrift vorab spiegeln, damit sie lesbar bleibt
    cg.fillStyle = '#16817a'; cg.fillRect(0, 0, 1024, 150); cg.strokeStyle = '#d6a21f'; cg.lineWidth = 6; cg.strokeRect(8, 8, 1008, 134);
    cg.font = 'bold 92px Georgia, "Times New Roman", serif'; cg.textAlign = 'center'; cg.textBaseline = 'middle'; cg.fillStyle = '#f2c94c'; cg.fillText(white ? 'WEISSE ESTHER' : 'SCHWARZE ESTHER', 512, 80);
    const tx = new THREE.CanvasTexture(cvs); tx.anisotropy = 8;
    const pm = new THREE.MeshStandardMaterial({ map: tx, roughness: .5, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .75 });
    for (const sz of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, .26), pm); m.position.set(0, -.43, sz * 1.012); m.rotation.y = sz > 0 ? 0 : Math.PI; statue.add(m) }
    return statue;
  }

  let built = false, figs = [];
  function tryBuild() {
    if (typeof scene === 'undefined' || typeof world === 'undefined' || !world || typeof TLEN === 'undefined' || !TLEN || typeof tf !== 'function' || typeof PLACES === 'undefined' || !PLACES.length) return;
    if (typeof archG === 'undefined' || !archG.length || typeof RS1 === 'undefined') return;
    const A = archG.reduce((p, q) => Math.abs(q.s - RS1) <= Math.abs(p.s - RS1) ? q : p);     // bei gleichem Abstand der zuletzt gebaute (archG kann Reste früherer Aufbauten enthalten)                     // Siegesbogen „FINIS · VICTORIA“ am Ziel
    built = true; for (const e of archG) if (Math.abs(e.s - RS1) < 1) e.q.visible = false;                                                                      // Quadriga weicht den Figuren
    const S = 3.6, GAP = 14, TURN = 20 * Math.PI / 180, HW = 1.25 * S, OFF = HW + GAP / 2;                                              // Sockelbreite 2,5·S; 14 m Abstand zwischen den Sockeln → Mittelpunkte ±OFF; TURN = Drehung beider Figuren zur Bogenmitte (0 = parallel, beide blicken genau senkrecht zum Bogen nach Norden)
    const baseY = A.g.position.y + A.top, cx0 = A.g.position.x, cz0 = A.g.position.z, th = A.g.rotation.y;
    const ar = { x: Math.cos(th), z: -Math.sin(th) };                                                        // ar = lokale +x-Achse des Bogens; o = −side·OFF
    const north = Math.atan2(SC.axis[0], -SC.axis[1]);                                                       // Szenen-Norden = (axis[0], 0, −axis[1])
    ENV = makeEnv();
    const gc = document.createElement('canvas'); gc.width = gc.height = 64; { const g = gc.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64) }
    const gtex = new THREE.CanvasTexture(gc);
    const add = (white, side) => {                                                                          // side +1 = rechts (von Norden gesehen, Blick nach Süden), −1 = links
      const o = -side * OFF, cx = cx0 + ar.x * o, cz = cz0 + ar.z * o, f = buildFuchsFigur(white);
      f.rotation.y = th + (white ? -1 : 1) * (Math.PI - TURN); f.scale.set(white ? -S : S, S, S); f.position.set(cx, baseY + .58 * S, cz); scene.add(f);   // Gier ψ (schwarz) ↔ −ψ (weiß): exakt spiegelsymmetrisch zur Bogenachse, beide leicht zur Mitte gedreht; weiß: x-Skalierung negativ
      f.userData.spots = [];
      const tgt = new THREE.Object3D(); tgt.position.set(cx, baseY + 10, cz); scene.add(tgt);
      for (const d of [9.5, 16]) {                                                                         // zwei Strahler je Figur, außen auf dem Dach
        const x = cx + ar.x * o / OFF * d, z = cz + ar.z * o / OFF * d;
        const sp = new THREE.SpotLight(0xfff0d8, 0, 90, .42, .55, 1); sp.position.set(x, baseY + .6, z); sp.target = tgt; scene.add(sp);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(.7, .85, .5, 12), new THREE.MeshStandardMaterial({ color: 0x222226, roughness: .5, metalness: .6 })); base.position.set(x, baseY + .2, z); scene.add(base);
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .08, 12), new THREE.MeshBasicMaterial({ color: 0x777066 })); lens.position.set(x, baseY + .48, z); scene.add(lens);
        f.userData.spots.push({ sp, lens });
      }
      const pl = { name: white ? 'Weiße Esther' : 'Schwarze Esther', x: cx, z: cz, y: baseY + 8, v: [20, 72, 110] }, dv = document.createElement('div'); dv.className = 'tag'; dv.textContent = pl.name;   // Wahrzeichen
      const lb = document.getElementById('labels'); if (lb) lb.appendChild(dv); pl.el = dv; PLACES.push(pl);
      const og = document.querySelector('#places optgroup[label="Wahrzeichen Wien"]'); if (og) { const op = document.createElement('option'); op.value = 'p' + (PLACES.length - 1); op.textContent = pl.name; og.appendChild(op) }
      figs.push(f); return f;
    };
    window.FUCHS = add(false, 1); window.FUCHS_W = add(true, -1);
    /* Zwei Lampen kreisen gegenläufig um beide Figuren (auf und ab); nachts mit Punktlicht */
    const lamps = window.FUCHS.userData.lamps = [];
    for (const [col, dir, ph, rad] of [[0xffd27a, 1, 0, 20], [0x9fd8ff, -1, Math.PI, 25]]) {
      const grp = new THREE.Group(), orb = new THREE.Mesh(new THREE.SphereGeometry(.7, 16, 12), new THREE.MeshBasicMaterial({ color: col }));
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: gtex, color: col, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: .8 })); halo.scale.setScalar(7);
      const pl = new THREE.PointLight(col, 0, 60, 1); grp.add(orb, halo, pl); scene.add(grp); lamps.push({ grp, pl, halo, dir, ph, rad, cx: cx0, cz: cz0, cy: baseY });
    }
  }
  function loop() {
    requestAnimationFrame(loop);
    if (!built) { tryBuild(); return }
    const n = typeof nightOn === 'function' && nightOn(), t = performance.now() / 1000;
    for (const f of figs) {
      for (const o of f.userData.spots) { o.sp.intensity = n ? 3.2 : 0; o.lens.material.color.setHex(n ? 0xfff4d8 : 0x777066) }
      f.visible = Math.hypot(camera.position.x - f.position.x, camera.position.z - f.position.z) < 1800;
    }
    for (const L of window.FUCHS.userData.lamps) {
      const a = L.ph + t * .45 * L.dir, h = 10 + 7 * Math.sin(t * .7 + L.ph * 1.3); L.grp.position.set(L.cx + Math.cos(a) * L.rad, L.cy + h, L.cz + Math.sin(a) * L.rad);
      L.pl.intensity = n ? 2.4 : 0; L.halo.material.opacity = n ? .85 : .3; L.grp.visible = figs[0].visible;
    }
  }
  requestAnimationFrame(loop);
})();
