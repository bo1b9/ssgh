/* 내 집 꾸미기 3D 그림. index.html의 `꾸미기` 물건 이름표(f1, lawn 등)마다 그림이 하나씩 있습니다.
   좌표: x 오른쪽, y 위, z 앞마당 쪽. 1칸 ≈ 1m. 집은 (-1.5, 0, -0.5)에 있습니다.
   손가락으로 밀면 집 땅(plot)만 돌아갑니다. 산·강·바다·해·새(around)는 땅 바깥에 고정된 배경이라 돌지 않습니다: 산은 뒤, 바다는 오른쪽, 강은 앞과 왼쪽.
   그림 그리는 도구는 lib/three.js (three.js, MIT)입니다. */
window.Home3D=(()=>{
const T=THREE, V=(x,y,z)=>new T.Vector3(x,y,z), still=matchMedia("(prefers-reduced-motion:reduce)").matches;
// ----- 도형 모으기: 물건 하나의 조각을 한 덩어리로 합쳐 가볍게 그립니다 -----
class Kit{ constructor(){this.l=[]}
 add(g,color,x=0,y=0,z=0,o={}){g=g.index?g.toNonIndexed():g; for(const k of Object.keys(g.attributes))if(k!=="position"&&k!=="normal")g.deleteAttribute(k);
  const s=o.s||1, m=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(o.rx||0,o.ry||0,o.rz||0)),Array.isArray(s)?V(...s):V(s,s,s)); g.applyMatrix4(m);
  const c=new T.Color(color), n=g.attributes.position.count, a=new Float32Array(n*3); for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b} g.setAttribute("color",new T.Float32BufferAttribute(a,3)); this.l.push(g); return this}
 box(w,h,d,c,x,y,z,o){return this.add(new T.BoxGeometry(w,h,d),c,x,y,z,o)}
 soft(w,h,d,r,c,x,y,z,o){return this.add(new T.RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2,h/2,d/2)),c,x,y,z,o)}
 ball(r,c,x,y,z,o){return this.add(new T.SphereGeometry(r,18,14),c,x,y,z,o)}
 rod(r1,r2,h,c,x,y,z,o,n=16){return this.add(new T.CylinderGeometry(r1,r2,h,n),c,x,y,z,o)}
 cone(r,h,c,x,y,z,o,n=16){return this.add(new T.ConeGeometry(r,h,n),c,x,y,z,o)}
 tube(pts,r,c,n=24){return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,8),c)}
 flat(shape,h,c,y,o){return this.add(new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,curveSegments:40,...o}),c,0,y,0,{rx:Math.PI/2})} // 위에서 본 모양(x,z). y는 윗면 높이
 tri(pts,c){const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(pts.flat(),3)); g.computeVertexNormals(); return this.add(g,c)}
 mesh(mat){const g=T.mergeGeometries(this.l); this.l=[]; const m=new T.Mesh(g,mat); m.castShadow=m.receiveShadow=true; return m}}
const mat=o=>new T.MeshStandardMaterial({vertexColors:true,roughness:.82,...o}), base=mat(), glassy=mat({roughness:.12,metalness:.15}), ghost=mat({transparent:true,opacity:.6,depthWrite:true});
const arc=(r1,r2,a,b)=>{const s=new T.Shape(); s.absarc(0,0,r2,a,b,false); s.absarc(0,0,r1,b,a,true); return s}, disc=r=>{const s=new T.Shape(); s.absarc(0,0,r,0,Math.PI*2); return s};
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
// ----- 집 -----
const HX=-1.5, HZ=-.5, W=8, D=6, H=2.6;
const ring=(f)=>{for(const [side,len,ry] of [[1,W,0],[-1,W,Math.PI],[2,D,Math.PI/2],[3,D,-Math.PI/2]])f(side,len,ry)};
const onWall=(side,ry,u,y,out=0,w=W,d=D)=>{const r=(side===1||side===-1?d:w)/2+out; return [HX+Math.sin(ry)*r+Math.cos(ry)*u,y,HZ+Math.cos(ry)*r-Math.sin(ry)*u]};
const villa=(n)=>{const k=new Kit, g=new Kit, cream="#fbf4e2", white="#ffffff", red="#b0443a";
 k.box(W+.3,.35,D+.3,"#b9ad98",HX,.17,HZ);
 for(let i=0;i<n;i++){const y=.35+H*i; k.box(W,H,D,cream,HX,y+H/2,HZ);
  for(let b=0;b<9;b++)k.box(W+.07,.05,D+.07,"#e6dcc2",HX,y+.25+b*.28,HZ); // 가로 나무판
  for(const sx of [-1,1])for(const sz of [-1,1])k.box(.22,H,.22,white,HX+sx*W/2,y+H/2,HZ+sz*D/2);
  if(i)k.box(W+.34,.16,D+.34,white,HX,y,HZ);
  ring((s,len,ry)=>{for(const u of s===1&&!i?[-2.5,2.5]:len===W?[-2.5,0,2.5]:[-1.4,1.4]){const at=(o,dy=0)=>onWall(s,ry,u,y+1.38+dy,o);
   k.box(1.34,1.6,.12,white,...at(.05),{ry}); g.box(1.06,1.32,.06,"#7fb7d3",...at(.1),{ry}); k.box(1.1,.07,.1,white,...at(.12),{ry}); k.box(.06,1.32,.1,white,...at(.12),{ry}); k.box(1.5,.12,.26,white,...at(.12,-.84),{ry})}})}
 const top=.35+H*n, e=.75, rh=2.2, x0=HX-W/2-e, x1=HX+W/2+e, z0=HZ-D/2-e, z1=HZ+D/2+e, ra=x0+3.4, rb=x1-3.4, A=[x0,top,z1], B=[x1,top,z1], C=[x1,top,z0], F=[x0,top,z0], R1=[ra,top+rh,HZ], R2=[rb,top+rh,HZ];
 k.tri([A,B,R2, A,R2,R1, C,F,R1, C,R1,R2, B,C,R2, F,A,R1],red); k.box(x1-x0,.18,z1-z0,white,HX,top-.02,HZ);
 const rib=(p,q)=>{const a=V(...p), b=V(...q), l=a.distanceTo(b), m=a.clone().add(b).multiplyScalar(.5), g2=new T.BoxGeometry(.07,.07,l), dir=b.clone().sub(a).normalize(), q2=new T.Quaternion().setFromUnitVectors(V(0,0,1),dir); g2.applyQuaternion(q2); k.add(g2,"#963630",m.x,m.y,m.z)};
 for(let i=1;i<20;i++){const x=x0+(x1-x0)*i/20, t=Math.min(1,(x-x0)/3.4,(x1-x)/3.4); for(const z of [z1,z0])rib([x,top,z],[x,top+rh*t,z+(HZ-z)*t])}
 for(let i=1;i<14;i++){const z=z0+(z1-z0)*i/14, t=1-Math.abs(z-HZ)/(z1-HZ); rib([x0,top,z],[x0+3.4*t,top+rh*t,z]); rib([x1,top,z],[x1-3.4*t,top+rh*t,z])}
 k.rod(.09,.09,rb-ra+.2,"#8a302b",HX,top+rh+.02,HZ,{rz:Math.PI/2}); k.box(.8,2,.8,"#a2604a",HX+2.1,top+1.5,HZ-1.2); k.box(1,.18,1,"#8b4f3c",HX+2.1,top+2.5,HZ-1.2); k.rod(.16,.2,.4,"#c97a55",HX+2.1,top+2.8,HZ-1.2);
 // 앞 지붕창
 const gz=z1+.02; k.tri([[HX-1.3,top,gz],[HX+1.3,top,gz],[HX,top+1.45,gz]],white); k.tri([[HX-.85,top+.12,gz+.03],[HX+.85,top+.12,gz+.03],[HX,top+1.08,gz+.03]],"#d9cba8"); k.tri([[HX-1.5,top-.06,gz+.12],[HX,top+1.62,gz+.12],[HX,top+1.62,HZ+.6], [HX-1.5,top-.06,gz+.12],[HX,top+1.62,HZ+.6],[HX-1.5,top-.06,gz-.2], [HX,top+1.62,gz+.12],[HX+1.5,top-.06,gz+.12],[HX+1.5,top-.06,gz-.2], [HX,top+1.62,gz+.12],[HX+1.5,top-.06,gz-.2],[HX,top+1.62,HZ+.6]],red);
 // 현관과 베란다
 const pz=HZ+D/2; k.box(W+.5,.3,1.9,"#c9a877",HX,.2,pz+.95); for(let i=0;i<7;i++)k.box(W+.52,.02,.03,"#a8875a",HX,.36,pz+.2+i*.27); k.box(1.9,.18,.6,"#b9ad98",HX,.09,pz+2.1);
 k.tri([[HX-W/2-.5,2.62,pz+2.15],[HX+W/2+.5,2.62,pz+2.15],[HX+W/2+.2,3.3,pz+.02],[HX-W/2-.5,2.62,pz+2.15],[HX+W/2+.2,3.3,pz+.02],[HX-W/2-.2,3.3,pz+.02]],red); k.box(W+1,.16,.14,white,HX,2.56,pz+2.1); k.box(W+.6,.05,2,"#efe7d2",HX,2.55,pz+1.05);
 for(const x of [-4,-1.35,1.35,4]){k.box(.17,2.2,.17,white,HX+x,1.45,pz+1.75); for(const s of [-1,1])if(Math.abs(x+s*.4)<4.1)k.box(.55,.09,.07,white,HX+x+s*.24,2.32,pz+1.75,{rz:s*.75})}
 for(const s of [-1,1]){k.box(2.5,.09,.1,white,HX+s*2.67,1.25,pz+1.75); for(let i=0;i<9;i++)k.box(.06,.85,.06,white,HX+s*(1.55+i*.28),.8,pz+1.75)}
 k.box(1.3,2.15,.14,white,HX,1.4,pz+.05); k.box(1.02,1.95,.1,"#2c6a54",HX,1.34,pz+.11); g.box(.6,.55,.05,"#9fd0e4",HX,1.85,pz+.16); k.ball(.06,"#f0c04c",HX+.38,1.25,pz+.2); k.box(1.1,.05,.6,"#8a5a3a",HX,.38,pz+.6);
 k.box(1.1,2,.1,"#2c6a54",HX+1.25,1.35,HZ-D/2-.06); // 뒷문
 return [k,g]};
const modern=(n)=>{const k=new Kit, g=new Kit, skin=["#3b4147","#b67b48","#ecebe6","#3b4147"], off=[[0,0],[.7,.3],[-.5,-.2],[.4,.3]], dark="#20252a";
 k.box(W+.8,.3,D+.8,"#a9a8a3",HX,.15,HZ);
 for(let i=0;i<n;i++){const y=.3+H*i, [ox,oz]=off[i], X=HX+ox, Z=HZ+oz, w=W-.3; k.box(w,H,D,skin[i],X,y+H/2,Z);
  if(i===1)for(let b=0;b<26;b++)for(const s of [-1,1])k.box(.04,H,.05,"#95602f",X-w/2+.15+b*.295,y+H/2,Z+s*(D/2+.01));
  const glass=(u,len,ry,rz)=>{const c=Math.cos(ry), s=Math.sin(ry), at=(a,out)=>[X+s*(rz+out)+c*a,y+1.35,Z+c*(rz+out)-s*a]; k.box(len+.16,1.96,.1,dark,...at(u,.03),{ry}); g.box(len,1.8,.06,"#8cc4dc",...at(u,.08),{ry}); for(let j=1;j<Math.round(len/1.2);j++)k.box(.06,1.8,.08,dark,...at(u-len/2+len*j/Math.round(len/1.2),.1),{ry})};
  if(i===0){glass(-2.4,2.5,0,D/2);glass(2.3,2.7,0,D/2); k.box(1.25,2.3,.16,"#b67b48",X,y+1.15,Z+D/2+.05); k.box(.07,1.1,.1,"#e9ecee",X+.42,y+1.15,Z+D/2+.18); k.box(2.2,.14,1.3,dark,X,y+2.45,Z+D/2+.6)}
  else glass(0,6.4,0,D/2);
  glass(0,6.2,Math.PI,D/2); glass(.6,3.4,Math.PI/2,w/2); glass(-.4,2.2,-Math.PI/2,w/2);
  if(i){k.box(w+.1,.14,1.5,"#d9dcdc",X,y+.02,Z+D/2+.7); g.box(w,.75,.05,"#bfe3ee",X,y+.5,Z+D/2+1.4); for(const s of [-1,1])g.box(.05,.75,1.4,"#bfe3ee",X+s*w/2,y+.5,Z+D/2+.7); k.box(w+.06,.06,.1,"#eef2f3",X,y+.9,Z+D/2+1.4)}
  k.box(w+.9,.22,D+.9,dark,X,y+H+.02,Z); if(i===n-1){k.box(w+.3,.1,D+.3,"#6d7478",X,y+H+.16,Z); for(let a=0;a<2;a++)for(let b=0;b<3;b++)g.box(1.4,.06,1,"#1f3f63",X-2.4+b*1.6,y+H+.5,Z-.7+a*1.25,{rx:.3}); k.rod(.2,.2,.9,"#c9cdcf",X+2.6,y+H+.5,Z-1.6)}}
 return [k,g]};
// ----- 나무, 동물, 차 -----
const tree=(k,x,z,s=1,leaf=["#3f8d45","#4fa152","#63b45f"])=>{k.rod(.2*s,.36*s,2.6*s,"#7b573a",x,1.3*s,z,{},9); k.rod(.09*s,.14*s,1.3*s,"#7b573a",x+.45*s,2.5*s,z,{rz:-.8},7); for(const [a,b,c,r,i] of [[0,4.2,0,1.5,1],[-1.15,3.5,.2,1.1,0],[1.15,3.6,-.1,1.15,0],[.1,3.5,1,1.05,1],[0,3.4,-1.05,1.05,0],[-.35,5.1,.2,1,2],[.6,4.8,.5,.85,2]])k.add(new T.IcosahedronGeometry(r*s,2),leaf[i],x+a*s,b*s,z+c*s)};
const car=(x,z,c,ry)=>{const k=new Kit, g=new Kit, m=(a,b,d)=>[x+Math.cos(ry)*a+Math.sin(ry)*d,b,z-Math.sin(ry)*a+Math.cos(ry)*d];
 k.soft(1.95,.75,4.2,.28,c,...m(0,.82,0),{ry}); k.soft(1.7,.85,2.35,.34,c,...m(0,1.45,-.25),{ry}); g.soft(1.74,.5,1.95,.16,"#22313c",...m(0,1.5,-.25),{ry}); g.soft(1.42,.52,2.44,.16,"#22313c",...m(0,1.48,-.25),{ry}); k.box(1.99,.14,4,"#2a2f34",...m(0,.5,0),{ry});
 for(const a of [-.9,.9])for(const d of [-1.35,1.35]){k.rod(.4,.4,.3,"#1c1f22",...m(a,.4,d),{rz:Math.PI/2,ry:0},20); k.rod(.22,.22,.32,"#c4cace",...m(a,.4,d),{rz:Math.PI/2},14)}
 for(const a of [-.66,.66]){g.soft(.42,.2,.1,.05,"#fff6cf",...m(a,.92,2.08),{ry}); g.soft(.36,.22,.1,.05,"#d4282e",...m(a,.95,-2.08),{ry}); k.soft(.2,.14,.26,.05,c,...m(a*1.62,1.28,.75),{ry})} k.box(.7,.18,.06,"#fff",...m(0,.7,2.12),{ry}); k.box(.7,.18,.06,"#fff",...m(0,.72,-2.12),{ry}); return [k,g]};
const dog=(k,x,z,ry)=>{const c=Math.cos(ry), s=Math.sin(ry), p=(a,y,b=0)=>[x+c*a+s*b,y,z-s*a+c*b], f="#d8984f";
 k.add(new T.SphereGeometry(.34,16,12),f,...p(0,.66),{ry,s:[1.5,1,.95]}); for(const a of [-.34,.34])for(const b of [-.16,.16])k.rod(.08,.09,.45,f,...p(a,.24,b),{},10); k.ball(.3,f,...p(.58,1.08)); k.add(new T.SphereGeometry(.17,12,10),"#f3dcb8",...p(.84,1),{ry,s:[1.15,.8,.9]}); k.ball(.07,"#26201c",...p(1.02,1.05)); for(const b of [-.13,.13])k.ball(.045,"#26201c",...p(.82,1.17,b)); for(const b of [-.27,.27])k.add(new T.SphereGeometry(.15,10,8),"#9a6130",...p(.5,1.08,b),{ry,s:[.8,1.5,.45]}); k.add(new T.TorusGeometry(.23,.045,8,18),"#d03c3c",...p(.42,.88),{ry:ry+Math.PI/2,rx:0}); k.add(new T.CylinderGeometry(.05,.07,.5,8),f,...p(-.62,.95),{ry,rz:.7})};
const cat=(k,x,z,ry)=>{const c=Math.cos(ry), s=Math.sin(ry), p=(a,y,b=0)=>[x+c*a+s*b,y,z-s*a+c*b], f="#7f868d";
 k.add(new T.SphereGeometry(.28,16,12),f,...p(0,.36),{ry,s:[.95,1.35,.9]}); k.ball(.24,f,...p(.1,.86)); k.ball(.16,"#f2f2ef",...p(.18,.42)); for(const b of [-.13,.13]){k.cone(.1,.2,f,...p(.08,1.1,b),{},4); k.ball(.045,"#2b6d3a",...p(.31,.9,b*.75)); k.ball(.08,"#f2f2ef",...p(.24,.07,b))} k.ball(.03,"#e58c8c",...p(.34,.83)); k.tube([p(-.2,.15),p(-.5,.12,.1),p(-.68,.3,.12),p(-.62,.62,.1)],.06,f,16)};
const hen=(k,x,z,ry,f)=>{const c=Math.cos(ry), s=Math.sin(ry), p=(a,y,b=0)=>[x+c*a+s*b,y,z-s*a+c*b];
 k.add(new T.SphereGeometry(.26,14,10),f,...p(0,.44),{ry,s:[1.25,1,.9]}); k.add(new T.ConeGeometry(.2,.42,10),f,...p(-.32,.66),{ry,rz:.7}); k.add(new T.SphereGeometry(.14,12,10),f,...p(.27,.76)); k.cone(.05,.14,"#eba12f",...p(.43,.76),{ry,rz:-Math.PI/2},8); k.ball(.07,"#d8393b",...p(.27,.92)); k.ball(.05,"#d8393b",...p(.38,.66)); for(const b of [-.1,.1]){k.rod(.022,.022,.24,"#eba12f",...p(.02,.13,b),{},6); k.ball(.025,"#222",...p(.36,.8,b*.9))}};
const sheep=(k,x,z,ry)=>{const c=Math.cos(ry), s=Math.sin(ry), p=(a,y,b=0)=>[x+c*a+s*b,y,z-s*a+c*b]; for(const [a,y,b,r] of [[0,.85,0,.52],[-.42,.82,.1,.4],[.4,.86,0,.42],[0,1.1,.16,.38],[-.25,1.05,-.2,.36],[.2,.8,.3,.34],[.1,.78,-.3,.34]])k.add(new T.IcosahedronGeometry(r,2),"#fbf8ee",...p(a,y,b)); k.add(new T.SphereGeometry(.22,12,10),"#34322f",...p(.86,1.06),{ry,s:[1.25,1,.85]}); for(const b of [-.22,.22])k.add(new T.SphereGeometry(.1,8,8),"#34322f",...p(.72,1.16,b),{ry,s:[.6,.5,1.3]}); k.ball(.2,"#fbf8ee",...p(.7,1.28)); for(const a of [-.32,.32])for(const b of [-.2,.2])k.rod(.06,.06,.42,"#34322f",...p(a,.21,b),{},8)};
const flowers=(k,x0,x1,z)=>{k.soft(x1-x0,.24,.7,.1,"#6f4c33",(x0+x1)/2,.1,z); const c=["#e8484f","#f6c33f","#fff7fb","#c56bd0","#ff8fa8","#ff9a3d"]; for(let i=0,n=Math.round((x1-x0)/.3);i<n;i++)for(const r of [-.18,.17]){const x=x0+.18+i*.3+rnd()*.1, h=.42+rnd()*.25; k.rod(.02,.02,h,"#3f8d45",x,.2+h/2,z+r,{},5); k.add(new T.IcosahedronGeometry(.13,1),c[Math.floor(rnd()*6)],x,.22+h,z+r); k.ball(.05,"#f6d56a",x,.3+h,z+r+.06); k.ball(.1,"#4fa152",x+.08,.26,z+r)}};
const pickets=(k,a,b)=>{const A=V(a[0],0,a[1]), B=V(b[0],0,b[1]), l=A.distanceTo(B), n=Math.round(l/.42), ry=-Math.atan2(B.z-A.z,B.x-A.x), m=A.clone().add(B).multiplyScalar(.5); for(const y of [.35,.8])k.box(l,.08,.05,"#fff",m.x,y,m.z,{ry}); for(let i=0;i<=n;i++){const p=A.clone().lerp(B,i/n); k.box(.2,1,.07,"#fff",p.x,.55,p.z,{ry}); k.cone(.14,.18,"#fff",p.x,1.13,p.z,{ry:ry+Math.PI/4,s:[1,1,.5]},4)}};
const R=17; // 땅의 반지름
const around=["sea","hill","stream","sun","bird"], SEA=[-1.2,.74], HILL=[3.5,5.08], RIVER=[.7,3.56];
const bed=Array.from({length:15},(_,i)=>{const a=RIVER[1]+(RIVER[0]-RIVER[1])*i/14, r=R+2.5+Math.sin(i*1.35)*.55; return [Math.cos(a)*r,Math.sin(a)*r]});
// ----- 물건: 이름표 → [조각, 유리 조각] -----
const make={
 lawn:()=>{const k=new Kit; k.flat(disc(R-.02),.16,"#86c65c",.06); for(let i=0;i<170;i++){const a=rnd()*6.28, r=Math.sqrt(rnd())*(R-.6), x=Math.cos(a)*r, z=Math.sin(a)*r; if(x>-6&&x<11.8&&z>-4.2&&z<5)continue; k.cone(.05,.26,rnd()>.5?"#6fb04a":"#9ad46d",x,.17,z,{rz:rnd()*.5-.25},4)} return [k]},
 tree:()=>{const k=new Kit; tree(k,-7.1,5.2,1); return [k]},
 path:()=>{const k=new Kit; k.soft(2.1,.1,6.7,.05,"#e0d3b6",HX,.08,8.1); for(let i=0;i<11;i++)k.rod(.42+rnd()*.14,.5+rnd()*.12,.12,["#a8a49b","#b8b4aa","#98958d"][i%3],HX+(i%2?.45:-.45)+rnd()*.12,.14,5.1+i*.6,{ry:rnd()*3,s:[1,1,.8]},9); return [k]},
 flower:()=>{const k=new Kit; flowers(k,-5.5,-2.9,5); flowers(k,-.1,2.5,5); return [k]},
 fence:()=>{const k=new Kit; pickets(k,[-8.6,11.2],[HX-1.25,11.2]); pickets(k,[HX+1.25,11.2],[3.9,11.2]); pickets(k,[-8.6,11.2],[-8.6,-10]); pickets(k,[-8.6,-10],[4,-10]); pickets(k,[4,-10],[4,-4]); return [k]},
 post:()=>{const k=new Kit; k.box(.16,1.15,.16,"#7b573a",.25,.58,12.1); k.soft(.55,.36,.85,.06,"#cf3d3d",.25,1.25,12.1); k.rod(.275,.275,.85,"#cf3d3d",.25,1.42,12.1,{rx:Math.PI/2},20); k.box(.36,.05,.03,"#fff",.25,1.36,12.54); k.box(.05,.42,.05,"#f0c04c",.56,1.6,12); k.box(.05,.16,.28,"#f0c04c",.56,1.74,12.12); return [k]},
 dog:()=>{const k=new Kit; dog(k,-4.6,8.3,-.6); return [k]}, cat:()=>{const k=new Kit; cat(k,1.9,7.6,-1.9); return [k]},
 hen:()=>{const k=new Kit; hen(k,-7.3,1.6,.4,"#fffaf0"); hen(k,-6.7,.4,-.7,"#b2602f"); hen(k,-7.5,-.7,1.2,"#f0d9a8"); return [k]},
 sheep:()=>{const k=new Kit; sheep(k,-3.4,-12.6,.3); sheep(k,-.6,-13.5,-2.6); sheep(k,1.8,-12.4,.9); return [k]},
 slide:()=>{const k=new Kit, x=-2.6, z=-6.3; for(const a of [-.42,.42])for(const b of [-.4,.4])k.rod(.06,.06,2.2,"#f2bd3e",x+a,1.1,z+b,{},10); k.box(1,.12,1,"#3573b9",x,1.95,z); k.box(1.05,.5,.08,"#3573b9",x,2.3,z+.48); k.box(1.05,.5,.08,"#3573b9",x,2.3,z-.48); for(let i=0;i<5;i++)k.rod(.045,.045,.9,"#f2bd3e",x+.62,.3+i*.36,z,{rx:Math.PI/2},8); for(const b of [-.42,.42])k.rod(.045,.045,2,"#f2bd3e",x+.62,1,z+b,{},8);
  const q=new T.CatmullRomCurve3([V(x-.45,2,z),V(x-1.2,1.55,z),V(x-2.1,.7,z),V(x-2.8,.28,z),V(x-3.4,.25,z)]); let a=q.getPoint(0); for(let i=1;i<=22;i++){const b=q.getPoint(i/22), m=a.clone().add(b).multiplyScalar(.5), l=a.distanceTo(b)*1.15, rz=Math.atan2(b.y-a.y,b.x-a.x); k.box(l,.08,.86,"#ea4a50",m.x,m.y,m.z,{rz}); for(const s of [-.43,.43])k.box(l,.26,.07,"#ff7479",m.x,m.y+.1,m.z+s,{rz}); a=b} return [k]},
 swing:()=>{const k=new Kit, x=2.3, z=-7.6; tree(k,x,z,1.05,["#4a9a3f","#5cab49","#74bd58"]); k.rod(.1,.13,2.6,"#7b573a",x-1.3,3,z+.3,{rz:Math.PI/2},8); for(const a of [-.35,.35])k.rod(.022,.022,2.3,"#e3d6b4",x-1.95+a,1.85,z+.3,{},6); k.soft(.95,.09,.36,.04,"#b5622e",x-1.95,.72,z+.3); return [k]},
 tramp:()=>{const k=new Kit, x=-5.9, z=-8.1; k.rod(1.35,1.35,.06,"#22272d",x,.82,z,{},36); k.add(new T.TorusGeometry(1.45,.14,10,40),"#2f78c4",x,.84,z,{rx:Math.PI/2,s:[1,1,.6]}); for(let i=0;i<6;i++){const a=i*Math.PI/3, c=Math.cos(a)*1.5, s=Math.sin(a)*1.5; k.rod(.045,.045,2.3,"#aab4bb",x+c,1.15,z+s,{},8); k.ball(.08,"#f2bd3e",x+c,2.32,z+s)} k.add(new T.TorusGeometry(1.5,.03,6,40),"#aab4bb",x,2.25,z,{rx:Math.PI/2}); for(let i=0;i<30;i++){const a=i*Math.PI/15; k.rod(.008,.008,1.4,"#d5dce0",x+Math.cos(a)*1.5,1.55,z+Math.sin(a)*1.5,{},4)} return [k]},
 bbq:()=>{const k=new Kit, x=-.2, z=-5; k.soft(1.3,.75,.62,.06,"#3a4046",x,.62,z); k.rod(.34,.34,1.28,"#c93c38",x,1.02,z,{rz:Math.PI/2},24); k.box(.8,.05,.06,"#e8ecee",x,1.18,z-.36); for(const s of [-1,1]){k.box(.5,.06,.55,"#b97a45",x+s*.92,.96,z); for(const d of [-.22,.22])k.rod(.1,.1,.08,"#1d2023",x+s*.5,.1,z+d,{rx:Math.PI/2},12)} for(const a of [-.3,0,.3])k.ball(.05,"#e8ecee",x+a,.78,z-.33); k.soft(.34,.07,.22,.03,"#a5452e",x+.9,1.03,z); return [k]},
 oven:()=>{const k=new Kit, x=2.6, z=-5; k.soft(1.9,.95,1.6,.06,"#cdbd9f",x,.48,z); k.box(1,.55,.1,"#5d5043",x,.42,z-.78); k.box(2.05,.12,1.75,"#8d8577",x,1,z); k.add(new T.SphereGeometry(.88,26,14,0,Math.PI*2,0,Math.PI/2),"#efe4cc",x,1.05,z); k.add(new T.CylinderGeometry(.4,.4,.35,20,1,false,Math.PI/2,Math.PI),"#a2604a",x,1.06,z-.78,{rx:Math.PI/2,ry:0}); k.rod(.3,.3,.1,"#2b1c15",x,1.2,z-.93,{rx:Math.PI/2},20); k.ball(.13,"#ff8a2a",x-.06,1.16,z-.97); k.ball(.09,"#ffd34d",x+.08,1.14,z-.98); k.rod(.14,.17,.9,"#a2604a",x,2.15,z+.25); k.rod(.22,.22,.08,"#7b4534",x,2.6,z+.25); for(let i=0;i<4;i++)k.rod(.07,.07,.7,"#9a6b42",x-.3+i*.2,.28,z-.8,{rx:Math.PI/2},8); return [k]},
 drive:()=>{const k=new Kit; k.soft(3.3,.12,14.6,.05,"#a3a9ae",6.2,.07,5.4); for(const x of [4.62,7.78])k.box(.12,.05,14.4,"#e9ecee",x,.13,5.4); k.soft(3.3,.14,.5,.05,"#8e959a",6.2,.1,12.6); return [k]},
 // 차고 겸 창고: 주차장 바로 뒤. 왼쪽은 차고 문, 오른쪽은 창고 문입니다.
 garage:()=>{const k=new Kit, g=new Kit, x=6.45, z=-4.7, w=4.1, d=5, h=2.5, f=z+d/2, rh=1.25, cream="#fbf4e2", white="#fff";
  k.box(w+.25,.2,d+.25,"#b9ad98",x,.1,z); k.box(w,h,d,cream,x,.2+h/2,z); for(let i=0;i<8;i++)k.box(w+.05,.05,d+.05,"#e6dcc2",x,.45+i*.3,z); for(const a of [-1,1])for(const b of [-1,1])k.box(.18,h,.18,white,x+a*w/2,.2+h/2,z+b*d/2);
  const y=.2+h, L=x-w/2, Q=x+w/2, b0=z-d/2; k.tri([[L,y,f],[Q,y,f],[x,y+rh,f], [Q,y,b0],[L,y,b0],[x,y+rh,b0]],cream);
  const a=Math.atan2(rh,w/2), sl=Math.hypot(rh,w/2)+.38; for(const s of [-1,1]){const cx=x+s*Math.cos(a)*(sl/2), cy=y+rh+.07-Math.sin(a)*(sl/2); k.box(sl,.13,d+.7,"#b0443a",cx,cy,z,{rz:-s*a}); for(let i=0;i<9;i++)k.box(sl,.05,.06,"#963630",cx+s*Math.sin(a)*.08,cy+Math.cos(a)*.08,z-d/2-.2+i*(d+.4)/8,{rz:-s*a}); for(const e of [f+.34,b0-.34])k.box(sl,.2,.07,white,cx,cy-.05,e,{rz:-s*a})} k.box(.22,.14,d+.74,"#8c302a",x,y+rh+.15,z);
  const gx=x-.55; k.box(2.6,2.25,.1,white,gx,1.3,f+.03); for(let i=0;i<4;i++)k.soft(2.34,.46,.1,.04,"#dfe5e8",gx,.48+i*.51,f+.08); for(let i=0;i<4;i++)g.box(.44,.24,.05,"#7fb7d3",gx-.84+i*.56,2.01,f+.14); k.box(.34,.06,.07,"#6b7680",gx,.66,f+.16);
  const sx=x+1.42; k.box(.98,2.1,.1,white,sx,1.22,f+.03); k.box(.78,1.9,.1,"#4f7d5a",sx,1.16,f+.07); for(const yy of [.72,1.56])k.soft(.52,.6,.06,.03,"#5f9069",sx,yy,f+.12); k.ball(.055,"#f2c14e",sx-.28,1.14,f+.17);
  k.rod(.05,.05,.2,"#4a5258",x+.95,2.58,f+.12,{rx:Math.PI/2},8); k.ball(.11,"#ffe9a8",x+.95,2.55,f+.25); g.add(new T.CylinderGeometry(.3,.3,.06,20),"#7fb7d3",x,y+.5,f+.03,{rx:Math.PI/2}); k.add(new T.TorusGeometry(.32,.06,8,24),white,x,y+.5,f+.04);
  // 오른쪽 벽: 창문, 사다리, 상자와 통
  k.box(.1,1,1.4,white,Q+.03,1.65,z+1); g.box(.06,.8,1.2,"#7fb7d3",Q+.07,1.65,z+1); k.box(.08,.8,.06,white,Q+.09,1.65,z+1); for(const e of [-.24,.24])k.rod(.035,.035,2.5,"#c98b4a",Q+.3,1.3,z-.75+e,{rz:.16},6); for(let i=0;i<6;i++)k.rod(.028,.028,.48,"#c98b4a",Q+.45-i*.06,.4+i*.37,z-.75,{rx:Math.PI/2},6);
  k.soft(.62,.55,.62,.04,"#b98049",Q+.5,.3,z-1.75); k.soft(.48,.42,.48,.04,"#d09a5e",Q+.46,.79,z-1.72); k.rod(.27,.24,.72,"#3f6fa5",Q+.5,.4,z+.2,{},14); return [k,g]},
 car:()=>car(6.2,2.6,"#2a6fbd",0),
 guest:()=>{const k=new Kit; k.soft(3.3,.12,8.2,.05,"#b9bfc3",9.65,.07,5.4); for(const x of [8.1,11.2])k.box(.12,.05,7.8,"#fff",x,.14,5.4); k.box(3.2,.05,.12,"#fff",9.65,.14,1.5); k.rod(.06,.06,2.6,"#8b949a",11,1.3,.9); k.soft(1.05,1.05,.1,.1,"#1e6fd2",11,2.5,.95); k.box(.14,.68,.04,"#fff",10.82,2.48,1.02); k.add(new T.TorusGeometry(.17,.065,8,20),"#fff",11,2.64,1.02); const [a,g]=car(9.65,5,"#dfe3e5",0); k.l.push(...a.l); return [k,g]},
 stream:()=>{const k=new Kit, g=new Kit, N=110, q=new T.CatmullRomCurve3(bed.map(([x,z])=>V(x,0,z))), strip=(w,y,c,to)=>{const p=q.getPoints(N), o=[]; for(let i=0;i<N;i++){const e=(j)=>{const a=p[Math.max(0,j-1)], b=p[Math.min(N,j+1)], n=V(b.z-a.z,0,a.x-b.x).normalize().multiplyScalar(w+Math.sin(j*.9)*.12); return [[p[j].x+n.x,y,p[j].z+n.z],[p[j].x-n.x,y,p[j].z-n.z]]}, [a,b]=e(i), [c2,d]=e(i+1); o.push(a,c2,b,b,c2,d)} const t=new T.BufferGeometry(); t.setAttribute("position",new T.Float32BufferAttribute(o.flat(),3)); t.computeVertexNormals(); if(t.attributes.normal.getY(0)<0){for(let i=0;i<o.length;i+=3)[o[i+1],o[i+2]]=[o[i+2],o[i+1]]; t.setAttribute("position",new T.Float32BufferAttribute(o.flat(),3)); t.computeVertexNormals()} to.add(t,c)};
  k.flat(arc(R+.3,R+5,RIVER[0]+.04,RIVER[1]-.06),.9,"#7fbd59",.05); strip(1.6,.085,"#d9c79d",k); strip(1.22,.11,"#4db2dc",g); strip(.3,.118,"#9fdcf0",g); for(let i=0;i<46;i++){const p=q.getPoint(rnd()), s=rnd()>.5?1:-1; k.add(new T.IcosahedronGeometry(.16+rnd()*.2,1),["#9c9e9a","#b4b5b0","#86898a"][i%3],p.x*(1+s*(1.35+rnd()*.3)/19.5),.12,p.z*(1+s*(1.35+rnd()*.3)/19.5),{s:[1.2,.75,1]})}
  for(let i=0;i<16;i++){const a=RIVER[0]+.15+i*.172, r=R+4.55, x=Math.cos(a)*r, z=Math.sin(a)*r; k.add(new T.IcosahedronGeometry(.3+rnd()*.22,1),["#3f8d45","#5cab49","#74bd58"][i%3],x,.3,z,{s:[1.2,.85,1]})}
  {const a=2.25, c=Math.cos(a), n=Math.sin(a), at=(u,y,v)=>[c*u-n*v,y,n*u+c*v], m=R+2.55; k.box(4.3,.14,1.3,"#a8743f",...at(m,.45,0),{ry:-a}); for(const v of [-.6,.6]){k.box(4.3,.09,.09,"#8a5a2e",...at(m,1.05,v),{ry:-a}); for(const u of [-1.9,0,1.9])k.box(.11,.7,.11,"#8a5a2e",...at(m+u,.75,v),{ry:-a})}} return [k,g]},
 sea:()=>{const k=new Kit, g=new Kit, [a,b]=SEA; k.flat(arc(R+.3,R+2.9,a,b),.9,"#efdcae",.14); g.flat(arc(R+2.5,R+12,a,b),1.1,"#2f9ccb",.2); g.flat(arc(R+2.3,R+2.8,a,b),.1,"#dff5fb",.24); for(let i=0;i<34;i++){const t=a+.12+rnd()*(b-a-.24), r=R+3.8+rnd()*7.4; g.soft(.9+rnd(),.05,.1,.02,"#a9def0",Math.cos(t)*r,.22,Math.sin(t)*r,{ry:-t+Math.PI/2})}
  const x=Math.cos(-.5)*24.5, z=Math.sin(-.5)*24.5, from=k.l.length; k.soft(.95,.5,2.9,.22,"#fff",x,.45,z); k.box(.99,.1,2.6,"#2a6fbd",x,.52,z); k.rod(.05,.05,4,"#8a5a2e",x,2.5,z+.1,{},8); k.tri([[x+.04,.95,z+.25],[x+.04,4.4,z+.15],[x+.04,.95,z+1.75], [x-.02,.95,z+1.75],[x-.02,4.4,z+.15],[x-.02,.95,z+.25]],"#fff8ea"); k.tri([[x+.04,1,z-.05],[x+.04,1,z-1.3],[x+.04,3.6,z+.02], [x-.02,3.6,z+.02],[x-.02,1,z-1.3],[x-.02,1,z-.05]],"#e8484f");
  for(const b of k.l.slice(from)){b.translate(-x,0,-z); b.rotateY(1.15); b.translate(x,0,z)}
  // 바닷가 나무(양배추나무)와 파라솔
  for(const [px,pz] of [[10.2,-15.6],[8.2,-16.7]]){k.rod(.1,.16,2.4,"#8b6a48",px,1.2,pz,{},8); for(let i=0;i<16;i++){const t=i*.39, u=.25+(i%3)*.35; k.add(new T.ConeGeometry(.09,1.5,5),i%2?"#5f9a4a":"#7cb25b",px+Math.cos(t)*.55,2.5+u*.5,pz+Math.sin(t)*.55,{ry:-t,rz:-1.25+u*.5})}}
  k.rod(.04,.04,2.1,"#fff",17.9,1.1,4.2,{},8); k.cone(1.05,.5,"#f2bd3e",17.9,2.2,4.2,{},10); k.soft(.6,.1,1.5,.04,"#5bb7c9",17.5,.28,5.6); return [k,g]}
};
// 뒷산: 봉우리를 하나씩 그립니다. [방향, 거리, 너비, 높이]
const peaks=[[3.68,24.5,4.4,7.6],[3.98,25.5,5.3,11],[4.3,24.5,4.8,8.8],[4.6,26,5.9,12.6],[4.93,24.6,4.6,8.4]];
const peak=([a,r,w,h],i)=>{const k=new Kit, n=22, rows=9, px=Math.cos(a)*r, pz=Math.sin(a)*r, at=(j,t)=>{const th=(t%n)/n*Math.PI*2, v=j/rows, R0=w*Math.pow(1-v,1.15)*(1+.13*Math.sin(th*3+i*2)+.09*Math.sin(th*7+i+v*5)); return [px+Math.cos(th)*R0,v*h*(1+.03*Math.sin(th*5+j)),pz+Math.sin(th)*R0]};
 for(let j=0;j<rows;j++)for(let t=0;t<n;t++){const c=j<2?"#77a85f":j<4?"#8b9f79":j<6+(t%3===0?1:0)?"#8a98a3":"#fdfefe"; k.tri([at(j,t),at(j+1,t),at(j,t+1), at(j,t+1),at(j+1,t),at(j+1,t+1)],c)} return k};
make.hill=()=>{const k=new Kit; k.flat(arc(R+.3,R+12,...HILL),1.2,"#79b057",.08); peaks.forEach((p,i)=>k.l.push(...peak(p,i).l)); for(let i=0;i<38;i++){const a=HILL[0]+.05+rnd()*1.48, r=R+1+rnd()*2.6, s=.7+rnd()*.7; k.rod(.07*s,.1*s,.5*s,"#6d4c33",Math.cos(a)*r,.25*s,Math.sin(a)*r,{},6); for(let j=0;j<3;j++)k.cone((.62-j*.15)*s,.85*s,["#2f6e44","#37804d","#449159"][j],Math.cos(a)*r,(.75+j*.45)*s,Math.sin(a)*r,{},8)} return [k]};
make.sun=()=>[new Kit]; make.bird=()=>[new Kit];
// ----- 화면 -----
// 산 물건은 LAND(1000분의 1초) 동안 떨어져 내려앉고, 그 순간 땅이 울리며 먼지와 금빛 별이 퍼집니다. 떨어질 자리는 빛기둥이 먼저 비춥니다. index.html의 효과음 LAND와 같아야 합니다.
const LAND=430, SETTLE=620, BURST=1900; let burst=null, shake=0;
const STAR=(()=>{const h=new T.Shape; for(let i=0;i<8;i++){const a=i*Math.PI/4, r=i%2?.2:1; h[i?"lineTo":"moveTo"](Math.sin(a)*r,Math.cos(a)*r)} return h})();
const glow=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide,toneMapped:false});
const spark=(o,now)=>{endSpark(); const y=o.position.y, k=o.scale.y; o.position.y=0; o.scale.y=1; const ry=plot.rotation.y; plot.rotation.y=0; plot.updateMatrixWorld(true); o.updateMatrixWorld(true); const b=new T.Box3().setFromObject(o); o.position.y=y; o.scale.y=k; plot.rotation.y=ry; if(b.isEmpty())return;
 const c=b.getCenter(V(0,0,0)), z=b.getSize(V(0,0,0)), r=Math.min(8,Math.max(1.3,Math.hypot(z.x,z.z)/2)), lim=Math.min(1,14/(Math.hypot(c.x,c.z)||1)); c.x*=lim; c.z*=lim; if(o.userData.at)[c.x,c.z]=o.userData.at; const sky=b.min.y>4, n=30, m=44, s=.16+r*.045, g=new T.Group, top=Math.min(9,Math.max(1.6,z.y));
 const beam=new T.Mesh(new T.CylinderGeometry(r*.95,r*1.1,44,40,1,true),glow("#ffe38a",0)), ringM=new T.Mesh(new T.TorusGeometry(1,.06,8,60),glow("#ffd23c",0)), dust=new T.InstancedMesh(new T.SphereGeometry(1,8,6),glow("#fff6e2",0),n), gold=new T.InstancedMesh(new T.ShapeGeometry(STAR),glow("#ffcf2e",1),m), white=new T.InstancedMesh(new T.ShapeGeometry(STAR),glow("#ffffff",1),m);
 beam.position.set(c.x,22.1,c.z); ringM.position.set(c.x,.25,c.z); ringM.rotation.x=Math.PI/2; for(const q of [dust,gold,white]){q.frustumCulled=false;q.visible=false} gold.renderOrder=white.renderOrder=5; if(sky)beam.visible=ringM.visible=dust.visible=false; g.add(beam,ringM,dust,gold,white); o.parent.add(g);
 burst={g,beam,ringM,dust,gold,white,c,r,s,sky,top,low:sky?c.y:.2,t:now,hit:0,p:Array.from({length:m},(_,i)=>({a:i*2.4+Math.random()*.4,d:.8+Math.random()*.5,u:4.5+Math.random()*5+r*.5,q:Math.random(),h:Math.random(),z:Math.random()*.9}))}};
const endSpark=()=>{if(!burst)return; burst.g.removeFromParent(); for(const m of burst.g.children){m.geometry.dispose();m.material.dispose();m.dispose?.()} burst=null};
const fly=now=>{if(!burst)return false; const B=burst, {c,r,s}=B, turnBack=new T.Matrix4().makeRotationY(B.g.parent===plot?-plot.rotation.y:0), M=new T.Matrix4, L=new T.Matrix4, a=now-B.t; if(a<LAND){B.beam.material.opacity=.34*Math.min(1,a/160); B.ringM.scale.setScalar(r*(1.9-.9*a/LAND)); B.ringM.material.opacity=.9*a/LAND; return true}
 if(!B.hit){B.hit=1; shake=Math.min(1,.3+r*.1); B.dust.visible=!B.sky; B.gold.visible=B.white.visible=true} const u=(a-LAND)/BURST; if(u>=1){endSpark();return false}
 const e=1-Math.pow(1-u,3), q=u*BURST/1000, v=Math.max(0,1-u*2.2); B.beam.material.opacity=.34*v; B.beam.scale.set(1+e*.25,1,1+e*.25); B.ringM.scale.setScalar(r*(1+e*1.5)); B.ringM.material.opacity=.9*v;
 B.p.forEach((x,i)=>{if(i<B.dust.count){const R=r*(.75+e*.75*x.d), k=s*(1+e*1.6)*v; M.makeScale(k,k*.75,k).setPosition(c.x+Math.cos(x.a)*R,.2+e*.5,c.z+Math.sin(x.a)*R); B.dust.setMatrixAt(i,M)}
  const face=(w,X,Y,Z,rot,mesh)=>{M.extractRotation(cam.matrixWorld).premultiply(turnBack).multiply(L.makeRotationZ(rot)).scale(V(w,w,w)).setPosition(X,Y,Z); mesh.setMatrixAt(i,M)};
  const G=r*(.2+x.q*.4)+e*(1.2+x.d*2.2), y=B.low+x.u*q-4.6*q*q+.4; face(y<0?0:s*1.7*(1-u*u)*(.7+.3*Math.sin(q*20+i)),c.x+Math.cos(x.a*3)*G,y,c.z+Math.sin(x.a*3)*G,q*4+i,B.gold); // 튀어 오르는 금빛 별
  const w=(q-x.z)/.62, tw=w>0&&w<1?Math.sin(w*Math.PI):0; face(tw*(.55+r*.09),c.x+Math.cos(x.a)*r*(.35+.65*x.q),B.low+x.h*B.top,c.z+Math.sin(x.a)*r*(.35+.65*x.q),x.q*.6,B.white)}); // 물건에서 반짝이는 하얀 별
 B.dust.material.opacity=.85*v; for(const m of [B.dust,B.gold,B.white])m.instanceMatrix.needsUpdate=true; return true};
let gl, scene, cam, sunLight, sky, canvas, sunBall, flock, clouds, land, plot, raf=0, last=0, live=false, state={ids:[],ghost:""}, parts={}, homeKey="", home, mute=false;
const C={az:.55,el:.42,zoom:1,taz:.55,tel:.42,tz:1}, LIM={el:[.08,1.25],z:[.55,1.9]}, clamp=(v,[a,b])=>Math.min(b,Math.max(a,v));
let onSide=()=>{}, side="front";
const groupOf=([k,g])=>{const o=new T.Group; for(const [x,m] of [[k,base],[g,glassy]])if(x?.l.length){const s=x.mesh(m); o.add(s)} return o};
const paint=(o,on)=>o.traverse(m=>{if(m.isMesh){if(m.material.isMeshBasicMaterial)return; m.userData.own||=m.material; m.userData.sh??=m.castShadow; m.material=on?ghost:m.userData.own; m.castShadow=!on&&m.userData.sh}});
const mid={sea:[19,-6],hill:[-7,-19],stream:[-10,16.5]}; // 배경을 샀을 때 반짝이는 자리
const build=id=>{if(parts[id])return parts[id]; seed=id.charCodeAt(0)*97+id.length*13+7; const o=groupOf(make[id]());
 if(id==="sun"){o.add(sunBall);o.add(clouds)} if(id==="bird")o.add(flock); o.visible=false; (around.includes(id)?scene:plot).add(o); o.userData.at=mid[id]; return parts[id]=o};
const gull=()=>{const b=new T.Group, k=new Kit; k.add(new T.SphereGeometry(.16,10,8),"#fff",0,0,0,{s:[.8,.8,2.3]}); k.cone(.05,.18,"#f2a93b",0,0,.44,{rx:Math.PI/2},6); k.tri([[-.14,0,-.3],[.14,0,-.3],[0,0,-.62],[0,0,-.62],[.14,0,-.3],[-.14,0,-.3]],"#dfe5e9"); b.add(k.mesh(base)); b.userData.w=[-1,1].map(s=>{const w=new T.Group, q=new Kit; q.add(new T.SphereGeometry(.5,10,6),"#f4f7f9",s*.5,0,0,{s:[1.05,.07,.38]}); q.add(new T.SphereGeometry(.16,8,6),"#3d4750",s*.98,0,-.02,{s:[1,.12,.6]}); w.add(q.mesh(base)); w.userData.s=s; b.add(w); return w}); return b};
const init=()=>{canvas=document.createElement("canvas"); canvas.tabIndex=0; gl=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:"low-power",preserveDrawingBuffer:false});
 gl.shadowMap.enabled=true; gl.shadowMap.type=T.PCFShadowMap; gl.toneMapping=T.NeutralToneMapping; gl.toneMappingExposure=1.08; gl.setClearColor(0,0);
 scene=new T.Scene; plot=new T.Group; scene.add(plot); cam=new T.PerspectiveCamera(30,1.2,1,200); sky=new T.HemisphereLight("#eaf5ff","#b59c74",1.5); scene.add(sky);
 sunLight=new T.DirectionalLight("#fff1d6",2.4); sunLight.position.set(17,27,19); sunLight.castShadow=true; sunLight.shadow.mapSize.set(2048,2048); Object.assign(sunLight.shadow.camera,{left:-25,right:25,top:25,bottom:-25,near:3,far:85}); sunLight.shadow.bias=-.0006; sunLight.shadow.normalBias=.05; scene.add(sunLight);
 const k=new Kit; k.flat(disc(R),.5,"#d3bb8d",.03).flat(disc(R-.05),.7,"#a47d55",-.45).flat(disc(R-.35),.9,"#87623f",-1.15); for(let i=0;i<60;i++){const a=rnd()*6.28, r=Math.sqrt(rnd())*16; k.add(new T.IcosahedronGeometry(.08+rnd()*.1,0),"#b79d70",Math.cos(a)*r,-.03,Math.sin(a)*r)} land=k.mesh(base); plot.add(land);
 sunBall=new T.Group; const ball=(r,c,o)=>{const m=new T.Mesh(new T.SphereGeometry(r,28,20),new T.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,depthWrite:o===1,toneMapped:false})); sunBall.add(m)}; ball(2.3,"#ffd54a",1); ball(3.2,"#ffe694",.28); ball(4.2,"#fff0ba",.16);
 clouds=new T.Group; for(const [x,y,z,s] of [[-10,13.5,-9,1],[9,15,-10,.8],[11,14,9,.7]]){const q=new Kit; for(const [a,b,c,r] of [[0,0,0,1.3],[1.4,-.15,.1,1],[-1.4,-.2,0,.95],[.5,.55,-.2,.95],[2.3,-.35,0,.6]])q.ball(r,"#ffffff",a,b,c,{s:[1,.75,.85]}); const m=q.mesh(base); m.castShadow=false; m.receiveShadow=false; m.position.set(x,y,z); m.scale.setScalar(s); clouds.add(m)}
 flock=new T.Group; for(let i=0;i<5;i++){const b=gull(); b.userData.i=i; flock.add(b)}
 // 손가락: 밀면 돌고, 두 손가락이면 커집니다.
 const P=new Map; let gap=0; canvas.addEventListener("pointerdown",e=>{P.set(e.pointerId,[e.clientX,e.clientY]); if(P.size===2)gap=dist(); canvas.setPointerCapture?.(e.pointerId)});
 const dist=()=>{const [a,b]=[...P.values()]; return Math.hypot(a[0]-b[0],a[1]-b[1])||1};
 canvas.addEventListener("pointermove",e=>{const p=P.get(e.pointerId); if(!p)return; const dx=e.clientX-p[0], dy=e.clientY-p[1]; P.set(e.pointerId,[e.clientX,e.clientY]); if(P.size===2){const d=dist(); C.tz=clamp(C.tz*d/gap,LIM.z); gap=d}else if(P.size===1){C.taz-=dx*.009; C.tel=clamp(C.tel+dy*.006,LIM.el); canvas.dispatchEvent(new Event("turned",{bubbles:true}))} go()});
 for(const n of ["touchstart","touchmove"])canvas.addEventListener(n,e=>{if(e.cancelable)e.preventDefault()},{passive:false}); // 그림을 끄는 동안 아래 상점이 따라 움직이지 않게 합니다.
 for(const n of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(n,e=>P.delete(e.pointerId));
 canvas.addEventListener("wheel",e=>{if(!e.ctrlKey&&!canvas.closest(".big3d"))return; e.preventDefault(); C.tz=clamp(C.tz*(e.deltaY<0?1.1:.9),LIM.z); go()},{passive:false});
 canvas.addEventListener("keydown",e=>{const k={ArrowLeft:[.25,0],ArrowRight:[-.25,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key]; if(!k)return; e.preventDefault(); C.taz+=k[0]; C.tel=clamp(C.tel+k[1],LIM.el); go()});
 canvas.addEventListener("webglcontextlost",e=>{e.preventDefault(); canvas.dispatchEvent(new Event("lost3d",{bubbles:true}))})};
const fit=()=>{const b=canvas.parentElement; if(!b)return; const w=b.clientWidth, h=b.clientHeight; if(!w||!h)return; const r=Math.min(devicePixelRatio||1,2); if(canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r)){gl.setPixelRatio(r); gl.setSize(w,h,false)} cam.aspect=w/h};
const aim=()=>{const far=([...state.ids,state.ghost].some(x=>mid[x])?63:49)/C.zoom*Math.max(1,1.12/cam.aspect), ty=3.1, c=Math.cos(C.el); plot.rotation.y=-C.az; cam.position.set(0,ty+Math.sin(C.el)*far,c*far); cam.lookAt(0,ty+(shake?Math.sin(performance.now()*.055)*shake*.55:0),0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
 const d=70, hh=Math.tan(cam.fov*Math.PI/360)*d; sunBall.scale.setScalar(Math.min(1,cam.aspect)); sunBall.position.set(hh*cam.aspect*.74,hh*.72,-d).applyMatrix4(cam.matrixWorld);};
const frame=now=>{raf=0; if(!live||document.hidden||!canvas.isConnected)return; const dt=Math.min(.05,(now-last)/1000||.016); last=now; const k=1-Math.exp(-dt*9); C.az+=(C.taz-C.az)*k; C.el+=(C.tel-C.el)*k; C.zoom+=(C.tz-C.zoom)*k; const moving=Math.abs(C.taz-C.az)+Math.abs(C.tel-C.el)+Math.abs(C.tz-C.zoom)>.002;
 const s=Math.cos(C.taz)>=0?"front":"back"; if(s!==side){side=s;onSide(s)}
 const t=now/1000; let drop=false; for(const o of [...Object.values(parts),home])if(o&&o.userData.drop!==undefined){if(!o.userData.lit){o.userData.lit=1; spark(o,o.userData.drop)} const a=Math.max(0,now-o.userData.drop); if(a<LAND){const u=a/LAND; o.position.y=(1-u*u)*11; o.scale.y=1.06; drop=true}else{o.position.y=0; if(!o.userData.hit){o.userData.hit=1; o.scale.y=1} const u=(a-LAND)/SETTLE; if(u>=1){delete o.userData.drop; delete o.userData.hit; delete o.userData.lit; o.scale.y=1}else{o.scale.y=1-.3*Math.cos(u*15)*Math.pow(1-u,2.4); drop=true}}}
 if(fly(now))drop=true; shake*=Math.exp(-dt*9); if(shake<.01)shake=0;
 const lively=!still&&(state.ids.includes("bird")||state.ghost==="bird"||state.ids.includes("sun")); if(state.ghost)ghost.opacity=still?.65:.6+.28*Math.sin(t*4);
 for(const b of flock.children){const i=b.userData.i, a=t*.28+i*.42, r=9+i*.8; b.position.set(Math.cos(a)*r,13.2+Math.sin(t*.7+i)*.5+i*.35,Math.sin(a)*r); b.rotation.set(0,-a,-.22); for(const w of b.userData.w)w.rotation.z=w.userData.s*Math.sin(t*6+i*1.7)*.45}
 clouds.rotation.y=still?0:t*.012; fit(); aim(); gl.render(scene,cam); if(moving||drop||lively||state.ghost&&!still)go()};
const go=()=>{if(!raf&&live)raf=requestAnimationFrame(frame)};
// 집은 층수와 모양에 따라 새로 만듭니다.
const setHome=(n,m,g)=>{const key=n+"|"+m; if(key!==homeKey){if(home){plot.remove(home); home.traverse(x=>x.geometry?.dispose())} home=n?groupOf(m?modern(n):villa(n)):null; if(home)plot.add(home); homeKey=key} if(home)paint(home,g)};
const floorsOf=h=>!h("f1")?0:!h("f2")?1:!h("f3")?2:!h("f4")?3:4;
const set=({ids,ghost:g="",fresh=""})=>{state={ids,ghost:g}; const has=id=>ids.includes(id)||id===g||/^f\d$/.test(g)&&/^f\d$/.test(id)&&id<g;
 for(const id in make){const on=has(id); if(!on&&!parts[id])continue; const o=build(id); o.visible=on; if(on){paint(o,id===g); if(id===fresh&&!still)o.userData.drop=performance.now()}}
 const n=floorsOf(has); setHome(n,has("modern"),/^f\d$|^modern$/.test(g)); if(home&&/^f\d$|^modern$/.test(fresh)&&!still)home.userData.drop=performance.now();
 const s=has("sun"); sunLight.intensity=s?3:1.4; sunLight.color.set(s?"#fff0cf":"#e6edf5"); sky.intensity=s?1.9:1.9; canvas.style.background=s?"linear-gradient(#63b9ef,#d5f0fc 75%)":"linear-gradient(#a9b9c5,#dde5ea 75%)"; go()};
// 가게 목록의 작은 그림(img/game/이름표.webp)을 찍는 기능입니다. 앱에서는 쓰지 않고, 모양을 고쳤을 때 Home3D.shot("이름표")로 새로 찍습니다.
const shots={}, box={lawn:[0,0,4,13],tree:[-7.1,3,5.2,9.6],path:[HX,0,8.2,7],flower:[1.2,.3,5,3.6],fence:[1.4,.5,11.2,6],post:[.25,.9,12.1,3],dog:[-4.5,.6,8.3,2.7],cat:[1.9,.6,7.6,2.1],hen:[-7.1,.4,.5,4],sheep:[-.7,.7,-12.9,8],slide:[-4,1,-6.3,5.6],swing:[1.6,3.1,-7.6,10],tramp:[-5.9,1,-8.1,5],bbq:[-.2,.7,-5,3.4],oven:[2.6,1.2,-5,4.2],drive:[6.2,0,5.4,16],car:[6.2,.8,2.6,5.6],garage:[6.7,1.75,-4.4,9.6],guest:[9.8,1,4.6,10],sea:[21,0,-5,31],hill:[-9,4,-21,40],stream:[-4,0,12,40],sun:[0,0,0,14],bird:[0,0,0,5.6]};
const shot=id=>{if(shots[id])return shots[id]; const S=new T.Scene, L=new T.DirectionalLight("#fff1d6",2.6); L.position.set(5,9,7); S.add(new T.HemisphereLight("#fff","#bfae8d",1.9),L); let o, b=box[id], yaw=.6, up=.45;
 if(/^f\d$|modern/.test(id)){const n=id==="modern"?2:+id[1]; o=groupOf(id==="modern"?modern(n):villa(n)); b=[HX,.5+n*1.3+.9,HZ+.5,13.5+n*1.7]; up=.25}
 else if(id==="sun"){o=new T.Group; const a=sunBall.clone(); a.position.set(0,0,0); o.add(a); up=0;yaw=0}
 else if(id==="bird"){o=new T.Group; for(const [x,y,i] of [[-1,.1,0],[.8,.7,1],[.6,-.7,2]]){const g=gull(); g.position.set(x,y,0); g.rotation.y=1; g.userData.w.forEach(w=>w.rotation.z=w.userData.s*.3); o.add(g)} up=.5}
 else{seed=id.charCodeAt(0)*97+id.length*13+7; o=groupOf(make[id]()); if(id==="hill"){yaw=.25;up=.3} if(id==="bbq"||id==="oven")yaw=Math.PI-.6; if(id==="sea"){yaw=0;up=.6} if(id==="stream")yaw=0; if(id==="drive"||id==="stream"||id==="lawn")up=.7}
 S.add(o); const A=new T.PerspectiveCamera(28,1.5,.5,300), d=b[3]/2/Math.tan(14*Math.PI/180)/1.25; A.position.set(b[0]+Math.sin(yaw)*Math.cos(up)*d,b[1]+Math.sin(up)*d,b[2]+Math.cos(yaw)*Math.cos(up)*d); A.lookAt(b[0],b[1],b[2]);
 const w=canvas.width, h=canvas.height; gl.setPixelRatio(1); gl.setSize(420,280,false); gl.shadowMap.enabled=false; gl.render(S,A); shots[id]=canvas.toDataURL("image/png"); gl.shadowMap.enabled=true; o.traverse(x=>{if(x.geometry&&id!=="sun")x.geometry.dispose()}); canvas.width=canvas.height=0; go(); return shots[id]};
return {
 start(){if(!gl)init(); return canvas}, mount(el){if(canvas.parentElement!==el)el.prepend(canvas); live=true; go()}, stop(){live=false}, set, shot, redraw:go,
 side:f=>{onSide=f}, turn(s){const base0=s==="back"?Math.PI+.42:.5, k=Math.round((C.taz-base0)/(2*Math.PI)); C.taz=base0+k*2*Math.PI; C.tel=s==="back"?.56:.42; go()}, zoom(k){C.tz=clamp(C.tz*k,LIM.z); go()}, spin(a){C.taz+=a; go()}, ids:()=>Object.keys(make), _C:C
}})();
