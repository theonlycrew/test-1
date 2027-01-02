addEventListener('error',e=>{const m=document.getElementById('msg');if(m)m.textContent='Game error: '+e.message+' (line '+e.lineno+')';const l=document.getElementById('ltext');if(l)l.textContent='Game error: '+e.message});
const MOB=/Android|iPhone|iPad|Mobi/i.test(navigator.userAgent)||matchMedia('(pointer:coarse)').matches;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,.1,900);
const r=new THREE.WebGLRenderer({antialias:!MOB,alpha:true});
r.setPixelRatio(Math.min(devicePixelRatio,1));r.shadowMap.enabled=true;document.body.appendChild(r.domElement);
scene.add(new THREE.HemisphereLight(0xfff0e8,0x5a4a70,.8));
const sun=new THREE.DirectionalLight(0xffc9a0,.7);sun.position.set(3,6,4);sun.castShadow=true;scene.add(sun);
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85});
function add(p,g,c,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(g,mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;p.add(m);return m}
const ball=(rad)=>new THREE.SphereGeometry(rad,24,18);
const tube=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,18);
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
function lathe(p,pts,c,sz=1){const m=add(p,new THREE.LatheGeometry(pts.map(a=>new THREE.Vector2(a[0],a[1])),32),c,0,0,0,1,1,sz);m.material.side=THREE.DoubleSide;return m}
const FC={};function face(skin,girl){return FC[skin+'_'+girl]||(FC[skin+'_'+girl]=faceRaw(skin,girl))}
function faceRaw(skin,girl){
  const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');
  const oval=(px,py,a,b,col)=>{x.fillStyle=col;x.beginPath();x.ellipse(px,py,a,b,0,0,7);x.fill()};
  const line=(col,w,a,b,cx,cy,d,e)=>{x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(cx,cy,d,e);x.stroke()};
  x.fillStyle='#'+skin.toString(16).padStart(6,'0');x.fillRect(0,0,1024,512);
  [-1,1].forEach(s=>{const e=256+s*58;
    oval(e,262,23,girl?15:11,'#f8f1ee');oval(e,262,11,girl?13:10,'#4a2a1c');oval(e,262,6,7,'#140a08');oval(e+4,258,3,3,'#fff');
    line('#1a0f0d',girl?7:5,e-25,261,e,girl?238:245,e+25,261);
    line('#1d1210',girl?5:9,e-27,232,e,girl?216:224,e+27,girl?232:228);
    if(girl)oval(e+s*14,300,22,11,'rgba(220,90,100,.25)')});
  line('rgba(120,60,40,.45)',5,258,270,246,304,262,306);
  oval(256,338,girl?22:24,girl?8:6,girl?'#b5525f':'#9a5750');
  line('#6a2c30',3,232,336,256,342,280,336);
  return new THREE.CanvasTexture(c);
}
function limb(p,x,y,l1,l2,w,c1,c2,end,isLeg){
  const j=new THREE.Group();j.position.set(x,y,0);p.add(j);
  add(j,ball(w),c1,0,0,0);add(j,tube(w,w*.72,l1),c1,0,-l1/2,0);
  const k=new THREE.Group();k.position.y=-l1;j.add(k);
  add(k,ball(w*.72),c2,0,0,0);add(k,tube(w*.72,w*.5,l2),c2,0,-l2/2,0);
  if(isLeg){add(k,ball(.09),end,0,-l2-.02,.05,.85,.65,1.6);add(k,ball(.09),0xe8e2da,0,-l2-.06,.05,.9,.3,1.66)}
  else{add(k,ball(.045),end,0,-l2-.05,0,.8,1.4,.6)}
  j.userData.k=k;return j;
}
function lock(p,pts,w,c){
  const cv=new THREE.CatmullRomCurve3(pts.map(a=>new THREE.Vector3(...a)));
  add(p,new THREE.TubeGeometry(cv,12,w,7),c,0,0,0);add(p,ball(w*.9),c,...pts[pts.length-1]);
}
const FACES=['data:image/webp;base64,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','data:image/webp;base64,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'];
function gingham(){const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.fillStyle='#f1e4da';x.fillRect(0,0,32,32);x.fillStyle='rgba(176,24,36,.62)';x.fillRect(0,0,16,32);x.fillRect(0,0,32,16);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(26,16);return t}
function dress(p,girl){
  const u=p.userData,skin=girl?0x895938:0x7c5030;
  u.arms.forEach(a=>{const sl=add(a,tube(girl?.072:.092,girl?.06:.078,girl?.17:.23),girl?0xffffff:0x241a16,0,girl?-.07:-.1,0);const cp=add(a,ball(girl?.072:.092),girl?0xffffff:0x241a16,0,.005,0);if(girl){sl.material.map=cp.material.map=gingham()}});
  const geo=u.hm.geometry,v=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<v.count;i++){if(v.getZ(i)<-.01)uv.setXY(i,.01,.01);else uv.setXY(i,v.getX(i)/.34+.5,v.getY(i)*(v.getY(i)<0?.91:1)/.42+.5)}
  uv.needsUpdate=true;
  const img=new Image();img.onload=()=>{const t=new THREE.Texture(img);t.needsUpdate=true;const m=u.hm.material;m.map=m.emissiveMap=t;m.emissive.set(0xffffff);m.emissiveIntensity=.25;m.needsUpdate=true};img.src=FACES[girl?1:0];
}
function person(girl,hero){
  const g=new THREE.Group(),skin=hero?(girl?0x895938:0x7c5030):girl?0xe8b08c:0xc58a64,hair=girl?0x2a1712:0x14111a,top=hero?(girl?0xffffff:0x241a16):girl?0xcf7f92:0x222a4c,pants=hero?(girl?0x1c2438:0x171412):girl?0x3d5274:0x202027,shoe=girl?0xf3ede6:0x2a2a30;
  const legs=[-1,1].map(s=>limb(g,s*.11,1,.46,.46,.095,pants,pants,shoe,true));
  if(girl){
    lathe(g,[[.05,.89],[.15,.93],[.172,1],[.15,1.08]],pants,.75);
    lathe(g,[[.155,1.04],[.125,1.16],[.165,1.34],[.17,1.44],[.11,1.55],[.05,1.58]],top,.72);
  }else{
    lathe(g,[[.17,.93],[.21,.97],[.19,1.14],[.24,1.38],[.24,1.47],[.14,1.57],[.06,1.6]],top,.7);
  }
  const sw=girl?.19:.26;
  const arms=[-1,1].map(s=>{const a=limb(g,s*sw,1.47,.31,.29,girl?.058:.075,hero?skin:top,hero||girl?skin:top,skin,false);a.rotation.z=s*.09;return a});
  add(g,tube(.055,.068,.14),skin,0,1.62,0);
  const h=new THREE.Group();h.position.y=1.8;g.add(h);
  const hg=ball(1);hg.dispose();
  const geo=new THREE.SphereGeometry(.165,72,54),v=geo.attributes.position;
  for(let i=0;i<v.count;i++){const y=v.getY(i),t=Math.min(1,Math.abs(y)/.165);
    const k=girl?(y<0?1-.34*t*t:1-.06*t*t):(y<0?1-.5*Math.pow(t,1.3):1-.24*t*t);
    v.setX(i,v.getX(i)*.93*(hero?(girl?(y<0?1-.15*t*t:1-.06*t*t):(y<0?1-.2*Math.pow(t,1.8):1-.2*t*t)):k));v.setY(i,y*(hero&&y<0?1.34:1.22));
    const z=v.getZ(i);if(hero&&z>0){const X=v.getX(i),Y=v.getY(i);v.setZ(i,.165*Math.pow(z/.165,.55)+.016*Math.exp(-((X/.022)**2)-((Y+.055)/.038)**2))}}
  geo.computeVertexNormals();
  const hm=add(h,geo,0xffffff,0,0,0);hm.material.map=face(skin,girl);
  if(!hero)add(h,ball(.022),skin,0,-.028,.162,.8,1.2,.9);
  [-1,1].forEach(s=>add(h,ball(.035),skin,s*.151,-.01,0,.5,1,.8));
  const gc=girl?0xbfc3c9:0x0c0c0e,wire=(pts,closed)=>add(h,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>new THREE.Vector3(...a)),closed),48,girl?.0035:.0055,8,closed),gc,0,0,0);
  const rim=girl?Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6)*.042,Math.sin(i*Math.PI/6)*.029])
    :[[-.043,.022],[0,.025],[.043,.022],[.044,0],[.03,-.022],[0,-.025],[-.03,-.022],[-.044,0]];
  if(!hero)[-1,1].forEach(s=>{wire(rim.map(q=>[s*.058+q[0],-.006+q[1],.178]),true);
    wire([[s*.1,.004,.177],[s*.135,.008,.135],[s*.158,.008,.06],[s*.162,-.012,-.01]],false)});
  if(!hero)wire([[-.016,.006,.18],[0,.014,.187],[.016,.006,.18]],false);
  const cap=new THREE.SphereGeometry(.178,36,20,0,Math.PI*2,0,Math.PI*.4);
  add(h,cap,hair,0,.02,-.008,1.02,1.14,1.04).rotation.x=-.36;
  add(h,ball(.165),hair,0,.025,-.035,1.05,1.1,.95);
  if(girl){
    for(let i=0;i<17;i++){const a=Math.PI*(.5+i/16),sx=Math.sin(a),cz=Math.cos(a),o=(i%3)*.012;
      lock(h,[[sx*.1,.16,cz*.1-.02],[sx*.19,0,cz*.17-.02],[sx*(.2+o),-.24,cz*.15-.05],[sx*(.17-o),-.46-o*3,cz*.14-.07]],.028,hair)}
    [-1,1].forEach(s=>{lock(h,[[0,.19,.08],[s*.11,.15,.14],[s*.17,.01,.1],[s*.18,-.2,.08],[s*.15,-.36,.11]],.024,hair)});
    if(!hero)add(g,box(.26,.34,.13),0x6b4a52,0,1.28,-.2);
  }else{
    for(let i=0;i<46;i++){const a=i*2.4,q=Math.sqrt((i+1)/46)*.165,y=.21-q*q*2.6,sx=Math.sin(a),cz=Math.cos(a);
      const front=cz>.5&&q>.09;
      lock(h,[[sx*q*.6,y+.01,cz*q*.6-.01],[sx*q,y+.025,cz*q],[sx*(q+.035),front?.11:y-.035,cz*(q+(front?.015:.035))]],.017,hair)}
    if(!hero){lathe(g,[[.11,1.52],[.15,1.56],[.09,1.62]],top,.8);
    const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
    x.fillStyle='#e8e4f0';x.font='bold 52px Georgia';x.textAlign='center';x.fillText('M',32,50);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(.1,.1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true}));
    m.position.set(.06,1.38,.174);g.add(m);
    add(g,box(.33,.42,.15),0x17171d,0,1.28,-.23);}
  }
  const path=girl?[[.15,1.14,-.16],[.18,1.14,0],[.1,1.2,.08],[.1,1.34,.107],[.1,1.44,.112],[.1,1.52,.074],[.1,1.562,0],[.1,1.52,-.078],[.1,1.42,-.145]]
    :[[.15,1.11,-.17],[.215,1.12,0],[.13,1.2,.121],[.13,1.38,.154],[.13,1.48,.146],[.13,1.55,.082],[.13,1.585,0],[.13,1.54,-.1],[.13,1.45,-.17]];
  if(!hero)[-1,1].forEach(s=>add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(a=>new THREE.Vector3(a[0]*s,a[1],a[2]))),40,.014,8),girl?0x6b4a52:0x17171d,0,0,0));
  if(hero&&girl){
    g.traverse(o=>{if(o.isMesh&&o.geometry.type==='LatheGeometry'&&o.material.color.getHex()===0xffffff)o.material.map=gingham()});
    [-1,1].forEach(s=>add(g,new THREE.ConeGeometry(.045,.12,3),0xf1e4da,s*.065,1.51,.095,1,1,.25).rotation.z=s*2.3);
    [1.08,1.15,1.22,1.29,1.36].forEach((y,i)=>add(g,ball(.01),0xf8f4ee,0,y,[.101,.095,.104,.115,.123][i]));
  }
  if(hero&&!girl)for(let i=0;i<150;i++){const a=i*2.4,q=(i+.5)/150,th=q*1.75,x=Math.sin(th)*Math.sin(a),z=Math.sin(th)*Math.cos(a),y=Math.cos(th);
    if(z>.45&&y<.72)continue;
    add(h,new THREE.TorusGeometry(.024,.014,6,10),hair,x*.19,y*.19+.045,z*.18-.015).rotation.set(i,i*2,i*3)}
  if(girl)g.scale.setScalar(.92);else if(hero)g.scale.setScalar(1.04);
  g.userData={legs,arms,hm};scene.add(g);return g;
}
const A=person(false,true),S=person(true,true);dress(A,false);dress(S,true);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(1200,1200),mat(0x7f9a62));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
scene.fog=new THREE.Fog(0xf5b08f,25,85);
function rnd(i){const v=Math.sin(i*91.7)*4375.85;return v-Math.floor(v)}
for(let i=0;i<500;i++){const x=rnd(i)*110-55,z=rnd(i+999)*110-55;
  const m=add(scene,new THREE.ConeGeometry(.08,.22,5),i%6?0x67844e:0xf2b5c4,x,.1,z);m.castShadow=false}
const bp=[[-4,-15,0],[4,-15,0],[-7,-4,1.57],[7,-4,-1.57],[2,6,3.14]],trees=[],crowns=[],leafG=new THREE.CircleGeometry(.11,5),leafM=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,emissive:0x3a1c26}),bark=mat(0x5a3a30),o3=new THREE.Object3D(),col=new THREE.Color();
function branch(g,a,b,w){const d=new THREE.Vector3().subVectors(b,a),m=new THREE.Mesh(new THREE.CylinderGeometry(w*.55,w,d.length(),7),bark);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.castShadow=true;g.add(m)}
function tree(x,z,i){
  const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(i%3===0?1.45+rnd(i+9)*.25:i%3===1?.55+rnd(i+9)*.15:1);scene.add(g);crowns.push(g);
  const top=new THREE.Vector3((rnd(i)-.5)*.3,1.7,(rnd(i+1)-.5)*.3),ends=[top.clone().add(new THREE.Vector3(0,1.5,0))];
  branch(g,new THREE.Vector3(),top,.23);
  for(let j=0;j<5;j++){const a=j*1.26+rnd(i+j),e=new THREE.Vector3(Math.cos(a)*1.15,2.5+rnd(i*7+j)*.8,Math.sin(a)*1.15);ends.push(e);branch(g,top,e,.11)}
  branch(g,top,ends[0],.1);
  const im=new THREE.InstancedMesh(leafG,leafM,360);im.castShadow=true;g.add(im);
  for(let n=0;n<360;n++){const e=ends[n%ends.length],s=i*13+n,a=rnd(s)*6.283,u=rnd(s+.5)*2-1,q=Math.cbrt(rnd(s+.7))*.8,w=Math.sqrt(1-u*u);
    o3.position.set(e.x+Math.cos(a)*w*q,e.y+u*q*.7,e.z+Math.sin(a)*w*q);o3.rotation.set(rnd(s+1)*3,rnd(s+2)*3,rnd(s+3)*3);o3.scale.setScalar(.7+rnd(s+4)*.6);o3.updateMatrix();im.setMatrixAt(n,o3.matrix);
    im.setColorAt(n,i%3===2?col.setHSL(.24+rnd(s+6)*.08,.55,.3+rnd(s+5)*.25):col.setHSL(.93+rnd(s+6)*.05,.7,.62+rnd(s+5)*.28))}
}
for(let i=0;i<60;i++){const x=rnd(i+50)*100-50,z=rnd(i+300)*100-50;if(bp.some(b=>Math.hypot(x-b[0],z-b[1])<2.5))continue;if(Math.abs(z-12)<6||Math.abs(z+45)<6||Math.abs(Math.abs(x)-30)<6||Math.abs(x)>36||z>16||z<-50||Math.hypot(x,z)<7||(Math.abs(x)<13&&z<-14&&z>-32))continue;
  trees.push([x,z]);tree(x,z,i)}
sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8});scene.add(sun.target);
const sky=new THREE.Mesh(new THREE.SphereGeometry(90,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{t:{value:0},n:{value:0},w:{value:0},sd:{value:new THREE.Vector3(-.3,.22,-1).normalize()}},
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform float t,n,w;uniform vec3 sd;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float f=0.,a=.5;for(int i=0;i<6;i++){f+=a*ns(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return f;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.),dusk=max(0.,1.-abs(n-.5)*2.);
vec3 c=mix(vec3(.72,.86,.97),vec3(.18,.45,.85),pow(y,.45));c=mix(c,mix(vec3(1.,.55,.32),vec3(.36,.3,.62),smoothstep(0.,.45,y)),dusk);
c=mix(c,mix(vec3(.14,.2,.4),vec3(.02,.03,.13),pow(y,.5)),smoothstep(.45,1.,n));
vec3 md=normalize(vec3(.35,.3,-1.));float sn=max(dot(v,sd),0.),mn=dot(v,md);
c+=(1.-n)*(1.-w)*(vec3(1.,.8,.5)*(pow(sn,12.)*.3+pow(sn,200.)*.6)+vec3(smoothstep(.9992,.9995,sn)));
vec2 sp=v.xz/(v.y+.6)*90.;float st=h(floor(sp)),dot_=smoothstep(.35,.05,length(fract(sp)-.5));
c+=n*(1.-w)*step(.965,st)*dot_*(.6+.4*sin(t*3.+st*900.))*smoothstep(0.,.1,v.y);
c+=n*(1.-w)*vec3(.12,.11,.2)*fbm(v.xy*7.)*smoothstep(.35,0.,abs(v.y-.25-v.x*.35));
float moon=smoothstep(.9990,.9993,mn);c=mix(c,vec3(.95,.96,.9)*(.75+.35*fbm(v.xy*140.)),moon*n);c+=n*(1.-w)*vec3(.3,.4,.6)*pow(max(mn,0.),90.)*.6;
vec2 q=v.xz/(y+.12);float cl=smoothstep(.5-w*.25,.85,fbm(q*1.3+vec2(t*.008,0.))),lt=fbm(q*1.3+vec2(t*.008-.12,-.12));
vec3 cc=mix(vec3(.72,.77,.88),vec3(1.),smoothstep(.35,.75,lt));cc=mix(cc,cc*vec3(1.,.66,.55),dusk);cc=mix(cc,vec3(.13,.16,.28),n);
c=mix(c,cc,cl*smoothstep(.0,.12,y)*.92);c=mix(c,mix(vec3(.55,.58,.63),vec3(.1,.12,.18),n),w*.7);
gl_FragColor=vec4(c,1.);}`}));
scene.add(sky);
const map=document.getElementById('map').getContext('2d');
function minimap(){
  const c=A.position,p=[A,S][cur].position,q=65/30;map.clearRect(0,0,130,130);map.save();
  map.beginPath();map.arc(65,65,63,0,7);map.fillStyle='#6f8c55';map.fill();map.clip();map.translate(65,65);map.rotate(yaw);
  map.fillStyle='#f2a9bd';trees.forEach(v=>{map.beginPath();map.arc((v[0]-p.x)*q,(v[1]-p.z)*q,3,0,7);map.fill()});
  map.fillStyle='#55555c';W_R.forEach(([x,z,a,b])=>map.fillRect((x-a/2-p.x)*q,(z-b/2-p.z)*q,a*q,b*q));
  map.fillStyle='#ff3b4e';map.fillRect((mine.position.x-p.x)*q-4,(mine.position.z-p.z)*q-4,8,8);map.fillStyle='#fff';map.font='9px Georgia';map.textAlign='center';[['A home',-14,26],['S home',14,26],['Diner',0,26]].forEach(([n,x,z])=>map.fillText(n,(x-p.x)*q,(z-p.z)*q));
  map.fillStyle='#d8a48a';walls.forEach(([a,b,c,d])=>map.fillRect((a-p.x)*q,(c-p.z)*q,Math.max(2,(b-a)*q),Math.max(2,(d-c)*q)));
  map.fillStyle='#fff';map.font='bold 10px Georgia';map.textAlign='center';map.fillText('OS ACADEMY',-p.x*q,(-24-p.z)*q);
  
  map.fillStyle='#e8e4dc';npcs.forEach(n=>{map.beginPath();map.arc((n.p.position.x-p.x)*q,(n.p.position.z-p.z)*q,2.5,0,7);map.fill()});
  if(mark){map.strokeStyle='#ff3fa4';map.lineWidth=3;map.beginPath();map.moveTo(0,0);gpsPath.forEach(([x,z])=>map.lineTo((x-p.x)*q,(z-p.z)*q));map.stroke()}
  const o=[A,S][1-cur],dx=(o.position.x-p.x)*q,dz=(o.position.z-p.z)*q,k=Math.min(1,56/(Math.hypot(dx,dz)||1));
  map.fillStyle=cur?'#232848':'#d9487a';map.strokeStyle='#fff';map.lineWidth=2;map.beginPath();map.arc(dx*k,dz*k,5,0,7);map.fill();map.stroke();
  map.rotate([A,S][cur].rotation.y*-1+Math.PI);
  map.fillStyle='#fff';map.beginPath();map.moveTo(0,-9);map.lineTo(6,7);map.lineTo(-6,7);map.fill();map.restore();
  map.strokeStyle='#fff';map.lineWidth=2;map.beginPath();map.arc(65,65,63,0,7);map.stroke();
}
const runK=[0,0],bob=[0,0],sway=[0,0],lean=[0,0],who=[A,S],names=['Ayushman','Sanchita'],phase=[0,0],amp=[0,0],keys={};
A.position.set(-.8,0,0);S.position.set(.8,0,0);
let cur=0,yaw=0,dist=6,run=false,pinch=0,jx=0,jy=0,prev=0;const pts=new Map(),$=id=>document.getElementById(id);
const focus=new THREE.Vector3().copy(A.position);
function swap(){cur=1-cur;showInv();$('swap').setAttribute('aria-label','Switch to '+names[1-cur]);$('msg').textContent='Playing as '+names[cur]}
$('swap').onclick=swap;
$('run').onclick=e=>{run=!run;e.target.setAttribute('aria-pressed',run)};
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code.startsWith('Arrow'))e.preventDefault();if(e.code==='KeyC'&&!e.repeat)swap()});
addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
const pad=$('pad'),nub=$('nub');let padId=null;
function stick(e){const q=pad.getBoundingClientRect();let x=(e.clientX-q.left)/q.width*2-1,y=(e.clientY-q.top)/q.height*2-1;const l=Math.max(1,Math.hypot(x,y));jx=x/l;jy=y/l;nub.style.transform=`translate(${jx*35}px,${jy*35}px)`}
pad.onpointerdown=e=>{padId=e.pointerId;pad.setPointerCapture(padId);stick(e)};
pad.onpointermove=e=>{if(e.pointerId===padId)stick(e)};
pad.onpointerup=pad.onpointercancel=()=>{padId=null;jx=jy=0;nub.style.transform=''};
const el=r.domElement,zoom=f=>dist=Math.max(3,Math.min(12,dist*f));
el.onpointerdown=e=>{pts.set(e.pointerId,e);el.setPointerCapture(e.pointerId)};
el.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o)return;pts.set(e.pointerId,e);
  if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(pinch)zoom(pinch/d);pinch=d}
  else{yaw-=(e.clientX-o.clientX)*.008;pitch=Math.max(-.12,Math.min(1.2,pitch+(e.clientY-o.clientY)*.006));dragged=performance.now()}};
el.onpointerup=el.onpointercancel=e=>{pts.delete(e.pointerId);pinch=0};
el.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.08:.92)},{passive:false});
function size(){r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
const petals=new THREE.InstancedMesh(new THREE.CircleGeometry(.05,5),new THREE.MeshBasicMaterial({color:0xffc4d4,side:THREE.DoubleSide}),220);petals.frustumCulled=false;scene.add(petals);
const jumpT=[0,0],waveT=[0,0];let blur=true,lastYaw=0;
const jump=()=>{if(!jumpT[cur])jumpT[cur]=.001},wave=()=>{waveT[cur]=2};
$('jump').onclick=jump;$('wave').onclick=wave;
addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();jump()}if(e.code==='KeyE')wave()});
const rt_=()=>new (r.capabilities.isWebGL2?THREE.WebGLMultisampleRenderTarget:THREE.WebGLRenderTarget)(1,1);
let now=rt_(),acc=rt_(),old=rt_();const bs=new THREE.Vector2(),flat=new THREE.OrthographicCamera(-1,1,1,-1,0,1),post=new THREE.Scene();
const pm=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{g4:{value:0},rad:{value:0},a:{value:null},b:{value:null},k:{value:0},gr:{value:0},warm:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D a,b;uniform float k,gr,warm,rad,g4;varying vec2 u;void main(){vec4 s=mix(texture2D(a,u),texture2D(b,u),k);if(rad>.001){vec2 d=u-.5;float m=smoothstep(.07,.6,length(d));vec4 sum=s;for(int i=1;i<10;i++)sum+=texture2D(a,u-d*rad*m*float(i)/9.);s=sum/10.;}if(gr>.5){vec3 c=s.rgb;c=mix(c,c*c*(3.-2.*c),.28);float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.14);c+=mix(vec3(-.012,.004,.03),vec3(.035,.012,-.025),smoothstep(.15,.85,l));c*=mix(vec3(1.),vec3(1.08,.99,.9),warm);vec2 q=u-.5;c*=1.-dot(q,q)*.75;c*=.9;c=c*(1.+c*.25)/(1.+c*.3);l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,.86);c=c*.97+.012;c+=(fract(sin(dot(u,vec2(12.9898,78.233)))*43758.5453)-.5)*.028;s.rgb=c;}if(g4>.5){vec3 c=s.rgb;float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,.55);c=mix(c,c*c*(3.-2.*c),.35);c*=vec3(1.04,1.,.86);c+=vec3(.022,.028,.012)*(1.-l);c+=max(l-.62,0.)*.28;s.rgb=c;}gl_FragColor=s;}'});
post.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),pm));
let jumpT_unused;
const blade=new THREE.BufferGeometry();blade.setAttribute('position',new THREE.Float32BufferAttribute([-.035,0,0,.035,0,0,0,1,0],3));
const gm=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:{value:0},c:{value:new THREE.Vector3()},d:{value:1}},
  vertexShader:`uniform float t;uniform vec3 c;varying float h,f,v;
  void main(){vec2 o=instanceMatrix[3].xz;vec2 w=c.xz+mod(o-c.xz,36.)-18.;vec3 q=mat3(instanceMatrix)*position;h=position.y;v=fract(o.x*7.3+o.y*3.1);
  float s=sin(t*1.6+w.x*.5+w.y*.3)*.09*h*h;q.x+=s+w.x;q.z+=s*.5+w.y;q.y*=1.-smoothstep(13.,18.,distance(w,c.xz));if(abs(w.x)<9.4&&w.y<-19.4&&w.y>-28.6)q.y=-1.;if(abs(w.x-228.)<24.5&&abs(w.y+100.)<22.5)q.y=-1.;if(abs(w.x)<102.&&w.y>160.)q.y=-1.;if(abs(w.x-48.)<5.3&&abs(w.y-51.)<5.3)q.y=-1.;if((abs(abs(w.x)-130.)<8.5&&abs(w.y-31.)<6.5)||(abs(w.x-45.)<8.5&&abs(w.y+145.)<6.5))q.y=-1.;if(abs(w.y-12.)<4.2||abs(w.y+45.)<4.2||(abs(abs(w.x)-30.)<4.2&&w.y<16.&&w.y>-49.)||(w.y>20.&&w.y<34.&&abs(w.x)<50.)||abs(abs(w.x)-90.)<4.2||abs(w.y-70.)<4.2||abs(w.y+100.)<4.2)q.y=-1.;
  vec4 m=viewMatrix*vec4(q,1.);f=smoothstep(25.,85.,-m.z);gl_Position=projectionMatrix*m;}`,
  fragmentShader:'uniform float d;varying float h,f,v;void main(){vec3 g=mix(vec3(.13,.22,.08),mix(vec3(.38,.52,.19),vec3(.55,.54,.27),v),h);gl_FragColor=vec4(mix(g,vec3(.96,.69,.56),f)*d,1.);}'});
const grass=new THREE.InstancedMesh(blade,gm,24000);grass.frustumCulled=false;scene.add(grass);
{const o=new THREE.Object3D();for(let i=0;i<24000;i++){o.position.set(rnd(i+.1)*36,0,rnd(i+.37)*36);o.rotation.set((rnd(i+.6)-.5)*.5,rnd(i+.8)*6.3,0);o.scale.set(1,.12+rnd(i+.9)*.22,1);o.updateMatrix();grass.setMatrixAt(i,o.matrix)}}
const npcs=Array.from({length:14},(_,i)=>{
  const girl=i%2===1,p=person(girl),top=[0x4f8f8b,0xe0b44c,0x7a5aa6,0xb8533f,0x5b7fc4,0xece6dc,0x46704a,0x8a8f99][i%8];
  const from=girl?0xcf7f92:0x222a4c,drop=[];
  p.traverse(m=>{if(!m.isMesh)return;const k=m.material.color.getHex();if(m.material.type==='MeshBasicMaterial'||k===0x0c0c0e||k===0xbfc3c9)drop.push(m);else if(k===from)m.material.color.setHex(top)});
  drop.forEach(m=>m.parent.remove(m));
  p.position.set(rnd(i+20)*30-15,0,rnd(i+40)*30-15);
  return {p,n:i*31,ph:i,tx:p.position.x,tz:p.position.z};
});
const route=[[-6,-18],[-6,-22.2],[-3,-22.2],[0,-22.2],[3,-22.2],[6,-22.2],[6,-18],[0,-18]];
npcs.slice(8).forEach((q,i)=>{q.path=route;q.i=(i*3)%8;q.dir=i%2?-1:1;const [x,z]=route[q.i];q.p.position.set(x,0,z);q.tx=x;q.tz=z});
npcs.splice(0,8).forEach(q=>scene.remove(q.p));
function stroll(dt){npcs.forEach(q=>{
  let dx=q.tx-q.p.position.x,dz=q.tz-q.p.position.z,d=Math.hypot(dx,dz);
  if(d<.3){if(q.path){q.i=(q.i+q.dir+8)%8;[q.tx,q.tz]=q.path[q.i];return}q.n++;q.tx=rnd(q.n)*40-20;q.tz=Math.max(-16,rnd(q.n+.5)*40-20);return}
  q.p.position.x+=dx/d*1.2*dt;q.p.position.z+=dz/d*1.2*dt;q.p.rotation.y=Math.atan2(dx,dz);q.ph+=dt*4.5;
  q.p.userData.legs.forEach((l,j)=>{const a=q.ph+j*Math.PI;l.rotation.x=.4*Math.sin(a);l.userData.k.rotation.x=Math.max(0,-Math.cos(a))*.65});
  q.p.userData.arms.forEach((a,j)=>a.rotation.x=-.35*Math.sin(q.ph+j*Math.PI));
})}
const walls=[[-9,-6.9,-20.15,-19.85],[-5.1,-.9,-20.15,-19.85],[.9,5.1,-20.15,-19.85],[6.9,9,-20.15,-19.85],[-9,9,-28.15,-27.85],[-9.15,-8.85,-28,-20],[8.85,9.15,-28,-20],[-3.15,-2.85,-28,-23.2],[-3.15,-2.85,-21.2,-20],[2.85,3.15,-28,-23.2],[2.85,3.15,-21.2,-20]];
const slab=(w,h,d,c,x,y,z)=>{const m=add(scene,box(w,h,d),c,x,y,z);m.receiveShadow=true;return m};
walls.forEach(([a,b,c,d])=>{slab(b-a,4.2,d-c,0xd8a48a,(a+b)/2,2.1,(c+d)/2);slab(b-a+.1,.15,d-c+.1,0x7a3f3a,(a+b)/2,4.27,(c+d)/2)});
slab(18,.04,8,0xcdb99a,0,.01,-24);
[-6,0,6].forEach(x=>{slab(3,1.3,.08,0x1f4a3a,x,1.7,-27.8);[-1.3,1.3].forEach(dx=>[-24.6,-26.2].forEach(z=>{slab(1.1,.1,.6,0x8a5a38,x+dx,.75,z);slab(.9,.72,.08,0x5a3a28,x+dx,.36,z)}))});
{const c=document.createElement('canvas');c.width=1024;c.height=192;const x=c.getContext('2d');x.fillStyle='#222a4c';x.fillRect(0,0,1024,192);x.fillStyle='#fff';x.font='bold 120px Georgia';x.textAlign='center';x.textBaseline='middle';x.fillText('OS ACADEMY',512,100);
slab(7,1.3,.3,0x7a3f3a,0,5.1,-20);const m=new THREE.Mesh(new THREE.PlaneGeometry(6.8,1.2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(0,5.1,-19.84);scene.add(m)}
function collide(p){walls.forEach(([a,b,c,d])=>{const x=p.x,z=p.z,R=.28;if(x<=a-R||x>=b+R||z<=c-R||z>=d+R)return;
  const l=x-(a-R),r2=b+R-x,u=z-(c-R),v=d+R-z,m=Math.min(l,r2,u,v);if(m===l)p.x=a-R;else if(m===r2)p.x=b+R;else if(m===u)p.z=c-R;else p.z=d+R})}
const inSchool=(x,z)=>Math.abs(x)<10&&z<-18.5&&z>-29;
let camY=2.6,pitch=.13;
[[-6,0x2f6fb0,0xd9c7a8],[0,0x3f8a5a,0xd6c3b0],[6,0xa8485a,0xcfc0a4]].forEach(([x,edge,fl])=>{slab(5.7,.02,7.7,edge,x,.035,-24);slab(5.3,.02,7.3,fl,x,.045,-24);slab(5.7,.18,.06,edge,x,2.55,-27.82);
  [-.96,.96].forEach(dx=>slab(.14,2.8,.38,edge,x+dx,1.4,-20));slab(2.06,.16,.38,edge,x,2.72,-20)});
[-3,3].forEach(x=>{[-23.2,-21.2].forEach(z=>slab(.38,2.8,.14,0x4a2c28,x,1.4,z));slab(.38,.16,2.14,0x4a2c28,x,2.72,-22.2)});
[-6,0,6].forEach(x=>slab(1.8,1.42,.3,0xd8a48a,x,3.5,-20));[-3,3].forEach(x=>slab(.3,1.42,2,0xd8a48a,x,3.5,-22.2));
slab(18.6,.2,8.6,0x7a3f3a,0,4.45,-24).castShadow=false;
[-6,0,6].forEach(x=>[-1.3,1.3].forEach(dx=>[-23.95,-25.55].forEach(z=>bp.push([x+dx,z,3.14159,1]))));
bp.forEach(([x,z,ry,one])=>{const w=one?1:1.8;const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
  add(g,box(w,.08,.55),0x9a633c,0,.42,0);add(g,box(w,.45,.08),0x9a633c,0,.85,-.36);
  [-w/2+.08,w/2-.08].forEach(dx=>{add(g,box(.08,.42,.5),0x2b2b30,dx,.2,0);add(g,box(.08,.7,.08),0x2b2b30,dx,.7,-.36)})});
const seated=[null,null];
function spot(b,off){const [x,z,ry]=bp[b];return new THREE.Vector3(x+Math.cos(ry)*off-Math.sin(ry)*.1,0,z-Math.sin(ry)*off-Math.cos(ry)*.1)}
const nearBench=()=>{let best=-1,d=1.3;bp.forEach(([x,z],i)=>{const n=Math.hypot(who[cur].position.x-x,who[cur].position.z-z);if(n<d){d=n;best=i}});return best};
function stand(i){const s=seated[i];if(!s)return;const ry=bp[s.b][2],p=who[i];p.position.x+=Math.sin(ry)*.7;p.position.z+=Math.cos(ry)*.7;p.position.y=0;seated[i]=null}
function toggleSit(){
  if(cut||(!seated[cur]&&A.position.distanceTo(S.position)>3.5))return;
  if(hug)return;if(seated[cur])return stand(cur);
  let b=nearBench();if(b<0){let d=15;bp.forEach(([x,z],i)=>{const n=Math.hypot(who[cur].position.x-x,who[cur].position.z-z);if(n<d){d=n;b=i}})}if(drive||b<0){$('msg').textContent=drive?'Exit the car to sit':'No bench nearby';return}const o=seated[1-cur];
  const off=(bp[b][3]?[0]:[-.42,.42]).filter(v=>!o||o.b!==b||o.off!==v).sort((a,c)=>spot(b,a).distanceTo(who[cur].position)-spot(b,c).distanceTo(who[cur].position))[0];
  if(off===undefined)return;
  jumpT[cur]=waveT[cur]=0;seated[cur]={b,off};
}
$('sit').onclick=toggleSit;addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.repeat)toggleSit()});
function sitStep(move){
  if(move)stand(cur);
  $('sit').hidden=!!cut||(!seated[cur]&&(!!drive||A.position.distanceTo(S.position)>3.5||nearBench()<0));$('sit').textContent=seated[cur]?'Stand':'Sit';
  who.forEach((p,i)=>{const s=seated[i];if(!s)return;const q=spot(s.b,s.off);
    p.position.set(q.x,.55-p.scale.y,q.z);p.rotation.set(0,bp[s.b][2],0);
    p.userData.legs.forEach(l=>{l.rotation.x=-1.57;l.userData.k.rotation.x=1.57});
    if(waveT[i]<=0)p.userData.arms.forEach((a,j)=>{a.rotation.set(-.45,0,(j?-1:1)*.05);a.userData.k.rotation.set(-.6,0,0)});
  });
}
const slots=[1,3],inv=[[],[]];
function showInv(){$('inv').innerHTML='<div>'+names[cur]+'’s bag</div>'+Array.from({length:slots[cur]},(_,i)=>'<span>'+(inv[cur][i]||'')+'</span>').join('')}
const book=new THREE.Group();book.position.set(0,1.4,-31);scene.add(book);
add(book,box(.5,.66,.1),0x2f5fa8,0,0,0);add(book,box(.46,.62,.11),0xfff6e0,.04,0,0);add(book,box(.5,.66,.02),0x2f5fa8,0,0,.065);add(book,box(.28,.14,.01),0xffd45c,0,.12,.08);
const halo=new THREE.Mesh(new THREE.TorusGeometry(.55,.02,8,40),new THREE.MeshBasicMaterial({color:0xffe27a}));halo.rotation.x=1.57;halo.position.set(0,.55,-31);scene.add(halo);
let taken=false;
const nearBook=()=>!taken&&Math.hypot(who[cur].position.x,who[cur].position.z+31)<1.8;
function collect(){if(!nearBook())return;
  if(inv[cur].length>=slots[cur]){$('msg').textContent=names[cur]+'’s bag is full';return}
  inv[cur].push('📘<small>Notebook</small>');taken=true;book.visible=halo.visible=false;$('msg').textContent=names[cur]+' collected the notebook';showInv()}
$('take').onclick=collect;addEventListener('keydown',e=>{if(e.code==='KeyG')collect()});
function itemStep(t){$('take').hidden=!nearBook();book.rotation.y=t*.0015;book.position.y=1.4+Math.sin(t*.003)*.18}
const teachers=[-6,0,6].map((x,i)=>{const girl=i!==1,p=person(girl),from=girl?0xcf7f92:0x222a4c,drop=[];
  p.traverse(m=>{if(!m.isMesh)return;if(m.material.type==='MeshBasicMaterial')drop.push(m);else if(m.material.color.getHex()===from)m.material.color.setHex([0x8a2f45,0x3b4a3f,0x6a4a8a][i])});
  drop.forEach(m=>m.parent.remove(m));p.position.set(x,0,-27.15);return p});
let hug=null;
const hc=document.createElement('canvas');hc.width=hc.height=64;{const x=hc.getContext('2d');x.font='52px serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ff4f7b';x.fillText('\u2665',32,34)}
const heart=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(hc),transparent:true}));heart.scale.set(.4,.4,1);heart.visible=false;scene.add(heart);
function startHug(){
  if(cut||hug||A.position.distanceTo(S.position)>1.8)return;if(drive){$('msg').textContent='Exit the car to hug';return}stand(0);stand(1);
  if(A.position.distanceTo(S.position)>1.8){const me=who[cur].position;who[1-cur].position.set(me.x+.9,0,me.z);collide(who[1-cur].position)}
  const a=A.position.clone().setY(0),b=S.position.clone().setY(0),d=b.clone().sub(a);if(d.lengthSq()<.001)d.set(1,0,0);d.normalize();
  const mid=a.clone().add(b).multiplyScalar(.5),side=new THREE.Vector3(d.z,0,-d.x).multiplyScalar(.07),h=Math.atan2(d.x,d.z);
  jumpT[0]=jumpT[1]=waveT[0]=waveT[1]=0;
  hug={e:0,from:[a,b],to:[mid.clone().addScaledVector(d,-.17).add(side),mid.clone().addScaledVector(d,.17).sub(side)],face:[h,h+Math.PI]};
}
$('hug').onclick=startHug;addEventListener('keydown',e=>{if(e.code==='KeyH')startHug()});
function hugStep(dt){
  $('hug').hidden=!!cut||!!hug||!!drive||A.position.distanceTo(S.position)>1.8;
  if(!hug)return;
  hug.e+=dt;const k=Math.max(0,Math.min(1,hug.e/.6,(3.6-hug.e)/.6));
  who.forEach((p,i)=>{
    p.position.lerpVectors(hug.from[i],hug.to[i],k);p.rotation.y=hug.face[i];p.rotation.x=0;
    p.userData.legs.forEach(l=>{l.rotation.x=0;l.userData.k.rotation.x=0});
    p.userData.arms.forEach((a,j)=>{const s=j?1:-1;a.rotation.set(-1.35*k,0,s*(.09-.45*k));a.userData.k.rotation.set(-.2*k,0,-s*1.1*k)});
  });
  heart.visible=k>.9;heart.position.copy(hug.to[0]).add(hug.to[1]).multiplyScalar(.5);heart.position.y=2.25+Math.sin(hug.e*4)*.08;
  if(hug.e>=3.6){hug=null;heart.visible=false}
}
function extras(t,dt,move,fast){
  gm.uniforms.t.value=t/1000;gm.uniforms.c.value.copy(who[cur].position);stroll(dt);
  const p=who[cur].position;
  for(let i=0;i<220;i++){const s=t/1000;
    o3.position.set(p.x+((rnd(i)*30+s*.6-p.x)%30+30)%30-15,5-((s*(.35+rnd(i+2)*.4)+rnd(i+3)*5)%5),p.z+((rnd(i+1)*30-p.z)%30+30)%30-15+Math.sin(s+i)*.4);
    o3.rotation.set(s*2+i,s+i,i);o3.scale.setScalar(1);o3.updateMatrix();petals.setMatrixAt(i,o3.matrix)}
  petals.instanceMatrix.needsUpdate=true;
  crowns.forEach((g,i)=>g.rotation.z=Math.sin(t*.001+i)*.015);
  who.forEach((c,i)=>{
    if(jumpT[i]){jumpT[i]+=dt*1.6;if(jumpT[i]>=1)jumpT[i]=0}
    const h=Math.sin(Math.PI*jumpT[i]);c.position.y=h*.7+bob[i];
    c.rotation.order='YXZ';c.rotation.x=lean[i];c.rotation.z=sway[i];
    const u=c.userData,idle=Math.sin(t*.002+i*2)*.03;
    u.legs.forEach(l=>{if(h){l.rotation.x=-h*.5;l.userData.k.rotation.x=h}});
    u.arms.forEach((a,j)=>{const s=j?1:-1;a.rotation.z=s*(.09+idle+h*.6)});
    if(waveT[i]>0){waveT[i]-=dt;const a=u.arms[1];a.rotation.set(0,0,2.5);a.userData.k.rotation.set(0,0,Math.sin(t*.012)*.6)}else u.arms.forEach(a=>a.userData.k.rotation.z=0);
  });
  teachers.forEach((p,i)=>{const a=p.userData.arms[1],w=Math.sin(t*.002+i*2);a.rotation.set(-.7-w*.25,0,.2);a.userData.k.rotation.x=-.8+w*.3;p.rotation.y=Math.sin(t*.0006+i)*.35});
  who.forEach(c=>collide(c.position));sitStep(move);itemStep(t);hugStep(dt);
  world(t,dt);
  storyStep(t,dt);lightStep(t);moveStep(t,dt);speedStep(t,dt);impactStep(dt);villageStep(t,dt);hauntStep(t);mapStep(t);coupleStep(dt);callStep(dt);docsStep(t,dt);lampStep();chocoStep(t,dt);beachStep(t);waves(t);homeStep(t,dt);gpsStep(t);seaStep(t);
  const turn=Math.abs(yaw-lastYaw);lastYaw=yaw;
  return blur?Math.pow(Math.max(move?(fast?.55:.25):0,Math.min(.6,turn*15)),dt*60):0;
}
function draw(k){
  if(!$('menu').hidden)return;
  phoneStep();
  if(MOB){if(!mapEl.hidden)return;r.setRenderTarget(null);r.render(scene,cam);if(scene.fog.far>150){scene.fog.far=150;scene.fog.near=Math.min(scene.fog.near,55)}return}
  if(!blur){r.getDrawingBufferSize(bs);if(now.width!==bs.x||now.height!==bs.y)now.setSize(bs.x,bs.y);r.setRenderTarget(now);r.render(scene,cam);pm.uniforms.a.value=pm.uniforms.b.value=now.texture;pm.uniforms.k.value=0;pm.uniforms.gr.value=set.cine?1:0;pm.uniforms.rad.value=radial;pm.uniforms.g4.value=set.iv?1:0;r.setRenderTarget(null);r.render(post,flat);pm.uniforms.gr.value=0;pm.uniforms.rad.value=0;pm.uniforms.g4.value=0;return}
  r.getDrawingBufferSize(bs);[now,acc,old].forEach(x=>{if(x.width!==bs.x||x.height!==bs.y){x.setSize(bs.x,bs.y);k=0}});
  r.setRenderTarget(now);r.render(scene,cam);
  pm.uniforms.a.value=now.texture;pm.uniforms.b.value=old.texture;pm.uniforms.k.value=k;r.setRenderTarget(acc);r.render(post,flat);
  pm.uniforms.a.value=acc.texture;pm.uniforms.k.value=0;pm.uniforms.gr.value=set.cine?1:0;pm.uniforms.rad.value=radial;pm.uniforms.g4.value=set.iv?1:0;r.setRenderTarget(null);r.render(post,flat);pm.uniforms.gr.value=0;pm.uniforms.rad.value=0;pm.uniforms.g4.value=0;
  [acc,old]=[old,acc];
}
const glow=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const lit=[],addM=(c)=>{const m=new THREE.MeshBasicMaterial({map:glow,color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});lit.push(m);return m};
const poolW=addM(0xffd590),beam=addM(0xfff0c0),haloM=new THREE.SpriteMaterial({map:glow,color:0xffd590,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});lit.push(haloM);
const basic=c=>new THREE.MeshBasicMaterial({color:c});
function put(g,geo,m,x,y,z){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o}
const W_R=[[0,12,68,8],[0,-45,68,8],[-30,-16.5,8,49],[30,-16.5,8,49]];
W_R.forEach(([x,z,w,d],i)=>{const h=.05+i*.002;slab(w,.02,d,0x3a3a40,x,h,z);const hor=w>d;for(let k=-(hor?w:d)/2+6;k<(hor?w:d)/2-5;k+=4)slab(hor?1.8:.18,.02,hor?.18:1.8,0xf4e27a,x+(hor?k:0),h+.015,z+(hor?0:k))});
const solid=(x,z,w,d,h,c)=>{slab(w,h,d,c,x,h/2,z);walls.push([x-w/2,x+w/2,z-d/2,z+d/2])};
const winG=new THREE.MeshBasicMaterial({color:0x6f93b5}),winD=winG.clone(),winP=new THREE.PlaneGeometry(1,1.1);
function block(x,z,w,d,h,c,face){solid(x,z,w,d,h,c);const trim=0xe9dfcc;slab(w+.3,.3,d+.3,trim,x,h+.1,z);slab(w+.15,.2,d+.15,trim,x,2.7,z);slab(w*.3,.8,d*.3,0x55555c,x,h+.6,z);slab(1.5,2.3,.12,0x3c2a22,x,1.15,z+face*(d/2+.04));slab(2.4,.15,.9,0x9c3b34,x,2.5,z+face*(d/2+.45));[-w/2,w/2].forEach(e=>slab(.35,h,.35,trim,x+e,h/2,z+face*d/2));
for(let y=3.8;y<h-1;y+=2.4)for(let k=-w/2+1.3;k<w/2-.8;k+=2.2){slab(1.25,1.34,.04,trim,x+k,y,z+face*d/2);slab(1.45,.12,.25,trim,x+k,y-.7,z+face*(d/2+.1));const m=new THREE.Mesh(winP,rnd(x+k+y*3)<.6?winG:winD);m.position.set(x+k,y,z+face*(d/2+.03));if(face<0)m.rotation.y=Math.PI;scene.add(m)}}
for(let i=0;i<8;i++){const x=-42+i*12;block(x,-57,9,8,7+rnd(i)*9,[0xb9755f,0x8fa3b8,0xd8c49a,0x9c8bb0][i%4],1);if(Math.abs(x)>25)block(x,27,9,8,6+rnd(i+5)*7,0xc9a27e,-1)}
[-30,-14,2].forEach((z,i)=>{[-1,1].forEach(s=>{solid(s*43,z,9,11,6+rnd(i+s+3)*8,s>0?0x7f9c8a:0xc28b77)})});
function sign(text,x,y,z){const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');g.fillStyle='#222a4c';g.fillRect(0,0,512,96);g.fillStyle='#fff';g.font='bold 46px Georgia';g.textAlign='center';g.fillText(text,256,64);const m=new THREE.Mesh(new THREE.PlaneGeometry(5,.95),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(x,y,z);m.rotation.y=Math.PI;scene.add(m)}
const HOUSES=[[-14,0x4a6fa5,'Ayushman’s home'],[14,0xd9728a,'Sanchita’s home']];
HOUSES.forEach(([x,c,n])=>{solid(x,26,8,7,3.6,c);const roof=add(scene,new THREE.ConeGeometry(6,2.4,4),0x6b3028,x,4.8,26);roof.rotation.y=Math.PI/4;slab(1.4,2.4,.1,0x4a2c1c,x,1.2,22.45);sign(n,x,3,22.4)});
solid(0,30,11,.4,3.4,0xe0b07a);slab(11.4,.25,9,0xb8432f,0,3.6,26);[-5.3,5.3].forEach(x=>solid(x,22,.3,.3,3.6,0x6b3028));sign('HEARTS DINER',0,4.2,21.5);
slab(11,.06,8.4,0xb98a62,0,.04,26);for(let i=0;i<14;i++)slab(.8,.12,1.1,i%2?0xf6efe2:0xc0362c,-5.2+i*.8,3.4,21.6);
slab(6,1.1,.8,0x6b3a28,0,.55,29);slab(6.2,.1,1,0xf2ead8,0,1.15,29);slab(2.2,1.2,.06,0x1f3b30,-3.6,2.2,29.76);slab(2.2,1.2,.06,0x1f3b30,3.6,2.2,29.76);
[[-3,24.5],[0,27],[3,24.5]].forEach(([x,z])=>{[-1,1].forEach(k=>{slab(.55,.08,.55,0xc0362c,x+k*.95,.55,z);slab(.08,.6,.55,0xc0362c,x+k*1.22,.88,z);slab(.12,.55,.12,0x333333,x+k*.95,.27,z)});
slab(.03,.9,.03,0x333333,x,3.05,z);put(scene,ball(.16),basic(0xffdc96),x,2.55,z);const h=new THREE.Sprite(haloM);h.position.set(x,2.55,z);h.scale.set(1.7,1.7,1);scene.add(h)});
const lamps=[];[-24,-12,0,12,24].forEach(x=>lamps.push([x,7.4],[x,-40.4]));[-34.6,34.6].forEach(x=>[-34,-22,-10,2].forEach(z=>lamps.push([x,z])));
lamps.forEach(([x,z])=>{slab(.14,4.4,.14,0x2b2b33,x,2.2,z);put(scene,ball(.2),basic(0xffe8b0),x,4.5,z);const h=new THREE.Sprite(haloM);h.position.set(x,4.5,z);h.scale.set(2.6,2.6,1);scene.add(h);put(scene,new THREE.PlaneGeometry(8,8),poolW,x,.11,z).rotation.x=-Math.PI/2});
const TABLES=[[-3,24.5],[0,27],[3,24.5]];TABLES.forEach(([x,z])=>{slab(1.3,.1,1.3,0xf2ead8,x,.85,z);slab(.15,.85,.15,0x444444,x,.42,z);add(scene,tube(.28,.2,.08),0xffffff,x,.95,z);add(scene,ball(.13),0xd9772f,x,1.03,z,1,.6,1)});
let CT;function carTex(){if(CT)return CT;const phong=(map,o={})=>new THREE.MeshPhongMaterial({map,...o});
const flake=canvasTex(128,g=>{g.fillStyle='#eee';g.fillRect(0,0,128,128);for(let i=0;i<900;i++){g.fillStyle=i%2?'#fff':'#d2d2d2';g.fillRect(rnd(i)*128,rnd(i+.5)*128,2,2)}});flake.repeat.set(1.5,1.5);
const tread=canvasTex(128,g=>{g.fillStyle='#202024';g.fillRect(0,0,128,128);g.fillStyle='#08080a';for(let i=0;i<16;i++){g.fillRect(i*8,20,3,88)}g.fillRect(0,62,128,4)});
const rim=canvasTex(128,g=>{g.fillStyle='#15151a';g.beginPath();g.arc(64,64,64,0,7);g.fill();g.strokeStyle='#d9dee4';g.lineWidth=9;g.beginPath();g.arc(64,64,54,0,7);for(let i=0;i<5;i++){g.moveTo(64,64);g.lineTo(64+Math.cos(i*1.257)*54,64+Math.sin(i*1.257)*54)}g.stroke();g.fillStyle='#9aa1a8';g.beginPath();g.arc(64,64,13,0,7);g.fill()});
const plate=canvasTex(128,g=>{g.fillStyle='#f7f7f2';g.fillRect(0,32,128,64);g.fillStyle='#111';g.font='bold 30px system-ui';g.textAlign='center';g.fillText('OS 2428',64,75)});
const grille=canvasTex(128,g=>{g.fillStyle='#0c0c0e';g.fillRect(0,0,128,128);g.fillStyle='#8d949c';for(let y=8;y<128;y+=22)g.fillRect(4,y,120,6)});
return CT={flake,tyre:phong(tread),rim:phong(rim,{shininess:90,transparent:false}),plate:new THREE.MeshBasicMaterial({map:plate,transparent:true}),grille:phong(grille)}}
function car(c,open){const T=carTex();const g=new THREE.Group(),paint=new THREE.MeshStandardMaterial({color:c,map:T.flake,roughness:.28,metalness:.45}),chrome=new THREE.MeshStandardMaterial({color:0xcfd4da,roughness:.25,metalness:.7}),dark=mat(0x17171a),glass=new THREE.MeshStandardMaterial({color:0x8fc4e8,transparent:true,opacity:.35,roughness:.1,side:THREE.DoubleSide});
const sh=new THREE.Shape();sh.moveTo(-1.8,.45);[[-1.45,.38],[1.45,.38],[1.85,.5],[1.88,.75],[1.65,.92],[.75,1.03],[.6,.72],[-.95,.72],[-1.15,1.04],[-1.82,.96],[-1.88,.65]].forEach(a=>sh.lineTo(...a));
const b=put(g,new THREE.ExtrudeGeometry(sh,{depth:1.7,bevelEnabled:true,bevelSize:.07,bevelThickness:.09,bevelSegments:3}),paint,.85,0,0);b.rotation.y=-Math.PI/2;b.castShadow=true;
const leather=new THREE.MeshStandardMaterial({color:0xb07a4c,roughness:.6}),wood=mat(0x4a2e1e);
[-.9,.9].forEach(x=>{put(g,box(.1,.36,1.65),paint,x,.9,-.18);put(g,box(.12,.04,1.65),chrome,x,1.09,-.18);put(g,box(.03,.04,.22),chrome,x*1.07,.96,-.35)});
put(g,box(1.66,.02,1.55),dark,0,.8,-.18);put(g,box(1.66,.26,.24),dark,0,.98,.58);put(g,box(1.66,.04,.05),wood,0,1.1,.47);
[-.15,0,.15].forEach(x=>put(g,box(.09,.06,.02),basic(x?0x66d9ff:0xffc14d),x,1.02,.455));
const wheel=put(g,new THREE.TorusGeometry(.19,.028,10,28),dark,.45,1.15,.34);wheel.rotation.x=-.35;put(g,box(.36,.03,.03),chrome,.45,1.15,.34);
put(g,box(.16,.1,.7),dark,0,.86,0);put(g,tube(.02,.02,.2),chrome,0,.99,.1);put(g,ball(.045),wood,0,1.1,.1);
[-.45,.45].forEach(x=>{put(g,box(.6,.1,.55),leather,x,.83,-.28);put(g,box(.6,.7,.14),leather,x,1.18,-.66).rotation.x=-.12;put(g,box(.32,.2,.1),leather,x,1.62,-.72);[-.15,.15].forEach(d=>put(g,box(.02,.6,.02),wood,x+d,1.18,-.575).rotation.x=-.12)});
put(g,box(.3,.08,.04),chrome,0,1.55,.53);
put(g,box(1.62,.55,.05),glass,0,1.34,.62).rotation.x=-.55;[-.83,.83].forEach(x=>put(g,box(.06,.66,.06),chrome,x,1.34,.62).rotation.x=-.55);
if(!open){put(g,box(1.62,.09,1.25),paint,0,1.85,-.2);put(g,box(1.6,.8,.05),glass,0,1.45,-.95).rotation.x=.3;[-.8,.8].forEach(x=>{put(g,box(.04,.72,1.1),glass,x,1.44,-.22);put(g,box(.07,.8,.09),paint,x,1.44,-.22)})}
[-1,1].forEach(s=>{[-1.18,1.18].forEach(z=>{const w=new THREE.Group();w.position.set(s*.95,.42,z);w.rotation.order='YXZ';w.userData={front:z>0,key:s+','+z};g.add(w);(g.userData.wheels||(g.userData.wheels=[])).push(w);[[tube(.42,.42,.3),T.tyre,.95],[tube(.25,.25,.33),chrome,.96],[tube(.07,.07,.36),dark,.97]].forEach(([q,m,x])=>put(w,q,m,s*(x-.95),0,0).rotation.z=Math.PI/2)});
put(g,box(.22,.13,.1),paint,s*1.02,1.13,.72);put(g,box(.02,.02,2.3),chrome,s*.95,.8,0);
put(g,box(.4,.17,.06),basic(0xfff6d0),s*.6,.72,1.96);put(g,box(.4,.14,.06),basic(0xff2a2a),s*.6,.75,-1.97);
const h=new THREE.Sprite(haloM);h.position.set(s*.6,.72,2.05);h.scale.set(.9,.9,1);g.add(h)});
[-1,1].forEach(s=>{[-1.18,1.18].forEach(z=>put(g.userData.wheels.find(w=>w.userData.key===s+','+z),new THREE.CircleGeometry(.26,24),T.rim,s*.21,0,0).rotation.y=s*Math.PI/2);
[-.62,.45].forEach(z=>put(g,box(.012,.5,.018),dark,s*.945,.76,z));put(g,box(.05,.12,3.2),dark,s*.93,.45,0)});
put(g,box(1.1,.24,.04),T.grille,0,.66,1.975);
[1,-1].forEach(k=>{const m=put(g,new THREE.PlaneGeometry(.55,.55),T.plate,0,.5,k*2.03);if(k<0)m.rotation.y=Math.PI});
[1.95,-1.95].forEach(z=>put(g,box(1.86,.14,.14),chrome,0,.48,z));put(g,box(.7,.2,.05),dark,0,.66,1.96);
put(g,new THREE.PlaneGeometry(3.4,7),beam,0,.1,5).rotation.x=-Math.PI/2;scene.add(g);return g}
let mine=car(0xc0283c,true);mine.position.set(6,0,10);mine.rotation.y=Math.PI/2;
const path=[[-31.8,13.8],[31.8,13.8],[31.8,-46.8],[-31.8,-46.8]];
const traffic=[0x2f6fb0,0xe0b44c,0xeeeeee,0x46704a,0x7a5aa6].map((c,i)=>{const g=car(c),j=i%4,a=path[j],b=path[(j+1)%4],f=.2+i*.13;g.position.set(a[0]+(b[0]-a[0])*f,0,a[1]+(b[1]-a[1])*f);const d=add(g,ball(.24),0xc58a64,.4,1.45,0);add(g,box(.55,.55,.3),0x333a55,.4,1.05,0);return {g,n:(j+1)%4}});
const tint={A:[],S:[]};A.traverse(o=>{if(o.isMesh&&o.material.color.getHex()===0x241a16)tint.A.push(o)});S.traverse(o=>{if(o.isMesh&&o.material.map&&o.material.map.repeat.x===26)tint.S.push(o)});
const COL=['#b01824','#1f5fbf','#2e8b57','#7b3fa0','#e08a1e','#17171c'],picked=[0,0];
function outfit(){const i=cur;picked[i]=(picked[i]+1)%COL.length;const c=COL[picked[i]];
if(!i)tint.A.forEach(o=>{o.material.map=null;o.material.color.set(c);o.material.needsUpdate=true});else{tint.S.forEach(o=>o.material.color.set(0xffffff));const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d');x.fillStyle='#f1e4da';x.fillRect(0,0,32,32);x.globalAlpha=.62;x.fillStyle=c;x.fillRect(0,0,16,32);x.fillRect(0,0,32,16);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(26,16);tint.S.forEach(o=>o.material.map=t)}
$('msg').textContent='New outfit colour'}
let drive=null,speed=0,shake=0,eat=0,clock=30,weather=0,wTime=0,dragged=0;
const near=(x,z,d)=>Math.hypot(who[cur].position.x-x,who[cur].position.z-z)<d;
function action(){if(drive){if(Math.abs(speed)>2)return;const h=mine.rotation.y;drive.forEach((i,n)=>{const p=who[i],s=n?-1.9:1.9;p.position.set(mine.position.x+Math.cos(h)*s,0,mine.position.z-Math.sin(h)*s);seated[i]=null});drive=null;speed=0;return}
if(near(mine.position.x,mine.position.z,3.2)){stand(0);stand(1);drive=[cur];if(who[1-cur].position.distanceTo(mine.position)<6)drive.push(1-cur);$('msg').textContent=drive.length>1?'Both are in the car':names[cur]+' is driving'}
else if(HOUSES.some(h=>near(h[0],22,2.5))){outfit();if(near(HOUSES[cur][0],22,2.5))dressed[cur]=true}else if(TABLES.some(t=>near(t[0],t[1],2))){eat=3;const two=A.position.distanceTo(S.position)<4;diners=two?[0,1]:[cur];if(two&&stage===5)ate=true;$('msg').textContent=two?'Enjoying the meal together':stage===5?'Bring your partner to the table':'Yum, enjoying the meal'}else{const q=PLACES.find(o=>near(o.x,o.z,o.r||3));if(q)$('msg').textContent=q.fn()}}
$('act').onclick=action;addEventListener('keydown',e=>{if(e.code==='KeyR'&&!e.repeat)action()});
const NAMES=['Clear','Rain','Fog'];
const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(Array.from({length:6000},(_,i)=>rnd(i)*30-(i%3===1?0:15)),3));
const rain=new THREE.Points(rg,new THREE.PointsMaterial({color:0xbfd6ff,size:.09}));rain.frustumCulled=false;scene.add(rain);
const hemi=scene.children.find(o=>o.isHemisphereLight),lamp=new THREE.PointLight(0xffe2b0,0,14);scene.add(lamp);
function bump(){if(shake<=0)$('msg').textContent='Crash!';shake=.35}
const hits=(x,z,R)=>walls.some(([a,b,c,d])=>x>a-R&&x<b+R&&z>c-R&&z<d+R)||crowns.some(g=>Math.hypot(x-g.position.x,z-g.position.z)<R+.2*g.scale.x)||(typeof TR!=='undefined'&&TR&&TR.some(([a,b,r_])=>Math.hypot(x-a,z-b)<R+r_));
function world(t,dt){
const p=who[cur].position;
if(drive){const k=(a,b)=>keys[a]||keys[b]?1:0,gas=k('KeyW','ArrowUp')-k('KeyS','ArrowDown')-jy,turn=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft')+jx;
drivePhys(gas,turn,dt);
const h=mine.rotation.y,x=mine.position.x+Math.sin(moveH)*speed*dt,z=mine.position.z+Math.cos(moveH)*speed*dt,f=speed<0?-1.4:1.4,fx=x+Math.sin(h)*f,fz=z+Math.cos(h)*f;
if(hits(fx,fz,.8)||traffic.some(c=>Math.hypot(c.g.position.x-fx,c.g.position.z-fz)<1.9)){if(Math.abs(speed)>17)crashV=Math.sign(speed)*Math.min(10,Math.abs(speed));if(Math.abs(speed)>1)bump();speed*=-.3}else mine.position.set(Math.max(-260,Math.min(260,x)),0,Math.max(-260,Math.min(260,z)));
drive.forEach((i,n)=>{const q=who[i],on2=mine===bike,s=on2?0:n?-.45:.45,back=on2?(n?.55:.08):.3;q.position.set(mine.position.x+Math.cos(h)*s-Math.sin(h)*back,(on2?1.02:.9)-q.scale.y,mine.position.z-Math.sin(h)*s-Math.cos(h)*back);q.rotation.set(0,h,0);q.userData.legs.forEach(l=>{l.rotation.x=-1.57;l.userData.k.rotation.x=1.3});q.userData.arms.forEach(a=>{a.rotation.set(n?-.3:-1.1,0,0);a.userData.k.rotation.set(-.4,0,0)})});
if(performance.now()-dragged>2000){const d=h+Math.PI-yaw;yaw+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*3)}}
else{speed=0;who.forEach(q=>{crowns.forEach(g=>{const dx=q.position.x-g.position.x,dz=q.position.z-g.position.z,d=Math.hypot(dx,dz),m=.3+.2*g.scale.x;if(d<m&&d>0){q.position.x=g.position.x+dx/d*m;q.position.z=g.position.z+dz/d*m}});
[mine,...traffic.map(c=>c.g)].forEach(c=>{const dx=q.position.x-c.position.x,dz=q.position.z-c.position.z,d=Math.hypot(dx,dz);if(d<1.7&&d>0){q.position.x=c.position.x+dx/d*1.7;q.position.z=c.position.z+dz/d*1.7;if(c!==mine)bump()}})})}
traffic.forEach(c=>{const g=c.g,[tx,tz]=(c.path||path)[c.n],dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz);if(d<.4){c.n=(c.n+1)%4;return}const fx=g.position.x+dx/d*3,fz=g.position.z+dz/d*3;
if([mine,who[0],who[1],...traffic.filter(o=>o!==c).map(o=>o.g),...peds.map(o=>o.g)].some(o=>Math.hypot(o.position.x-fx,o.position.z-fz)<2.2))return;if(redAhead(g,dx/d,dz/d))return;g.position.x+=dx/d*Math.min(d,6*dt);g.position.z+=dz/d*Math.min(d,6*dt);g.rotation.y=Math.atan2(dx,dz)});
if(eat>0){eat-=dt;diners.forEach(i=>{const a=who[i].userData.arms[1];a.rotation.set(-.8,0,-.25);a.userData.k.rotation.set(-1.6-Math.sin(t*.008+i)*.4,0,0)})}
clock+=dt/6;wTime+=dt;if(wTime>240){weather=(weather+1)%3;wTime=0}
const day=Math.max(0,Math.min(1,.5+Math.sin(clock/240*6.283)*1.4)),wet=weather?1:0;
hemi.intensity=.6+day*.25-wet*.1;const dark=1-day;lit.forEach(m=>m.opacity=m===beam?dark*.55:dark*.8);winG.color.set(0x6f93b5).lerp(new THREE.Color(0xffd27a),dark);winD.color.set(0x5d7f9e).multiplyScalar(.35+day*.65);sun.intensity=.15+day*(wet?.1:.55);lamp.intensity=(1-day)*1.2;lamp.position.set(p.x,3,p.z);
sky.material.uniforms.n.value=1-day;sky.material.uniforms.w.value=wet;gm.uniforms.d.value=.55+day*.45;
scene.fog.color.set(0x243359).lerp(new THREE.Color(wet?0x9aa3ad:0xb8d8f2),day).lerp(new THREE.Color(0xf09468),wet?0:Math.max(0,1-Math.abs(day-.5)*2));scene.fog.near=weather===2?10:90;scene.fog.far=weather===2?70:460;farM.emissiveIntensity=(1-day)*.9;
life(t,dt);pm.uniforms.warm.value=day*Math.max(0,1-Math.abs(sunDir.y-.35)*2.5);sunStep(p,day,wet);paints.forEach(m=>m.envMapIntensity=.15+day*.95);shine(t,day,wet);rain.visible=weather===1;rain.position.set(p.x,14-(t*.018)%15,p.z);
if(shake>0){shake-=dt;cam.position.x+=(Math.random()-.5)*shake*.5;cam.position.y+=(Math.random()-.5)*shake*.5}
const a=$('act');let label=drive?'Exit car':near(mine.position.x,mine.position.z,3.2)?'Drive':HOUSES.some(h=>near(h[0],22,2.5))?'Change outfit':TABLES.some(q=>near(q[0],q[1],2))?'Eat':(PLACES.find(o=>near(o.x,o.z,o.r||3))||{}).label||'';
a.hidden=!label;a.textContent=label;$('both').hidden=(drive&&drive.length>1)||!bothNear();if(drive)['take'].forEach(i=>$(i).hidden=true)}
{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#dcdcdc';g.fillRect(0,0,256,256);
for(let i=0;i<2600;i++){g.fillStyle=['#ffffff','#b4a58c','#8f9a80','#f3ecd0'][i%4];g.globalAlpha=.25+rnd(i)*.5;g.beginPath();g.arc(rnd(i+.2)*256,rnd(i+.4)*256,.6+rnd(i+.6)*(i%40?2:9),0,7);g.fill()}
const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(180,180);floor.material.map=t;floor.material.needsUpdate=true}
const stones=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true}),1400);scene.add(stones);
{let n=0;const o=new THREE.Object3D(),c=new THREE.Color();for(let i=0;n<1400&&i<9000;i++){const x=rnd(i+.11)*130-65,z=rnd(i+.53)*110-70;
if(Math.abs(z-12)<4.6||Math.abs(z+45)<4.6||Math.abs(Math.abs(x)-30)<4.6||z>20||z<-51||(Math.abs(x)<10&&z<-19&&z>-29))continue;
const r=.04+Math.pow(rnd(i+.7),4)*.28;o.position.set(x,r*.25,z);o.rotation.set(rnd(i)*3,rnd(i+1)*3,0);o.scale.set(r,r*.6,r*.85);o.updateMatrix();stones.setMatrixAt(n,o.matrix);stones.setColorAt(n,c.setHSL(.08,.1,.35+rnd(i+.9)*.3));n++}stones.count=n}
const bothNear=()=>[A,S].every(c=>Math.hypot(c.position.x-mine.position.x,c.position.z-mine.position.z)<5);
const together=()=>{if(!bothNear())return;if(!drive){stand(0);stand(1);drive=[cur,1-cur]}else if(drive.length<2){seated[1-cur]=null;drive.push(1-drive[0])}else return;$('msg').textContent='Both are in the car'};
$('both').onclick=together;addEventListener('keydown',e=>{if(e.code==='KeyT')together()});
sky.renderOrder=-1;
const OUT=[[0,70,188,8],[0,-100,188,8],[-90,-15,8,162],[90,-15,8,162],[-60,12,52,8],[60,12,52,8],[0,152,388,8],[0,-192,388,8],[-192,-20,8,348],[192,-20,8,348],[-142,12,92,8],[142,12,92,8],[0,112,8,72],[0,-146,8,84]];
OUT.forEach((r_,i)=>{const [x,z,w,d]=r_,h=.07+i*.003,hor=w>d;W_R.push(r_);slab(w,.02,d,0x3a3a40,x,h,z);for(let k=-(hor?w:d)/2+8;k<(hor?w:d)/2-6;k+=7)slab(hor?2.5:.2,.02,hor?.2:2.5,0xf4e27a,x+(hor?k:0),h+.015,z+(hor?0:k))});
const fc=document.createElement('canvas');fc.width=fc.height=128;const fx=fc.getContext('2d'),ec=document.createElement('canvas');ec.width=ec.height=128;const ex=ec.getContext('2d');fx.fillStyle='#fff';fx.fillRect(0,0,128,128);ex.fillStyle='#000';ex.fillRect(0,0,128,128);
for(let i=0;i<20;i++){const x=10+(i%4)*30,y=8+Math.floor(i/4)*24;fx.fillStyle='#46627e';fx.fillRect(x,y,17,15);if(rnd(i+7)<.55){ex.fillStyle='#ffd27a';ex.fillRect(x,y,17,15)}}
const farM=new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(fc),emissive:0xffffff,emissiveMap:new THREE.CanvasTexture(ec),emissiveIntensity:0});
const inRoad=(x,z,m)=>W_R.some(([a,b,w,d])=>Math.abs(x-a)<w/2+m&&Math.abs(z-b)<d/2+m);
function scatter(mesh,count,seed,margin,fit){const o=new THREE.Object3D(),c=new THREE.Color();let n=0;for(let i=0;n<count&&i<count*8;i++){const x=rnd(i+seed)*440-220,z=rnd(i+seed+.5)*390-215;if((Math.abs(x)<55&&z>-68&&z<66)||(Math.abs(Math.abs(x)-66)<9&&Math.abs(z-26)<9)||(Math.abs(Math.abs(x)-130)<22&&Math.abs(z-30)<20)||(Math.abs(x-45)<22&&Math.abs(z+145)<20)||(Math.abs(x-48)<10&&Math.abs(z-51)<10)||(z>152&&Math.abs(x)<108)||(z<-196&&Math.abs(x)<75)||(x>196&&z>-140&&z<-60)||inRoad(x,z,margin))continue;if(fit(o,c,x,z,i)===false)continue;o.updateMatrix();mesh.setMatrixAt(n,o.matrix);mesh.setColorAt(n,c);n++}mesh.count=n;mesh.frustumCulled=false;scene.add(mesh)}
const taken2=[];scatter(new THREE.InstancedMesh(box(1,1,1),farM,190),190,3,8,(o,c,x,z,i)=>{if(taken2.some(q=>Math.hypot(q[0]-x,q[1]-z)<13))return false;taken2.push([x,z]);const h=7+rnd(i+1)*16,w=6+rnd(i+2)*4;o.position.set(x,h/2,z);o.scale.set(w,h,w);c.setHSL(rnd(i+3),.25,.66);walls.push([x-w/2,x+w/2,z-w/2,z+w/2])});
const crownF=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshLambertMaterial({color:0xffffff}),1500),trunkF=new THREE.InstancedMesh(tube(.18,.28,2),mat(0x5a3a30),1500),spots=[];
scatter(crownF,1500,11,4,(o,c,x,z,i)=>{if(taken2.some(q=>Math.hypot(q[0]-x,q[1]-z)<8))return false;const s=.9+rnd(i)*1.1;spots.push([x,z,s]);o.position.set(x,2*s+.6,z);o.scale.set(1.3*s,1.2*s,1.3*s);c.setHSL(i%3?.28:.95,.45,i%3?.34:.72)});
{const o=new THREE.Object3D();spots.forEach(([x,z,s],i)=>{o.position.set(x,s,z);o.scale.setScalar(s);o.updateMatrix();trunkF.setMatrixAt(i,o.matrix)});trunkF.count=spots.length;trunkF.frustumCulled=false;scene.add(trunkF)}
for(let i=0;i<34;i++){const a=i/34*6.283,h=28+rnd(i+90)*38;add(scene,new THREE.ConeGeometry(34+rnd(i+91)*20,h,7),0x5e7488,Math.cos(a)*440,h/2-2,Math.sin(a)*440-15).castShadow=false}
r.shadowMap.type=THREE.PCFSoftShadowMap;
sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:1,far:140});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0004;sun.shadow.normalBias=.025;
scene.traverse(o=>{if(!o.isMesh||o===sky||o===floor||o===grass)return;const m=o.material;if(m.isMeshBasicMaterial||m.isShaderMaterial||m.transparent)return;
  const q=o.geometry.parameters||{};o.receiveShadow=true;o.castShadow=!(q.height<.1||q.width===18.6||o===crownF||o===trunkF)});
const sunDir=new THREE.Vector3(),sunCol=new THREE.Color(),sunFx=[[14,.9],[46,.28]].map(([size,op])=>{const h=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:0xffd9a0,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));h.scale.set(size,size,1);h.userData.op=op;scene.add(h);return h});
function sunStep(p,day,wet){const a=clock/240*6.283;sunDir.set(Math.cos(a)*.8,Math.max(.3,Math.sin(a)),-.55).normalize();
  sun.position.copy(p).addScaledVector(sunDir,60);sun.target.position.copy(p);
  sunCol.set(0xff9a55).lerp(new THREE.Color(0xfff4e0),Math.min(1,Math.max(0,(sunDir.y-.3)*1.8)));sun.color.set(0x9db4ff).lerp(sunCol,day);
  sun.intensity=.2+day*(wet?.15:.8);hemi.intensity=.52+day*(wet?.18:.14);
  sky.material.uniforms.sd.value.copy(sunDir);
  sunFx.forEach(h=>{h.position.copy(cam.position).addScaledVector(sunDir,85);h.material.opacity=h.userData.op*day*(wet?0:1)})}
function canvasTex(size,paint){const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const brick=canvasTex(256,g=>{g.fillStyle='#b9b4ae';g.fillRect(0,0,256,256);for(let row=0;row<16;row++)for(let k=-1;k<8;k++){const v=215+Math.floor(rnd(row*11+k)*40);g.fillStyle=`rgb(${v},${v-4},${v-9})`;g.fillRect(k*36+(row%2)*18,row*16,33,13)}});
const tar=canvasTex(512,g=>{g.fillStyle='#d0d0d0';g.fillRect(0,0,512,512);for(let i=0;i<9000;i++){const v=110+Math.floor(rnd(i)*145);g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(rnd(i+.3)*512,rnd(i+.6)*512,2+rnd(i+.8)*2,2)}g.strokeStyle='rgba(40,40,40,.55)';for(let i=0;i<14;i++){let x=rnd(i+40)*512,y=rnd(i+41)*512;g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){x+=rnd(i*9+k)*30-15;y+=rnd(i*7+k)*30-8;g.lineTo(x,y)}g.stroke()}});
const paving=canvasTex(256,g=>{g.fillStyle='#8d877e';g.fillRect(0,0,256,256);for(let i=0;i<64;i++){const v=170+Math.floor(rnd(i+5)*50);g.fillStyle=`rgb(${v},${v-6},${v-14})`;g.fillRect((i%8)*32+1,Math.floor(i/8)*32+1,30,30)}});
function tile(o,unit){const P=o.geometry.attributes.position,N=o.geometry.attributes.normal,U=o.geometry.attributes.uv,q=o.position;
  for(let i=0;i<P.count;i++){const x=P.getX(i)+q.x,y=P.getY(i)+q.y,z=P.getZ(i)+q.z,up=Math.abs(N.getY(i))>.5,side=Math.abs(N.getX(i))>.5;U.setXY(i,(side?z:x)/unit,(up?z:y)/unit)}U.needsUpdate=true}
const envRT=new THREE.WebGLCubeRenderTarget(128),envCam=new THREE.CubeCamera(1,200,envRT),envScene=new THREE.Scene();envScene.add(new THREE.Mesh(sky.geometry,sky.material));
const env=envRT.texture,walled=[0xb9755f,0x8fa3b8,0xd8c49a,0x9c8bb0,0xc9a27e,0x7f9c8a,0xc28b77,0x4a6fa5,0xd9728a,0xd8a48a,0xe0b07a],roads=[],shiny=[];
scene.traverse(o=>{if(!o.isMesh)return;const m=o.material,c=m.color&&m.color.getHex(),q=o.geometry.parameters||{};
  if(o.geometry.type==='BoxGeometry'&&walled.includes(c)&&q.height>=1){tile(o,4);m.map=brick;m.needsUpdate=true}
  else if(o.geometry.type==='BoxGeometry'&&c===0x3a3a40){tile(o,7);o.material=new THREE.MeshPhongMaterial({color:0x55555e,map:tar,envMap:env,combine:THREE.MixOperation,reflectivity:.04,shininess:30,specular:0x222222});o.receiveShadow=true;roads.push(o.material)}
  else if(m.metalness>.4){o.material=new THREE.MeshPhongMaterial({color:m.color,map:m.map,envMap:env,combine:THREE.MixOperation,reflectivity:.28,shininess:120,specular:0xffffff})}
  else if(m.opacity<.5&&m.isMeshStandardMaterial){o.material=new THREE.MeshPhongMaterial({color:m.color,transparent:true,opacity:.45,envMap:env,combine:THREE.MixOperation,reflectivity:.7,shininess:160,specular:0xffffff,side:THREE.DoubleSide})}});
[winG,winD].forEach(m=>{m.envMap=env;m.combine=THREE.MixOperation;m.reflectivity=.45;m.needsUpdate=true});
W_R.forEach(([x,z,w,d])=>{const hor=w>d,walk=slab(hor?w:w+2.6,.02,hor?d+2.6:d,0xffffff,x,.032,z);tile(walk,3);walk.material.map=paving;
  [-1,1].forEach(k=>slab(hor?w-8:.12,.01,hor?.12:d-8,0xe8e8e8,x+(hor?0:k*(w/2-.35)),.105,z+(hor?k*(d/2-.35):0)))});
{const P=[],N=[],C=[];[[0,0,0,.8],[.6,-.15,.2,.55],[-.6,-.1,-.15,.6],[.1,.5,-.2,.55],[-.15,-.05,.62,.5],[.2,0,-.65,.5]].forEach(([x,y,z,rad],n)=>{const g=new THREE.IcosahedronGeometry(rad,1),a=g.attributes.position;
  for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i),k=1+.22*Math.sin(X*13+n)*Math.sin(Y*11)*Math.sin(Z*12+n);P.push(X*k+x,Y*k+y,Z*k+z);N.push(X/rad,Y/rad,Z/rad);const v=Math.max(.45,Math.min(1,.78+(Y+y)*.3));C.push(v,v,v)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));crownF.geometry=g;crownF.material.vertexColors=true;crownF.material.needsUpdate=true}
const glare=document.createElement('div');glare.style.cssText='position:fixed;inset:0;pointer-events:none;mix-blend-mode:screen;opacity:0';$('map').before(glare);
const sv=new THREE.Vector3(),fwd=new THREE.Vector3();let envAt=-1e9;
function shine(t,day,wet){
  if(t-envAt>8000){envAt=t;envCam.update(r,envScene)}
  roads.forEach(m=>{m.reflectivity=wet&&weather===1?.4:.04;m.shininess=weather===1?120:30;m.roughness=weather===1?.32:.86});
  cam.getWorldDirection(fwd);const facing=Math.max(0,fwd.dot(sunDir));sv.copy(cam.position).addScaledVector(sunDir,85).project(cam);
  const x=facing>.1?Math.max(-20,Math.min(120,(sv.x+1)*50)):(sunDir.x<0?0:100),y=facing>.1?Math.max(-20,Math.min(100,(1-sv.y)*50)):0;
  const morning=Math.cos(clock/240*6.283)>0?1:.6,low=Math.max(.15,Math.min(1,(.85-sunDir.y)*2));
  glare.style.opacity=day*(wet?0:1)*low*morning*(.35+.5*facing);
  glare.style.background=`radial-gradient(circle at ${x}% ${y}%,rgba(255,236,190,.85),rgba(255,180,100,.3) 22%,transparent 55%),radial-gradient(circle at ${100-x}% ${100-y}%,rgba(255,200,140,.18),transparent 9%),radial-gradient(circle at ${(x+50)/2}% ${(y+50)/2}%,rgba(180,210,255,.16),transparent 6%),linear-gradient(rgba(255,190,120,.18),transparent 70%)`}
const PLACES=[],peds=[];
function shop(x,z,c,name){solid(x,z+4,9,.4,3.4,c);slab(9.4,.25,6,0x8a3b30,x,3.6,z+1.8);[-4.4,4.4].forEach(d=>solid(x+d,z-1,.25,.25,3.6,0x4a2c28));slab(9,.06,6,0xb98a62,x,.05,z+1.5);slab(5,1.1,.7,0x6b3a28,x,.55,z+3.2);sign(name,x,4.2,z-1.2);
[-2.4,2.4].forEach(d=>{slab(1.2,.1,1.2,0xf2ead8,x+d,.85,z);slab(.14,.85,.14,0x444444,x+d,.42,z);add(scene,ball(.14),0xd9772f,x+d,.99,z,1,.6,1);TABLES.push([x+d,z])})}
shop(-9,49,0x7fb0a0,'CHAI CORNER');shop(9,49,0xe2a05a,'PIZZA POINT');shop(-66,26,0xc8a2d0,'SWEET BAKERY');shop(66,26,0x90b4d8,'MOMO HOUSE');
solid(-44,54,10,6,4.5,0x3b2f6b);sign('GAME ZONE',-44,3.8,50.9);PLACES.push({x:-44,z:50,label:'Play',fn:()=>'You scored '+(100+Math.floor(Math.random()*900))+' points!'});
const pool=add(scene,tube(3.2,3.4,.7),0xb9b2a6,-27,.35,53);add(scene,tube(2.9,2.9,.1),0x58b6e0,-27,.72,53);add(scene,tube(.25,.35,2),0xd8d2c6,-27,1.4,53);walls.push([-30,-24,50,56]);
const drops=Array.from({length:24},()=>add(scene,ball(.07),0xbfe8ff,-27,2,53));PLACES.push({x:-27,z:49,label:'Make a wish',fn:()=>'You tossed a coin and made a wish ♥'});
sign('CITY PARK',-27,4,57);
const cart=add(scene,box(1.6,1,1),0xf6a5c0,15,.8,43);add(scene,ball(.45),0xfff0d8,15,1.6,43);add(scene,ball(.35),0xf28aa8,15,2.1,43);PLACES.push({x:15,z:43,label:'Ice cream',fn:()=>{eat=3;diners=[cur];return 'Sweet! Ice cream time'}});
slab(20,.02,14,0x4f8a3c,30,.04,55);[[-9.8],[9.8]].forEach(([d])=>{[-2,2].forEach(k=>slab(.15,1.8,.15,0xffffff,30+d,.9,55+k));slab(.15,.15,4.1,0xffffff,30+d,1.8,55)});
const football=add(scene,new THREE.IcosahedronGeometry(.3,1),0xf4f4f4,30,.3,55),bv=new THREE.Vector3();let goals=0;
const skins=[0xc58a64,0xe8b08c,0xa8714f],tops=[0x4f8f8b,0xe0b44c,0x7a5aa6,0xb8533f,0x5b7fc4,0xece6dc,0x46704a,0x8a8f99];
function walker(i){const g=new THREE.Group(),girl=i%2,skin=skins[i%3],top=tops[i%8],hair=i%5?0x17110f:0x4a2c1c;
const legs=[-1,1].map(s=>limb(g,s*.11,1,.46,.46,.095,0x26303f,0x26303f,0x2a2a30,true)),arms=[-1,1].map(s=>limb(g,s*(girl?.21:.27),1.46,.31,.29,.062,top,skin,skin,false));
lathe(g,[[.16,.93],[girl?.13:.19,1.16],[girl?.18:.24,1.42],[.06,1.6]],top,.72);add(g,tube(.055,.065,.14),skin,0,1.62,0);
add(g,ball(.165),0xffffff,0,1.81,0,.93,1.18,.95).material.map=face(skin,!!girl);add(g,new THREE.SphereGeometry(.175,20,12,0,6.283,0,1.25),hair,0,1.84,-.015,1,1.15,1.05).rotation.x=-.35;
if(girl)add(g,tube(.16,.2,.45),hair,0,1.64,-.11,1,1,.55);g.scale.setScalar(.92+rnd(i)*.12);scene.add(g);return {g,legs,arms}}
const ROUTES=[[[-25,6.8],[25,6.8],[25,-16],[-25,-16]],[[-38,42],[38,42],[38,64],[-38,64]],[[-84,64],[84,64],[84,-94],[-84,-94]]];
for(let i=0;i<30;i++){const w=walker(i),R=ROUTES[i%3],j=(i>>2)%4,a=R[j],b=R[(j+1)%4],f=rnd(i+2);w.g.position.set(a[0]+(b[0]-a[0])*f,0,a[1]+(b[1]-a[1])*f);Object.assign(w,{R,dir:i%4<2?1:-1,sp:.8+rnd(i+4)*.7,ph:i,wait:0,next:5+rnd(i+6)*15,m:0});w.n=w.dir>0?(j+1)%4:j;peds.push(w)}
const loop=(x1,x2,z1,z2)=>[[x1,z2],[x2,z2],[x2,z1],[x1,z1]];
[loop(-92,92,-102,72),loop(-192,192,-192,152)].forEach((P,k)=>{for(let i=0;i<6;i++){const j=i%4,a=P[j],b=P[(j+1)%4],f=.15+i*.12,g=car([0x2f6fb0,0xf2c21a,0xeeeeee,0x1f1f26,0x46704a,0xd9601a][(i+k)%6]);g.position.set(a[0]+(b[0]-a[0])*f,0,a[1]+(b[1]-a[1])*f);if(i===2){g.scale.set(1.15,1.35,1.5)}add(g,ball(.24),0xc58a64,.4,1.45,0);traffic.push({g,n:(j+1)%4,path:P})}});
function life(t,dt){const p=who[cur].position;
peds.forEach(w=>{const g=w.g,q=g.position;g.visible=q.distanceTo(p)<55;let dx=w.R[w.n][0]-q.x,dz=w.R[w.n][1]-q.z,d=Math.hypot(dx,dz);
if(d<.5){w.n=(w.n+w.dir+4)%4;return}
const px=p.x-q.x,pz=p.z-q.z,greet=!drive&&Math.hypot(px,pz)<2;let go=!greet;w.next-=dt;
if(w.next<0){w.wait=2+Math.random()*4;w.next=8+Math.random()*18}if(w.wait>0){w.wait-=dt;go=false}
const dodge=drive&&Math.abs(speed)>2&&Math.hypot(mine.position.x-q.x,mine.position.z-q.z)<4;
if(dodge){const l=Math.hypot(q.x-mine.position.x,q.z-mine.position.z)||1;q.x+=(q.x-mine.position.x)/l*4*dt;q.z+=(q.z-mine.position.z)/l*4*dt;go=true}
const face_=greet?Math.atan2(px,pz):Math.atan2(dx,dz),turn=face_-g.rotation.y;g.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*6);
if(go){q.x+=dx/d*w.sp*dt;q.z+=dz/d*w.sp*dt;w.ph+=dt*w.sp*4}
w.m+=((go?.42:0)-w.m)*Math.min(1,dt*6);
w.legs.forEach((l,j)=>{const a=w.ph+j*Math.PI;l.rotation.x=w.m*Math.sin(a);l.userData.k.rotation.x=Math.max(0,-Math.cos(a))*w.m*1.8});
w.arms.forEach((a,j)=>{a.rotation.set(-w.m*.8*Math.sin(w.ph+j*Math.PI),0,(j?1:-1)*.09);a.userData.k.rotation.set(-.2,0,0)});
if(greet){w.arms[1].rotation.set(0,0,2.5);w.arms[1].userData.k.rotation.z=Math.sin(t*.012)*.5}
else if(w.wait>0)g.rotation.y+=Math.sin(t*.0015+w.ph)*dt*.8});
traffic.forEach(c=>c.g.visible=c.g.position.distanceTo(p)<120);
drops.forEach((o,i)=>{const k=(t*.0007+i/24)%1,a=i*.8;o.position.set(-27+Math.cos(a)*k*2.2,2.4+k*1.6-k*k*3.3,53+Math.sin(a)*k*2.2)});
const bx=football.position.x-p.x,bz=football.position.z-p.z,bd=Math.hypot(bx,bz);if(bd<.75&&bd>0)bv.set(bx/bd*7,0,bz/bd*7);
football.position.addScaledVector(bv,dt);bv.multiplyScalar(Math.exp(-1.4*dt));football.rotation.x+=bv.z*dt*3;football.rotation.z-=bv.x*dt*3;
const f=football.position;if(Math.abs(f.x-30)>9.8&&Math.abs(f.z-55)<2){$('msg').textContent='GOAL! '+(++goals);f.set(30,.3,55);bv.set(0,0,0)}
if(Math.abs(f.x-30)>10)bv.x*=-1,f.x=Math.max(20,Math.min(40,f.x));if(Math.abs(f.z-55)>7)bv.z*=-1,f.z=Math.max(48,Math.min(62,f.z))}
function mergeStatic(roots,only){
  const skip=new Set([floor,sky,grass,football,...drops]),parents=[];if(only)parents.push(scene);else(roots||[scene]).forEach(r0=>r0.traverse(o=>{if(o.children.length)parents.push(o)}));
  parents.forEach(par=>{const groups=new Map();
    par.children.forEach(o=>{if(only&&!only.has(o))return;if(!o.isMesh||o.isInstancedMesh||o.children.length||skip.has(o))return;const m=o.material;
      let key=m.isMeshBasicMaterial?m.uuid:[m.type,m.color.getHex(),m.map&&m.map.uuid,m.emissive&&m.emissive.getHex(),m.side,m.transparent,m.opacity,m.roughness,m.metalness,!!m.envMap].join();
      key+=','+o.castShadow+o.receiveShadow;if(par===scene)key+=','+Math.floor(o.position.x/70)+','+Math.floor(o.position.z/70);
      if(!groups.has(key))groups.set(key,[]);groups.get(key).push(o)});
    groups.forEach(list=>{if(list.length<2)return;const P=[],N=[],U=[];
      list.forEach(o=>{o.updateMatrix();const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);
        const a=g.attributes;for(let i=0;i<a.position.count;i++){P.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));N.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));U.push(a.uv?a.uv.getX(i):0,a.uv?a.uv.getY(i):0)}g.dispose()});
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
      const m=new THREE.Mesh(g,list[0].material);m.castShadow=list[0].castShadow;m.receiveShadow=list[0].receiveShadow;list.forEach(o=>par.remove(o));par.add(m)})})}
mergeStatic();
grass.count=9000;
{const P=[];for(let b=0;b<7;b++){const a=b*2.4,q=.02+rnd(b+70)*.13,x=Math.cos(a)*q,z=Math.sin(a)*q,tall=.6+rnd(b+80)*.4,lx=Math.cos(a)*.11,lz=Math.sin(a)*.11,wx=-Math.sin(a)*.016,wz=Math.cos(a)*.016;
  const pt=(u,s)=>[x+lx*u*u+wx*s*(1-u),tall*(u-.18*u*u*u),z+lz*u*u+wz*s*(1-u)];
  for(let k=0;k<3;k++){const u=k/3,v=(k+1)/3;P.push(...pt(u,-1),...pt(u,1),...pt(v,1),...pt(u,-1),...pt(v,1),...pt(v,-1))}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));grass.geometry=g}
function tris(P){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g}
function leafy(n,size){const P=[];for(let i=0;i<n;i++){const a=i*2.4,y=rnd(i+3)*1.1-.2,q=Math.sqrt(Math.max(.05,1-y*y*.7))*(.65+rnd(i+4)*.4),c=[Math.cos(a)*q,y,Math.sin(a)*q],t=rnd(i+5)*6.28,u=[Math.cos(t)*size,(rnd(i+6)-.5)*size,Math.sin(t)*size],v=[-u[2]*.5,size*.3,u[0]*.5];
  const at=(p,m)=>c.map((x,k)=>x+p[k]*m);P.push(...at(u,-1),...at(v,1),...at(u,1),...at(u,-1),...at(u,1),...at(v,-1))}return tris(P)}
function blooms(){const P=[];for(let f=0;f<6;f++){const a=f*2.4,x=Math.cos(a)*(.4+f*.2),z=Math.sin(a)*(.4+f*.2),y=rnd(f+9)*.8-.3;P.push(x-.07,-2,z,x+.07,-2,z,x,y,z);
  for(let k=0;k<5;k++){const b=k*1.257;P.push(x,y,z,x+Math.cos(b-.45)*.4,y+.08,z+Math.sin(b-.45)*.4,x+Math.cos(b+.45)*.4,y+.08,z+Math.sin(b+.45)*.4)}}return tris(P)}crownF.count=Math.min(crownF.count,800);trunkF.count=Math.min(trunkF.count,800);spots.length=Math.min(spots.length,800);
let slowT=0,frames=0,level=0;
function autoQuality(dt){slowT+=dt;frames++;if(slowT<4)return;const fps=frames/slowT;slowT=frames=0;if(fps>=32||level>2)return;level++;
  if(level===1)blur=false;else if(level===2){r.setPixelRatio(.85);size()}else{sun.castShadow=false;grass.count=4000}}
const PH=['#141a30','#e8a0b4'],ph=document.createElement('div');ph.id='phone';
ph.style.cssText='position:fixed;right:10px;top:50%;transform:translateY(-50%);width:240px;height:min(470px,82vh);padding:9px;border-radius:36px;z-index:6;box-shadow:0 14px 34px #000a,inset 0 0 3px 2px #ffffff66';ph.hidden=true;
ph.innerHTML='<i style="position:absolute;right:-3px;top:110px;width:4px;height:52px;border-radius:3px;background:#888"></i><div id="scr" style="position:relative;flex:1;border-radius:29px;overflow:hidden;background:linear-gradient(160deg,#27305f,#b0567c);border:3px solid #000;display:flex;flex-direction:column;align-items:center;font:13px system-ui,sans-serif"><div style="width:74px;height:18px;border-radius:0 0 12px 12px;background:#000"></div><div id="clk" style="font-size:26px;margin:6px"></div><div id="home" style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:20px"><button data-a="cam">📷<br>Camera</button><button data-a="map">🗺️<br>Map</button><button data-a="car">🚗<br>Car</button><button data-a="mis" style="background:#d9487a;color:#fff"><b>2428</b><br>Missions</button></div><div id="mis" hidden style="flex:1;width:88%;overflow:auto"></div><canvas id="pv" width="216" height="300" hidden style="width:100%;flex:1;min-height:0;object-fit:contain;touch-action:none"></canvas><img id="shot" hidden alt="Your selfie" style="position:absolute;left:8px;bottom:56px;width:56px;border:2px solid #fff;border-radius:8px"><div style="position:absolute;bottom:4px"><button id="snap" hidden>⚪ Capture</button><button id="back">Home</button></div></div>';
document.body.appendChild(ph);$('clk').style.marginBottom='0';
const pv=$('pv'),pg=pv.getContext('2d'),selfieCam=new THREE.PerspectiveCamera(55,1,.05,400);let app='';
const props=who.map((c,i)=>{const m=add(c.userData.arms[1].userData.k,box(.08,.15,.018),PH[i],0,-.38,.03);m.visible=false;return m});
const MISSIONS=[];
function showMissions(){$('mis').innerHTML='<h3>2428 Missions</h3>'+(MISSIONS.length?MISSIONS.map(m=>'<p>'+(m.done?'✅ ':'⬜ ')+'<b>'+m.title+'</b><br>'+m.detail+'</p>').join(''):'<p>No missions yet. Your story starts soon.</p>')}
function openApp(a){app=a;if(a==='mis')$('phoneBtn').classList.remove('buzz');$('home').style.display=a?'none':'flex';pv.hidden=!a||a==='mis'||a==='ward';ward.hidden=a!=='ward';if(a==='ward')drawWard();$('mis').hidden=a!=='mis';if(a==='mis')showMissions();$('snap').hidden=a!=='cam';if(a!=='cam')$('shot').hidden=true}
function togglePhone(){ph.hidden=!ph.hidden;openApp('')}
$('phoneBtn').onclick=togglePhone;addEventListener('keydown',e=>{if(e.code==='KeyP'&&!e.repeat)togglePhone()});
ph.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>openApp(b.dataset.a));$('back').onclick=()=>app?openApp(''):togglePhone();
$('snap').onclick=()=>{$('shot').src=pv.toDataURL('image/jpeg',.9);$('shot').hidden=false;$('msg').textContent='Selfie taken'};
$('shot').onclick=()=>{const s=$('shot').style,big=s.width==='56px';s.width=big?'92%':'56px';s.left=big?'4%':'8px'};
const MX=-230,MZ=-230,MS=216/460,MY=40;
function bigMap(){pg.fillStyle='#6f8c55';pg.fillRect(0,0,216,300);const X=x=>(x-MX)*MS,Z=z=>(z-MZ)*MS+MY;
  pg.fillStyle='#4a4a52';W_R.forEach(([x,z,w,d])=>pg.fillRect(X(x-w/2),Z(z-d/2),w*MS,d*MS));
  pg.fillStyle='#c9a27e';walls.forEach(([a,b,c,d])=>pg.fillRect(X(a),Z(c),Math.max(1,(b-a)*MS),Math.max(1,(d-c)*MS)));
  const dot=(x,z,c,r)=>{pg.fillStyle=c;pg.beginPath();pg.arc(X(x),Z(z),r,0,7);pg.fill()};
  if(mark){pg.strokeStyle='#ff3fa4';pg.lineWidth=2;pg.beginPath();pg.moveTo(X(who[cur].position.x),Z(who[cur].position.z));gpsPath.forEach(([x,z])=>pg.lineTo(X(x),Z(z)));pg.stroke();dot(mark.x,mark.z,'#ff3fa4',5)}
  dot(mine.position.x,mine.position.z,'#ff2a3c',4);dot(who[1-cur].position.x,who[1-cur].position.z,'#fff',3);dot(who[cur].position.x,who[cur].position.z,'#ffe27a',5);
  pg.fillStyle='#fff';pg.font='9px system-ui';pg.textAlign='center';[['School',0,-24],['Homes & Diner',0,26],['Park & food',0,52],['Fresh',130,31],['Trend',-130,31],['Royal',45,-145],['Beach',0,200]].forEach(([n,x,z])=>pg.fillText(n,X(x),Z(z)));
  pg.font='12px system-ui';pg.fillText(app==='car'?'Tap where you want the car':'Tap the map to set a marker',108,20)}
pv.onpointerdown=e=>{if(app!=='car'&&app!=='map')return;if(app==='car'&&drive){$('msg').textContent='Exit the car first';return}
  const q=pv.getBoundingClientRect(),k=Math.min(q.width/216,q.height/300),cx=(e.clientX-q.left-(q.width-216*k)/2)/k,cy=(e.clientY-q.top-(q.height-300*k)/2)/k,x=cx/MS+MX,z=(cy-MY)/MS+MZ;
  if(app==='map'){setMark(Math.max(-228,Math.min(228,x)),Math.max(-228,Math.min(230,z)));return}
  if(Math.abs(x)>228||z<-228||z>188||hits(x,z,2.2)){$('msg').textContent='Pick an open spot';return}
  mine=car1;mine.position.set(x,0,z);speed=0;$('msg').textContent='Your car has arrived'};
function selfie(){const c=who[cur],h=c.rotation.y,s=c.scale.y,o=who[1-cur],two=o.position.distanceTo(c.position)<2.5,a=c.userData.arms[1];
  if(!drive&&!seated[cur]){a.rotation.set(-1.35,0,.25);a.userData.k.rotation.set(-.35,0,0)}
  const t=new THREE.Vector3(c.position.x,c.position.y+1.75*s,c.position.z);if(two)t.lerp(new THREE.Vector3(o.position.x,o.position.y+1.75*o.scale.y,o.position.z),.5);
  const d=two?2:1.15;selfieCam.position.set(t.x+Math.sin(h)*d,t.y+.12,t.z+Math.cos(h)*d);selfieCam.lookAt(t);
  const W=r.domElement.width,H=r.domElement.height;selfieCam.aspect=W/H;selfieCam.updateProjectionMatrix();
  props[cur].visible=false;r.setRenderTarget(null);r.render(scene,selfieCam);
  const sw=Math.min(W,H*.72),sh=sw/.72;pg.drawImage(r.domElement,(W-sw)/2,(H-sh)/2,sw,sh,0,0,216,300)}
function phoneStep(){props.forEach((m,i)=>m.visible=(!ph.hidden&&i===cur)||(i===1&&calling));if(ph.hidden)return;ph.style.background=PH[cur];
  const m=(clock/240*24+6)%24;$('clk').textContent=String(Math.floor(m)).padStart(2,'0')+':'+String(Math.floor(m%1*60)).padStart(2,'0');
  if(app==='cam')selfie();else if(app&&app!=='mis'&&app!=='ward')bigMap()}
function normalMap(tex,k){const src=tex.image,w=src.width,h=src.height,d=src.getContext('2d').getImageData(0,0,w,h).data,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),out=g.createImageData(w,h),H=(x,y)=>d[(((y+h)%h)*w+(x+w)%w)*4]/255;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const nx=(H(x-1,y)-H(x+1,y))*k,ny=(H(x,y+1)-H(x,y-1))*k,l=Math.hypot(nx,ny,1),i=(y*w+x)*4;out.data[i]=(nx/l*.5+.5)*255;out.data[i+1]=(ny/l*.5+.5)*255;out.data[i+2]=(1/l*.5+.5)*255;out.data[i+3]=255}
  g.putImageData(out,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
{const ground=floor.material.map,N=new Map([[brick,normalMap(brick,2.2)],[tar,normalMap(tar,1.6)],[paving,normalMap(paving,2)]]),cache=new Map();
  floor.material.normalMap=normalMap(ground,1.8);floor.material.roughness=.95;floor.material.needsUpdate=true;
  scene.traverse(o=>{const m=o.isMesh&&o.material;if(!m||!N.has(m.map))return;if(!cache.has(m)){const n=new THREE.MeshStandardMaterial({color:m.color,map:m.map,normalMap:N.get(m.map),roughness:m.map===tar?.86:.9,metalness:0});cache.set(m,n);const i=roads.indexOf(m);if(i>=0)roads[i]=n}o.material=cache.get(m)})}
const pmrem=new THREE.PMREMGenerator(r),envPBR=pmrem.fromScene(envScene).texture;
const paints=new Map();{const cache=paints;scene.traverse(o=>{const m=o.isMesh&&o.material;if(!m||!CT||m.map!==CT.flake)return;if(!cache.has(m))cache.set(m,new THREE.MeshStandardMaterial({color:m.color,map:m.map,metalness:.55,roughness:.26,envMap:envPBR,envMapIntensity:1.1}));o.material=cache.get(m)})}
function plant(geo,count,seed,y,sx,sy,colour){const im=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,flatShading:true,side:THREE.DoubleSide}),count),o=new THREE.Object3D(),c=new THREE.Color();let n=0;
  for(let i=0;n<count&&i<count*5;i++){const [x,z,w,d]=W_R[i%W_R.length],hor=w>d,side=rnd(i+seed)<.5?-1:1,along=(rnd(i+seed+.3)-.5)*(hor?w:d),off=(hor?d:w)/2+1.8+rnd(i+seed+.6)*1.2,px=x+(hor?along:side*off),pz=z+(hor?side*off:along);
    if(hits(px,pz,.6)||inRoad(px,pz,1.5))continue;const k=.7+rnd(i+seed+.9)*.7;o.position.set(px,y*k,pz);o.scale.set(sx*k,sy*k,sx*k);o.rotation.y=i;o.updateMatrix();im.setMatrixAt(n,o.matrix);colour(c,i);im.setColorAt(n,c);n++}
  im.count=n;im.frustumCulled=false;im.receiveShadow=true;scene.add(im)}
plant(leafy(170,.17),700,21,.3,.55,.45,(c,i)=>c.setHSL(.27+rnd(i)*.07,.5,.25+rnd(i+1)*.14));
plant(blooms(),900,57,.2,.1,.1,(c,i)=>c.setHSL([.95,.13,.78,0][i%4],.8,.65));
const set={q:1,sh:true,cine:true,user:false};try{Object.assign(set,JSON.parse(localStorage.getItem('ph2')||'{}'))}catch(e){}
function applySet(){$('gq').textContent='Graphics: '+['Low','Medium','High'][set.q];$('sh').textContent='Shadows: '+(set.sh?'On':'Off');$('cf').textContent='Cinematic filter: '+(set.cine?'On':'Off');
  r.domElement.style.filter=set.cine?'contrast(1.05) sepia(.07)':'none';
  if(set.user){level=3;r.setPixelRatio(Math.min(devicePixelRatio,[.75,1,1.5][set.q]));grass.count=[3000,6500,9000][set.q];blur=set.q>0;sun.castShadow=set.sh;size()}}
function change(f){f();set.user=true;try{localStorage.setItem('ph2',JSON.stringify(set))}catch(e){}applySet()}
$('gq').onclick=()=>change(()=>set.q=(set.q+1)%3);$('sh').onclick=()=>change(()=>set.sh=!set.sh);$('cf').onclick=()=>change(()=>set.cine=!set.cine);
$('opts').onclick=()=>{$('main').hidden=true;$('settings').hidden=false};$('bk').onclick=()=>{$('main').hidden=false;$('settings').hidden=true};
function showMenu(on){$('menu').hidden=!on;for(const k in keys)keys[k]=false;if(!on){$('play').textContent='Resume Game';document.activeElement.blur()}}
$('play').onclick=()=>{showMenu(false);if(!stage&&!cut&&!pending&&!MISSIONS.length)offer('Find the Notebook','Chapter 1 begins on the bench outside OS Academy.',startStory)};$('pause').onclick=()=>showMenu(true);addEventListener('keydown',e=>{if(e.code==='Escape')showMenu($('menu').hidden)});
applySet();
let cut=null,calling=false,stage=0;
const box_=document.createElement('div');box_.id='cut';box_.hidden=true;
box_.innerHTML='<div class="bar" style="top:0"></div><div class="bar" style="bottom:0"></div><div id="say"><b id="who_"></b><p id="line" aria-live="polite"></p><button id="next">Next</button><button id="skip">Skip</button></div>';
document.body.append(box_);
const LINES=[['Sanchita','It’s so peaceful out here.'],['Ayushman','Yeah… I could sit here all day.'],['📱 Incoming call','OS Academy is calling Sanchita…'],['Class teacher','Sanchita! Class is starting. Both of you come inside and take your seats.'],['Class teacher','But first, one of you has to find the notebook. It’s somewhere near OS Academy.'],['Sanchita','Okay, ma’am! Come on, let’s find it.']];
const HUD=()=>[document.querySelector('nav'),document.querySelector('header'),$('pad'),$('map'),$('inv'),$('money'),$('gps')];
function showLine(){const [n,l]=LINES[cut.i];$('who_').textContent=n;$('line').textContent=l;calling=cut.i>=2&&cut.i<=4;$('next').textContent=cut.i===2?'📞 Answer':'Next'}
function startStory(){if(stage||cut)return;ph.hidden=true;cut={i:0,t:0};box_.hidden=false;HUD().forEach(e=>e.style.visibility='hidden');showLine()}
let diners=[0],ate=false,dressed=[false,false];
const big=document.createElement('div');big.id='big';big.setAttribute('role','status');big.textContent='Mission Completed';document.body.append(big);
function buzz(){const b=$('phoneBtn');b.classList.add('buzz');try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}if(app==='mis')showMissions()}
function setTask(title,detail){MISSIONS.push({title,detail,done:false});buzz()}
function complete(i){reward(i);MISSIONS[i].done=true;big.classList.remove('show');void big.offsetWidth;big.classList.add('show');if(app==='mis')showMissions()}
const later=(title,detail)=>wait(()=>setTask(title,detail),3000);
function endCut(){if(!cut)return;cut=null;calling=false;box_.hidden=true;HUD().forEach(e=>e.style.visibility='');stand(0);stand(1);stage=1;setTask('Find the notebook','It is somewhere near OS Academy.')}
const shade=new THREE.MeshBasicMaterial({color:0x140a18,fog:false});
function startKiss(){if(cut)return;drive=null;stand(0);stand(1);ph.hidden=true;
  const keep={pos:who.map(c=>c.position.clone()),clock,mats:[]};who.forEach(c=>c.traverse(o=>{if(o.isMesh){keep.mats.push([o,o.material]);o.material=shade}}));
  cut={kiss:true,t:0,keep};clock=122;box_.hidden=false;$('next').hidden=true;$('who_').textContent='';$('line').textContent='';HUD().forEach(e=>e.style.visibility='hidden')}
function endKiss(){const k=cut.keep;k.mats.forEach(([o,m])=>o.material=m);who.forEach((c,i)=>{c.position.copy(k.pos[i]);c.rotation.set(0,0,0)});clock=k.clock;heart.visible=false;cut=null;box_.hidden=true;$('next').hidden=false;HUD().forEach(e=>e.style.visibility='')}
function kissStep(dt){cut.t+=dt;for(const n in keys)keys[n]=false;jx=jy=0;
  const e=Math.min(1,cut.t/3.5),k=e*e*(3-2*e),gap=.55-.28*k;
  who.forEach((c,i)=>{const s=i?1:-1;c.position.set(-4+s*gap,i?.1*k:0,-13);c.rotation.set(.065*k,-s*Math.PI/2,0);
    c.userData.legs.forEach(l=>{l.rotation.x=0;l.userData.k.rotation.x=0});
    c.userData.arms.forEach((a,j)=>{const side=j?1:-1;a.rotation.set(-1.05*k,0,side*(.09-.3*k));a.userData.k.rotation.set(-.5*k,0,-side*.8*k)})});
  peds.forEach(w=>{if(w.g.position.distanceTo(A.position)<14)w.g.visible=false});
  const d=Math.max(3.4,1.9/cam.aspect);cam.position.set(-4,1.6,-13+d-Math.min(.5,cut.t*.06));cam.lookAt(-4,1.5,-13);
  heart.visible=cut.t>3.5;heart.position.set(-4,2.35+Math.sin(cut.t*3)*.07,-13);
  if(cut.t>3.5)$('line').textContent='Two parallel hearts, finally meeting ♥';
  if(cut.t>10)endKiss()}
$('next').onclick=()=>{if(++cut.i>=LINES.length)endCut();else showLine()};$('skip').onclick=()=>cut&&cut.kiss?endKiss():endCut();
function storyStep(t,dt){
  if(cut&&cut.talk){talkStep(t,dt);return}
  if(cut&&cut.kiss){kissStep(dt);return}
  if(cut){cut.t+=dt;for(const k in keys)keys[k]=false;jx=jy=0;drive=null;
    seated[0]={b:0,off:-.42};seated[1]={b:0,off:.42};peds.forEach(w=>{if(w.g.position.distanceTo(A.position)<12)w.g.visible=false});
    if(calling){const a=S.userData.arms[1];a.rotation.set(-.5,0,-.45);a.userData.k.rotation.set(-2.1,0,0);if(cut.i===2)S.position.x+=Math.sin(t*.06)*.008}
    const d=3.7*Math.max(1,.9/cam.aspect),side=(cut.i%2?.5:-.5)+Math.sin(cut.t*.2)*.3;cam.position.set(-4+side,1.9,-15+d);cam.lookAt(-4,1.05,-15);return}
  if(stage===1&&taken){stage=2;complete(0);offer('Go to class','Both of you sit at the desks inside OS Academy.',()=>setTask('Go to class','Both of you go inside OS Academy and sit at the desks.'))}
  else if(stage===2&&MISSIONS[1]&&seated[0]&&seated[1]&&bp[seated[0].b][3]&&bp[seated[1].b][3]){stage=3;complete(1);
    offer('Go for a date','Dress up at home, then eat together.',()=>{dressed=[false,false];ate=false;stage=4;setTask('Go for a date','Step 1: Get dressed up. Each of you changes outfit at your own home.<br>Step 2: Find a café or diner and eat together.')})}
  else if(stage===4&&dressed[0]&&dressed[1]){stage=5;MISSIONS[2].detail='✅ Step 1: Both are dressed up.<br>Step 2: Find a café or diner. Stand together at a table and tap Eat.';buzz()}
  else if(stage===5&&ate&&eat<=0){stage=6;complete(2);wait(startKiss,4200)}}
let wallet={money:0,own:[[],[]],wear:[{},{}]};try{Object.assign(wallet,JSON.parse(localStorage.getItem('ph2w')||'{}'))}catch(e){}
wallet.wear.forEach(w=>{delete w.top;delete w.hat;delete w.lux});
const save=()=>{try{localStorage.setItem('ph2w',JSON.stringify(wallet))}catch(e){}};
const cash=document.createElement('div');cash.id='money';cash.setAttribute('role','status');document.body.append(cash);
const DEV=true,paintCash=()=>cash.textContent=DEV?'₹ ∞':'₹ '+wallet.money;paintCash();
const reward=i=>{wallet.money+=[300,400,800][i]||500;paintCash();save()};
const TOPS=[['Sky stripes',200,'#2f6fb0','#e8f0ff','s'],['Forest checks',250,'#2e6b45','#e9e2c8','c'],['Polka party',300,'#7b2f6f','#ffd6ec','d'],['Sunset bands',350,'#e0662a','#ffd45c','b'],['Midnight stars',500,'#141a40','#ffe27a','d'],['Classic white',150,'#f2efe8','#d8d4cc','s']];
const HATS=[['Cap',200],['Beanie',250],['Sun hat',350],['Fedora',450],['Flower crown',600]];
function topTex([,,a,b,k]){return canvasTex(256,g=>{g.fillStyle=a;g.fillRect(0,0,256,256);for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=32){g.save();g.translate(x,y);g.fillStyle=b;
if(k==='s')g.fillRect(0,0,7,32);if(k==='c'){g.globalAlpha=.55;g.fillRect(0,0,16,32);g.fillRect(0,0,32,16)}if(k==='d'){g.beginPath();g.arc(16,16,6,0,7);g.fill()}if(k==='b'&&y%64===0)g.fillRect(0,0,32,12);g.restore()}
weave(g,a.charCodeAt(1))})}
function wearTop(i,n){const t=topTex(TOPS[n]);t.repeat.set(1.75,1.125);(i?tint.S:tint.A).forEach(o=>cloth(o.material,t))}
const hats=[null,null];
function wearHat(i,n){const head=who[i].userData.hm.parent;if(hats[i])hats[i].parent.remove(hats[i]);hats[i]=null;if(n<0||n===undefined)return;
const g=new THREE.Group();g.position.y=i?.13:.17;head.add(g);const dome=(c,h)=>add(g,new THREE.SphereGeometry(.22,24,12,0,6.283,0,1.57),c,0,0,0,1,h,1.05),disc=(c,rad)=>add(g,tube(rad,rad,.018),c,0,0,0);
if(n===0){dome(0xc0283c,.7);add(g,box(.22,.018,.17),0xc0283c,0,.01,.27)}
if(n===1){dome(0x2e5f8a,1);disc(0x1f3f60,.23);add(g,ball(.055),0xf2efe8,0,.23,0)}
if(n===2){disc(0xe8cf8a,.4);dome(0xe8cf8a,.65);add(g,tube(.215,.22,.04),0xb8432f,0,.035,0)}
if(n===3){disc(0x3a2a22,.31);add(g,tube(.17,.21,.17),0x3a2a22,0,.085,0);add(g,tube(.207,.213,.04),0x111111,0,.035,0)}
if(n===4){add(g,new THREE.TorusGeometry(.2,.018,8,32),0x3f8a3a,0,.02,0).rotation.x=1.57;for(let k=0;k<12;k++)add(g,ball(.038),[0xff7aa2,0xffd45c,0xffffff][k%3],Math.cos(k*.524)*.2,.035,Math.sin(k*.524)*.2)}}
const shopEl=document.createElement('div');shopEl.id='shop';shopEl.hidden=true;document.body.append(shopEl);
const MARTS=[[130,31,'FRESH MART',0xd8c49a,0x2f6fb0],[-130,31,'TREND BAZAAR',0xc8a2d0,0x7b2f6f],[45,-145,'ROYAL SUITS',0x2a2430,0xc9a24a]];
MARTS.forEach(([x,z,name,c,rc],m)=>{[-8,8].forEach(d=>solid(x+d,z,.4,12,6,c));solid(x,z+6,16.4,.4,6,c);[-4.8,4.8].forEach(d=>{solid(x+d,z-6,6.4,.4,6,c);slab(3,2.4,.05,0x8fc4e8,x+d,1.7,z-6.23)});slab(3.2,2.6,.4,c,x,4.7,z-6);[-1.65,1.65].forEach(d=>slab(.14,3.4,.5,rc,x+d,1.7,z-6));
slab(17,.35,13,rc,x,6.17,z).castShadow=false;slab(16,.06,12,m===2?0x5a1f2a:0xe6e2da,x,.05,z);sign(name,x,5,z-6.4);slab(5,1.1,.8,0x6b3a28,x+4,.55,z-3);
[-4,0,4].forEach(d=>{const l=new THREE.Mesh(box(1.8,.08,.6),basic(0xfff1cc));l.position.set(x+d,5.9,z);scene.add(l)});
[-5.2,-1.8,1.8,5.2].forEach((d,n)=>{slab(2.6,.08,.1,0x999999,x+d,2.1,z+5.4);for(let k=0;k<5;k++)slab(.34,m===2?1.4:.8,.12,(m===2?[0x101014,0x1c2a52,0x3a3c44,0xb98a55,0x6e1f30]:m?[0xe0662a,0x141a40,0xf2efe8,0x2b8a8a,0xd9486a]:[0xb01824,0x1f5fbf,0x2e8b57,0x7b3fa0,0xe08a1e])[(k+n)%5],x+d-.9+k*.45,m===2?1.33:1.62,z+5.4)});
[-6.5,6.5].forEach((d,n)=>{add(scene,tube(.24,.17,.8),m===2?[0x101014,0xb98a55][n]:[0xd9486a,0x2b8a8a][n],x+d,1.35,z+1);add(scene,ball(.14),0xe8d8c8,x+d,1.95,z+1);slab(.08,.95,.08,0x555555,x+d,.48,z+1)})});
TOPS.push(['Neon street',400,'#141a40','#2bf0c0','s'],['Teal blocks',350,'#2b8a8a','#f2efe8','b']);
const SUITS=[['Black tuxedo',1400,0x101014,false],['Navy suit',1100,0x1c2a52,false],['Charcoal suit',1000,0x3a3c44,false],['Camel long coat',1300,0xb98a55,true],['Burgundy coat',1500,0x6e1f30,true]];
const worn=[[],[]];
const hidden=[[],[]];
function wearLux(i,n){worn[i].forEach(o=>o.parent.remove(o));worn[i]=[];hidden[i].forEach(o=>o.visible=true);hidden[i]=[];if(n===undefined||n<0)return;
const[,,c,long]=SUITS[n],p=who[i],g=i===1,keep=o=>(worn[i].push(o),o),SX_=1.08,SZ_=.76;
const mats=new Set((g?tint.S:tint.A).map(o=>o.material));p.userData.arms.forEach(a=>a.children.forEach(o=>{if(o.isMesh&&mats.has(o.material)){o.visible=false;hidden[i].push(o)}}));
const prof=g?[[.19,.93],[.148,1.16],[.19,1.34],[.19,1.44],[.15,1.52],[.095,1.57],[.06,1.59]]:[[.23,.9],[.218,1.14],[.258,1.36],[.25,1.46],[.2,1.54],[.12,1.59],[.072,1.61]];
const fab=topTex(['',0,css(c),long?css(c):'#6d7488','s']);fab.repeat.set(3,2);
const cm=new THREE.MeshStandardMaterial({color:0xffffff,map:fab,bumpMap:fab,bumpScale:.002,roughness:.78,side:THREE.DoubleSide});
const dk=new THREE.MeshStandardMaterial({color:new THREE.Color(c).multiplyScalar(.6),roughness:.35,metalness:.2,side:THREE.DoubleSide});
const sm=(col,r_)=>new THREE.MeshStandardMaterial({color:col,roughness:r_,side:THREE.DoubleSide});
const mesh=(par,geo,m)=>{const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;par.add(o);return keep(o)};
mesh(p,new THREE.LatheGeometry((long?[[g?.26:.28,.52],...prof]:prof).map(a=>new THREE.Vector2(...a)),48),cm).scale.set(SX_,1,SZ_);
const sw=g?.19:.26,up=new THREE.Vector3(0,1,0);
[-1,1].forEach(s=>{const a=new THREE.Vector3(s*.05,g?1.545:1.565,-.005),b=new THREE.Vector3(s*sw,g?1.47:1.475,0),d=b.clone().sub(a),o=mesh(p,new THREE.CylinderGeometry(g?.066:.084,g?.04:.05,d.length(),20,1,true),cm);
o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(up,d.clone().normalize());o.scale.z=.85});
const R=g?[.068,.053,.042]:[.084,.066,.05];
p.userData.arms.forEach(a=>{mesh(a,new THREE.SphereGeometry(R[0],24,16),cm).scale.set(1,.95,.95);mesh(a,new THREE.CylinderGeometry(R[0],R[1],.31,20),cm).position.y=-.155;
const k=a.userData.k;mesh(k,new THREE.SphereGeometry(R[1],20,14),cm);mesh(k,new THREE.CylinderGeometry(R[1],R[2],.26,20),cm).position.y=-.13;mesh(k,new THREE.CylinderGeometry(R[2]*.92,R[2]*.92,.035,20),sm(0xf7f5f0,.6)).position.y=-.272});
const rad=y=>{for(let k=1;k<prof.length;k++)if(y<=prof[k][1]){const[a,b]=prof[k-1],[d,e]=prof[k];return a+(d-a)*(y-b)/(e-b)}return prof[prof.length-1][0]};
const zf=(x,y,l)=>SZ_*Math.sqrt(Math.max(.0004,rad(y)**2-(x/SX_)**2))+l;
function ribbon(y0,y1,left,right,lift,m){const P=[],N_=14,W=6,at=(u,v)=>{const y=y0+(y1-y0)*v,x=left(v)+(right(v)-left(v))*u;return[x,y,zf(x,y,lift)]};
for(let v=0;v<N_;v++)for(let u=0;u<W;u++){const a=at(u/W,v/N_),b=at((u+1)/W,v/N_),d=at((u+1)/W,(v+1)/N_),e=at(u/W,(v+1)/N_);P.push(...a,...b,...d,...a,...d,...e)}
const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.computeVertexNormals();return mesh(p,q,m)}
const top=g?1.545:1.575,low=g?1.3:1.24,W=g?.052:.072,V=v=>W*(1-v);
ribbon(top,low,v=>-V(v),V,.004,sm(0xf7f5f0,.55));
[-1,1].forEach(s=>{ribbon(top,low-.01,v=>s*V(v),v=>s*(V(v)+(v<.25?.022+v*.1:.047*(1-v)/.75)+.004),.009,dk);
ribbon(top+.012,top-.05,v=>s*.008,v=>s*(.05-v*.034),.012,sm(0xffffff,.5))});
if(!g){const tie=sm([0x111114,0x8c1c2c,0x6b1f3a,0x1f3f6e,0xd9c27a][n],.38);ribbon(1.55,1.515,v=>-.022+v*.008,v=>.022-v*.008,.016,tie);ribbon(1.515,1.27,v=>v<.85?-(.013+v*.013):-.024*(1-v)/.15,v=>v<.85?.013+v*.013:.024*(1-v)/.15,.012,tie)}
[1.18,1.08].forEach(y=>mesh(p,new THREE.SphereGeometry(.013,12,8),sm(0x17171a,.3)).position.set(.012,y,zf(0,y,.006)));
[-1,1].forEach(s=>ribbon(1.075,1.055,v=>s*.07,v=>s*(g?.13:.17),.006,dk))}
const STOCK=[{top:[0,1,2,5],hat:[0,1,2],lux:[]},{top:[3,4,6,7],hat:[3,4],lux:[]},{top:[],hat:[3],lux:[0,1,2,3,4]}];
let store=0;
const KIND={top:[TOPS,'👕 '],hat:[HATS,'🎩 '],lux:[SUITS,'🤵 ']};
function drawShop(){const i=cur,list=['lux','top','hat'].flatMap(k=>STOCK[store][k].map(n=>[k,n]));
shopEl.innerHTML='<div><h2>'+MARTS[store][2]+'</h2><p>Shopping for '+names[i]+' · ₹ '+(DEV?'∞':wallet.money)+'</p><p id="sm" role="status"></p><section>'+list.map(([k,n])=>{const[L,icon]=KIND[k],own=wallet.own[i].includes(k+n),on=wallet.wear[i][k]===n;return '<button data-k="'+k+'" data-n="'+n+'">'+icon+L[n][0]+'<br><small>'+(on?'Wearing':own?'Tap to wear':'₹ '+L[n][1])+'</small></button>'}).join('')+'</section><button data-k="off">Remove hat and suit</button><button data-k="close">Close</button></div>';
shopEl.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.k,n=+b.dataset.n,w=wallet.wear[i];if(k==='close'){shopEl.hidden=true;return}
if(k==='off'){delete w.hat;delete w.lux;wearHat(i,-1);wearLux(i,-1)}else{const id=k+n,price=KIND[k][0][n][1];if(!wallet.own[i].includes(id)){if(!DEV&&wallet.money<price){$('sm').textContent='Not enough money. Finish a mission to earn more.';return}if(!DEV)wallet.money-=price;wallet.own[i].push(id)}w[k]=n;
if(k==='hat')wearHat(i,n);else if(k==='lux')wearLux(i,n);else{delete w.lux;wearLux(i,-1);wearTop(i,n)}}
paintCash();save();drawShop()})}
MARTS.forEach(([x,z],m)=>PLACES.push({x:x+2,z:z-4,r:1.7,label:'Shop',fn:()=>{store=m;shopEl.hidden=false;drawShop();return 'Welcome to '+MARTS[m][2]}}));
[0,1].forEach(i=>{const w=wallet.wear[i];if(w.top!==undefined)wearTop(i,w.top);if(w.hat!==undefined)wearHat(i,w.hat)});
// map marker and route
let mark=null,gpsPath=[],routeAt=0,grid=null;const G=4,GW=116,GH=118,cell=(x,z)=>Math.max(0,Math.min(GW-1,Math.round((x+230)/G)))+GW*Math.max(0,Math.min(GH-1,Math.round((z+230)/G)));
function findRoute(a,b){if(!grid){grid=new Float32Array(GW*GH);for(let i=0;i<GW*GH;i++){const x=(i%GW)*G-230,z=Math.floor(i/GW)*G-230;grid[i]=inRoad(x,z,0)?1:hits(x,z,.8)?40:3}}
const s=cell(a.x,a.z),t=cell(b.x,b.z),best=new Float32Array(GW*GH).fill(1e9),from=new Int32Array(GW*GH).fill(-1),heap=[[0,s]];best[s]=0;
const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=last[0])break;heap[i]=heap[c];i=c}heap[i]=last}return top};
const push=v=>{let i=heap.push(v)-1;while(i){const q=(i-1)>>1;if(heap[q][0]<=v[0])break;heap[i]=heap[q];i=q}heap[i]=v};
while(heap.length){const[,u]=pop();if(u===t)break;const x=u%GW;[[x>0,-1],[x<GW-1,1],[u>=GW,-GW],[u<GW*(GH-1),GW]].forEach(([ok,d])=>{if(!ok)return;const v=u+d,c=best[u]+grid[v];if(c<best[v]){best[v]=c;from[v]=u;push([c+Math.abs(v%GW-t%GW)+Math.abs(Math.floor(v/GW)-Math.floor(t/GW)),v])}})}
const out=[[b.x,b.z]];for(let u=from[t];u>=0&&u!==s;u=from[u])out.unshift([(u%GW)*G-230,Math.floor(u/GW)*G-230]);return out}
const chip=document.createElement('div');chip.id='gps';chip.hidden=true;document.body.append(chip);
const beacon=new THREE.Mesh(tube(.6,.6,40),new THREE.MeshBasicMaterial({color:0xff3fa4,transparent:true,opacity:.4,depthWrite:false}));beacon.visible=false;scene.add(beacon);
const arrow=new THREE.Mesh(new THREE.ConeGeometry(.28,.8,3),new THREE.MeshBasicMaterial({color:0xff3fa4}));arrow.visible=false;scene.add(arrow);
function setMark(x,z){mark={x,z};routeAt=0;beacon.position.set(x,20,z);$('msg').textContent='Marker placed'}
function clearMark(){mark=null;gpsPath=[];beacon.visible=arrow.visible=false;chip.hidden=true}
const dest=document.createElement('div');dest.id='dest';dest.hidden=true;
const DEST=[['School',0,-18],['Homes',0,19],['Fresh',130,23],['Trend',-130,23],['Royal',45,-153],['Clear']];
dest.innerHTML=DEST.map((d,n)=>'<button data-d="'+n+'">'+d[0]+'</button>').join('');pv.after(dest);
dest.querySelectorAll('button').forEach(b=>b.onclick=()=>{const d=DEST[b.dataset.d];d.length>1?setMark(d[1],d[2]):clearMark()});
function gpsStep(t){dest.hidden=app!=='map';shopSpots.forEach(o=>{o.ring.scale.setScalar(1+Math.sin(t*.005)*.12);o.tag.position.y=2.6+Math.sin(t*.003)*.15});beacon.visible=!!mark&&!cut;arrow.visible=false;chip.hidden=true;if(!mark||cut)return;const p=who[cur].position,d=Math.hypot(mark.x-p.x,mark.z-p.z);
if(d<4){clearMark();$('msg').textContent='You have arrived';return}
if(t-routeAt>1200){routeAt=t;gpsPath=findRoute(p,mark)}
while(gpsPath.length>1&&Math.hypot(gpsPath[0][0]-p.x,gpsPath[0][1]-p.z)<6)gpsPath.shift();
const n=gpsPath[Math.min(1,gpsPath.length-1)],dx=n[0]-p.x,dz=n[1]-p.z,a=Math.atan2(dx*Math.cos(yaw)-dz*Math.sin(yaw),-dx*Math.sin(yaw)-dz*Math.cos(yaw));
chip.hidden=false;chip.textContent=(Math.abs(a)>2.4?'↓ Turn around':a>.5?'→ Turn right':a<-.5?'← Turn left':'↑ Go straight')+' · '+Math.round(d)+' m'+(mark.n?' · '+mark.n:'');
arrow.visible=true;const h=Math.atan2(dx,dz);arrow.position.set(p.x+Math.sin(h)*1.2,.25,p.z+Math.cos(h)*1.2);arrow.rotation.set(Math.PI/2,0,-h)}
const tex=(paint,unit)=>({t:canvasTex(256,paint),unit});
const planks=tex(g=>{for(let i=0;i<8;i++){const v=150+rnd(i+3)*60;g.fillStyle=`rgb(${v+40},${v},${v-45})`;g.fillRect(i*32,0,31,256);g.fillStyle='rgba(60,30,10,.35)';for(let k=0;k<9;k++)g.fillRect(i*32+rnd(i*9+k)*28,rnd(i*7+k)*256,1,40)}},2.5);
const marble=tex(g=>{g.fillStyle='#f4efe8';g.fillRect(0,0,256,256);g.strokeStyle='rgba(120,110,120,.35)';for(let i=0;i<14;i++){g.beginPath();g.moveTo(rnd(i)*256,0);g.bezierCurveTo(rnd(i+1)*256,80,rnd(i+2)*256,170,rnd(i+3)*256,256);g.stroke()}g.strokeStyle='#b8ad9e';g.lineWidth=3;g.strokeRect(0,0,128,128);g.strokeRect(128,128,128,128)},3);
const damask=tex(g=>{g.fillStyle='#e6dccb';g.fillRect(0,0,256,256);g.fillStyle='#c9b48a';for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.beginPath();g.ellipse(x*32+(y%2)*16,y*32+16,6,12,0,0,7);g.fill()}},2);
function clad(w,h,d,x,y,z,T,c){const m=slab(w,h,d,c||0xffffff,x,y,z);tile(m,T.unit);m.material.map=T.t;m.castShadow=false;return m}
const shine_=(c,o)=>new THREE.MeshPhongMaterial({color:c,shininess:140,specular:0xffffff,envMap:env,combine:THREE.MixOperation,reflectivity:o});
MARTS.forEach(([x,z,name,c,rc],m)=>{const lux=m===2,wall=lux?damask:planks,cols=lux?[0x101014,0x1c2a52,0x6e1f30]:m?[0xe0662a,0x2b8a8a,0xd9486a]:[0x1f5fbf,0x2e8b57,0xe08a1e];
clad(15.6,.02,11.6,x,.09,z,lux?marble:m?planks:marble,lux?0xffffff:0xf0e8dc);
clad(15.6,5.6,.04,x,2.9,z+5.77,wall,c);[-7.77,7.77].forEach(d=>clad(.04,5.6,11.6,x+d,2.9,z,wall,c));
[-4.8,4.8].forEach(d=>{clad(6.4,1,.06,x+d,.5,z-6.23,marble,0x9a8f86);slab(3.3,.14,.1,rc,x+d,2.95,z-6.26);slab(.1,2.5,.1,rc,x+d,1.7,z-6.27);
  add(scene,tube(.2,.14,.7),cols[d<0?0:1],x+d,1.6,z-6.5);add(scene,ball(.12),0xe8d8c8,x+d,2.12,z-6.5);slab(.06,1.2,.06,0x444444,x+d,.65,z-6.5)});
for(let i=0;i<9;i++)slab(.5,.1,1.1,i%2?0xf6efe2:rc,x-2+i*.5,3.55,z-6.7);
slab(3.4,.04,4.2,lux?0x8a1f2e:rc,x,.12,z-2.6);
[-6.7,6.7].forEach(d=>{for(let y=0;y<3;y++){slab(1.6,.08,2.6,0x6b4a32,x+d,.6+y*.75,z+3.2);for(let k=0;k<4;k++)slab(1,.2,.45,cols[(k+y)%3],x+d,.74+y*.75,z+2.2+k*.65)}
  add(scene,tube(.3,.22,.55),0x8a5a38,x+d,.35,z-5.1);add(scene,ball(.45),0x2f6b35,x+d,1,z-5.1,1,1.2,1)});
[-3.5,3.5].forEach(d=>{const f=slab(1.5,2.7,.08,0xc9a24a,x+d,1.6,z+5.7),g=slab(1.3,2.5,.03,0xffffff,x+d,1.6,z+5.65);g.material=shine_(0xbfd8e8,.75)});
[0,1,2].forEach(k=>slab(1.2,1.6,.04,cols[k],x-2.2+k*2.2,4.1,z+5.73));slab(.9,.5,.5,0x222222,x+4.6,1.35,z-3);slab(.5,.35,.05,0x66d9ff,x+4.6,1.75,z-3.1)});
const signTex=canvasTex(256,g=>{g.fillStyle='rgba(20,10,30,.85)';g.fillRect(0,70,256,116);g.fillStyle='#ffd45c';g.font='bold 34px system-ui';g.textAlign='center';g.fillText('🛍 SHOP HERE',128,140)});
const shopSpots=MARTS.map(([x,z])=>{const g=new THREE.Group();g.position.set(x+2,.14,z-4);scene.add(g);
const flat=(geo,op)=>{const o=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xffd45c,transparent:true,opacity:op,side:THREE.DoubleSide,depthWrite:false}));o.rotation.x=-Math.PI/2;g.add(o);return o};
flat(new THREE.CircleGeometry(1.1,32),.28);const ring=flat(new THREE.RingGeometry(1.05,1.3,32),.95);
const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:signTex,transparent:true}));tag.scale.set(1.8,1.8,1);tag.position.y=2.6;g.add(tag);return {ring,tag}});
let timers=[];const wait=(f,ms)=>timers.push(setTimeout(f,ms));
function jumpTo(n){reset8();reset7();coming=0;resetTrouble();pending=null;$('phoneBtn').classList.remove('buzz');S.visible=true;sawKiss=false;S.userData.hm.parent.rotation.z=0;timers.forEach(clearTimeout);timers=[];if(cut&&cut.kiss)endKiss();cut=null;calling=false;box_.hidden=true;$('next').hidden=false;HUD().forEach(e=>e.style.visibility='');shopEl.hidden=true;
MISSIONS.length=0;stand(0);stand(1);stage=0;ate=false;dressed=[false,false];taken=false;book.visible=halo.visible=true;inv[0].length=inv[1].length=0;
const done=(title,detail)=>MISSIONS.push({title,detail,done:true});
if(n===0){startStory();return}
if(n===4){startKiss();return}
if(n>1){done('Find the notebook','It is somewhere near OS Academy.');taken=true;book.visible=halo.visible=false;inv[1].push('📘<small>Notebook</small>')}
if(n>2)done('Go to class','Both of you sit at the desks.');
showInv();
if(n===1){stage=1;setTask('Find the notebook','It is somewhere near OS Academy.')}
if(n===2){stage=2;setTask('Go to class','Both of you go inside OS Academy and sit at the desks.')}
if(n===3){stage=4;setTask('Go for a date','Step 1: Get dressed up. Each of you changes outfit at your own home.<br>Step 2: Find a café or diner and eat together.')}}
const tl=$('testlist');tl.innerHTML=['Opening scene','Find the notebook','Go to class','Go for a date','Kiss scene'].map((n,i)=>'<button data-m="'+i+'">'+n+'</button>').join('')+'<button data-m="-1">Back</button>';
$('test').onclick=()=>{$('main').hidden=true;tl.hidden=false};
tl.querySelectorAll('button').forEach(b=>b.onclick=()=>{const n=+b.dataset.m;tl.hidden=true;$('main').hidden=false;if(n>=0){showMenu(false);jumpTo(n)}});
function css(n){return '#'+n.toString(16).padStart(6,'0')}
function weave(g,kind){for(let y=0;y<256;y+=2){g.fillStyle=y%4?'rgba(255,255,255,.05)':'rgba(0,0,0,.09)';g.fillRect(0,y,256,1);g.fillRect(y,0,1,256)}
for(let i=0;i<2500;i++){g.fillStyle=i%2?'rgba(255,255,255,.09)':'rgba(0,0,0,.11)';g.fillRect(rnd(i+1)*256,rnd(i+2)*256,1.5,1.5)}
for(let i=0;i<7;i++){const x=rnd(i+kind)*256,gr=g.createLinearGradient(x-16,0,x+16,30);gr.addColorStop(0,'transparent');gr.addColorStop(.45,'rgba(0,0,0,.2)');gr.addColorStop(.6,'rgba(255,255,255,.12)');gr.addColorStop(1,'transparent');g.fillStyle=gr;g.fillRect(x-16,rnd(i+9)*150,32,70+rnd(i+4)*110)}}
function cloth(m,t,bump){m.map=t;m.bumpMap=t;m.bumpScale=bump||.004;m.color.set(0xffffff);m.needsUpdate=true}
const denim=base=>canvasTex(256,g=>{g.fillStyle=base;g.fillRect(0,0,256,256);g.strokeStyle='rgba(180,200,235,.16)';for(let i=-256;i<256;i+=4){g.beginPath();g.moveTo(i,0);g.lineTo(i+256,256);g.stroke()}weave(g,31);
g.strokeStyle='rgba(215,150,70,.8)';g.setLineDash([5,4]);[2,8,126,132].forEach(x=>{g.beginPath();g.moveTo(x,0);g.lineTo(x,256);g.stroke()})});
[[A,0x171412,'#1d1a19'],[S,0x1c2438,'#263a62']].forEach(([p,c,base])=>{const t=denim(base);t.repeat.set(1,1);p.traverse(o=>{if(o.isMesh&&o.material.color.getHex()===c)cloth(o.material,t,.006)})});
if(wallet.wear[0].top===undefined)tint.A.forEach(o=>cloth(o.material,topTex(['',0,'#2e221d','#2e221d','s'])));
if(wallet.wear[1].top===undefined){const t=topTex(['',0,'#f1e4da','#b01824','c']);tint.S.forEach(o=>cloth(o.material,t))}
// hairstyles
const HAIR=[['Original curls','Short crop','Side part','Spiky','Undercut','Curly top'],['Original long','Bob cut','Ponytail','High bun','Twin braids','Pixie cut']];
const HCOL=[['Black',0x14111a],['Brown',0x4a2c1c],['Chestnut',0x7a3f22],['Blonde',0xc9a056],['Burgundy',0x5e1524],['Blue',0x1f3470]];
const heads=who.map(c=>c.userData.hm.parent),ownHair=heads.map((h,i)=>h.children.filter(o=>o.isMesh&&o.material.color.getHex()===(i?0x2a1712:0x14111a))),styled=[null,null];
function setHair(i){const w=wallet.wear[i],n=w.hair||0,col=HCOL[w.hcol||0][1],h=heads[i];if(styled[i])h.remove(styled[i]);styled[i]=null;
ownHair[i].forEach(o=>o.visible=false);
const g=new THREE.Group();styled[i]=g;h.add(g);const streak=canvasTex(512,c=>{c.fillStyle='#b4b4b4';c.fillRect(0,0,512,512);for(let k=0;k<2600;k++){const v=60+Math.floor(rnd(k+i)*195),x=rnd(k+.3)*512,y=rnd(k+.7)*512;c.strokeStyle=`rgba(${v},${v},${v},.75)`;c.lineWidth=.6+rnd(k+.9)*1.6;c.beginPath();c.moveTo(x,y-70);c.quadraticCurveTo(x+rnd(k)*14-7,y,x+rnd(k+2)*10-5,y+80);c.stroke()}});
streak.repeat.set(3,1);const m=new THREE.MeshStandardMaterial({color:new THREE.Color(col).multiplyScalar(1.45),map:streak,bumpMap:streak,bumpScale:.006,roughness:.42,metalness:.12,side:THREE.DoubleSide});
const put_=(geo,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o);return o};
const tube_=(pts,r_)=>{const q=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>new THREE.Vector3(...a))),14,r_,5),U=q.attributes.uv;for(let k=0;k<U.count;k++)U.setXY(k,U.getY(k),U.getX(k));put_(q,0,0,0)};
const strand=(pts,r_)=>{tube_(pts,r_*.72);for(let f=0;f<5;f++)tube_(pts.map((a,k)=>a.map((v,d)=>v+(rnd(f*7+d*3+pts[0][0]*91+f)-.5)*r_*(k?2.6:.6))),r_*.2)};
const cap=(len,s)=>put_(new THREE.SphereGeometry(.18,32,18,0,6.283,0,Math.PI*len),0,.022,-.008,s,1.14*s,1.04*s).rotation.x=-.38;
cap(.41,1);put_(ball(.165),0,.025,-.036,1.05,1.08,.95);
for(let k=0;k<170;k++){const a=k*2.4,end=.55+rnd(k+4)*.75,front=Math.cos(a)>.45,e=front?Math.min(end,.72):end*1.5,pt=u=>{const th=.06+e*u,rr=.186+rnd(k)*.008;return[Math.sin(th)*Math.sin(a+u*.25)*rr,.022+Math.cos(th)*rr*1.14,Math.sin(th)*Math.cos(a+u*.25)*rr*1.02-.012]};tube_([pt(0),pt(.33),pt(.66),pt(1)],.0032)}
if(!i&&!n)for(let k=0;k<170;k++){const a=k*2.4,q=Math.sqrt((k+.5)/170)*1.7,x=Math.sin(q)*Math.sin(a),z=Math.sin(q)*Math.cos(a),y=Math.cos(q);if(z>.45&&y<.72)continue;
put_(new THREE.TorusGeometry(.024,.0065,5,12,5),x*.192,y*.2+.04,z*.185-.012).rotation.set(k,k*2,k*3)}
if(i&&!n){for(let k=0;k<17;k++){const a=Math.PI*(.5+k/16),x=Math.sin(a),z=Math.cos(a),o=(k%3)*.012;strand([[x*.1,.17,z*.1-.02],[x*.195,0,z*.175-.02],[x*(.2+o),-.24,z*.15-.05],[x*(.17-o),-.45-o*3,z*.14-.06]],.029)}
[-1,1].forEach(s=>strand([[0,.21,.08],[s*.11,.16,.145],[s*.172,0,.11],[s*.18,-.2,.085],[s*.15,-.36,.11]],.022))}
if(!i){if(n===2){for(let k=0;k<12;k++)strand([[-.09,.215,.12-k*.022],[.02,.265,.12-k*.022],[.15,.15,.11-k*.022]],.017)}
if(n===3)for(let k=0;k<40;k++){const a=k*2.4,q=Math.sqrt(k/40)*.13,x=Math.sin(a)*q,z=Math.cos(a)*q,y=.22-q*q*2;put_(new THREE.ConeGeometry(.025,.11,6),x*1.1,y+.03,z).rotation.set(z*4,0,-x*4)}
if(n===4){for(let k=0;k<14;k++)strand([[-.1+k*.015,.2,.13],[-.09+k*.015,.3,.04],[-.09+k*.014,.22,-.12]],.02)}
if(n===5)for(let k=0;k<110;k++){const a=k*2.4,q=Math.sqrt(k/110)*.15;put_(ball(.033),Math.sin(a)*q,.25-q*q*2.6+rnd(k)*.02,Math.cos(a)*q-.01)}}
else{const side=(len,back,count,r_)=>{for(let k=0;k<count;k++){const a=Math.PI*(.45+1.1*k/(count-1)),x=Math.sin(a),z=Math.cos(a);strand([[x*.1,.17,z*.1-.02],[x*.19,.02,z*.17-.02],[x*.19,len*.6,z*.16-back],[x*.15,len,z*.14-back]],r_)}};
const fringe=()=>[-1,1].forEach(s=>strand([[0,.21,.09],[s*.1,.17,.15],[s*.165,.04,.11]],.022));fringe();
if(n===1)side(-.17,.02,19,.03);
if(n===2){put_(ball(.05),0,.13,-.19);for(let k=0;k<9;k++){const d=(k-4)*.012;strand([[0,.13,-.19],[d,.12,-.29],[d*2,-.08,-.29],[d,-.3-rnd(k)*.08,-.22]],.022)}}
if(n===3){put_(ball(.095),0,.265,-.07);put_(new THREE.TorusGeometry(.075,.022,8,24),0,.235,-.065).rotation.x=1.35}
if(n===4)[-1,1].forEach(s=>{for(let k=0;k<11;k++)put_(ball(.043-k*.0017),s*(.155+k*.002)+(k%2?.012:-.012),-.03-k*.042,-.01+(k>3?(k-3)*.012:0),1,1.25,1);put_(ball(.022),s*.175,-.5,.09)});
if(n===5)for(let k=0;k<10;k++){const x=(k-4.5)*.028;strand([[x*.4,.225,0],[x+.03,.2,.13],[x+.05,.13,.165]],.016)}}
{const P=[],N=[],U=[];g.children.forEach(o=>{o.updateMatrix();const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(o.matrix);const a=q.attributes;for(let k=0;k<a.position.count;k++){P.push(a.position.getX(k),a.position.getY(k),a.position.getZ(k));N.push(a.normal.getX(k),a.normal.getY(k),a.normal.getZ(k));U.push(a.uv.getX(k),a.uv.getY(k))}});
const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));[...g.children].forEach(o=>g.remove(o));const o=new THREE.Mesh(q,m);o.castShadow=true;g.add(o)}}
[0,1].forEach(setHair);
[0,1].forEach(i=>{const w=wallet.wear[i];if(w.lux!==undefined)wearLux(i,w.lux)});
// salon building
const SX=48,SZ=51;[-5,5].forEach(d=>solid(SX+d,SZ,.3,10,4.6,0xf0b8c8));solid(SX,SZ+5,10.3,.3,4.6,0xf0b8c8);[-3.2,3.2].forEach(d=>solid(SX+d,SZ-5,3.6,.3,4.6,0xf0b8c8));slab(2.8,1.4,.3,0xf0b8c8,SX,3.9,SZ-5);
slab(10.8,.3,10.8,0x8a2f55,SX,4.75,SZ).castShadow=false;clad(9.6,.02,9.6,SX,.08,SZ,marble,0xfff0f4);clad(9.6,4.4,.04,SX,2.3,SZ+4.8,damask,0xe8b8c8);sign('GLOW HAIR SALON',SX,5.4,SZ-5.3);
[-3,0,3].forEach(d=>{const f=slab(1.6,2,.06,0xc9a24a,SX+d,2.2,SZ+4.7),mm=slab(1.4,1.8,.02,0xffffff,SX+d,2.2,SZ+4.65);mm.material=shine_(0xbfd8e8,.8);slab(1.8,.1,.5,0x6b3a28,SX+d,1.1,SZ+4.4);[-.5,0,.5].forEach((e,n)=>add(scene,tube(.07,.07,.28),[0x2b8a8a,0xd9486a,0xffd45c][n],SX+d+e,1.3,SZ+4.4));
slab(.8,.16,.8,0x222228,SX+d,.6,SZ+3);slab(.8,.9,.16,0x222228,SX+d,1.1,SZ+2.65);add(scene,tube(.09,.3,.5),0xcfd4da,SX+d,.3,SZ+3)});
[-1.8,1.8].forEach(d=>{for(let k=0;k<8;k++)add(scene,tube(.16,.16,.22),[0xffffff,0xc0283c,0xffffff,0x1f5fbf][k%4],SX+d,.9+k*.22,SZ-5.35)});
{const g=new THREE.Group();g.position.set(SX,.14,SZ-2);scene.add(g);const o=new THREE.Mesh(new THREE.RingGeometry(.9,1.2,32),new THREE.MeshBasicMaterial({color:0xff5a7d,side:THREE.DoubleSide}));o.rotation.x=-Math.PI/2;g.add(o)}
function drawSalon(){const i=cur,w=wallet.wear[i];shopEl.innerHTML='<div><h2>Glow Hair Salon</h2><p>Styling '+names[i]+'</p><section>'+HAIR[i].map((n,k)=>'<button data-s="'+k+'">✂️ '+n+((w.hair||0)===k?' ✓':'')+'</button>').join('')+'</section><p>Hair colour</p><section>'+HCOL.map(([n,c],k)=>'<button data-c="'+k+'" style="background:'+css(c)+'">'+n+((w.hcol||0)===k?' ✓':'')+'</button>').join('')+'</section><button data-x="1">Done</button></div>';
shopEl.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.x){shopEl.hidden=true;return}if(b.dataset.s!==undefined){w.hair=+b.dataset.s;if(w.hair)delete w.hat,wearHat(i,-1)}else w.hcol=+b.dataset.c;setHair(i);save();drawSalon()})}
PLACES.push({x:SX,z:SZ-2,r:1.7,label:'Salon',fn:()=>{shopEl.hidden=false;drawSalon();return 'Welcome to the salon'}});
DEST.splice(DEST.length-1,0,['Salon',48,43]);dest.innerHTML=DEST.map((d,n)=>'<button data-d="'+n+'">'+d[0]+'</button>').join('');dest.querySelectorAll('button').forEach(b=>b.onclick=()=>{const d=DEST[b.dataset.d];d.length>1?setMark(d[1],d[2]):clearMark()});
// beach
const sandT=canvasTex(256,g=>{g.fillStyle='#e8d3a2';g.fillRect(0,0,256,256);for(let i=0;i<5000;i++){g.fillStyle=['#f6e6bd','#cdb27d','#fff3d4','#b99c6a'][i%4];g.fillRect(rnd(i+5)*256,rnd(i+6)*256,2,2)}});sandT.repeat.set(30,11);
const sand=slab(200,.02,72,0xffffff,0,.08,197);sand.material.map=sandT;sand.material.bumpMap=sandT;sand.material.bumpScale=.05;
slab(8,.02,14,0x55555e,0,.1,160);
const seaG=new THREE.PlaneGeometry(500,180,100,36);seaG.rotateX(-Math.PI/2);
const sea=new THREE.Mesh(seaG,new THREE.MeshPhongMaterial({color:0x1b8fb8,specular:0xffffff,shininess:90,envMap:env,combine:THREE.MixOperation,reflectivity:.35,flatShading:true}));sea.position.set(0,.45,322);scene.add(sea);
const foam=[0,1,2].map(()=>{const f=new THREE.Mesh(box(200,.03,.7),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6}));f.position.y=.13;scene.add(f);return f});
walls.push([-110,110,232.5,234]);
for(let i=0;i<14;i++){const x=-92+i*14+rnd(i)*5,z=i%2?168+rnd(i+1)*8:214+rnd(i+2)*9;if(Math.abs(x)<9)continue;const lean=(rnd(i+3)-.5)*1.6;
  for(let k=0;k<7;k++)add(scene,tube(.2-k*.012,.23-k*.012,.85),k%2?0x8a6a45:0x75573a,x+lean*(k/7)**2,.4+k*.8,z);
  for(let k=0;k<8;k++){const a=k*.785,f=add(scene,new THREE.ConeGeometry(.55,3.2,4),0x2f7d3a,x+lean+Math.cos(a)*1.3,5.75,z+Math.sin(a)*1.3,1,1,.12);f.rotation.set(0,-a,-1.9)}
  add(scene,ball(.28),0x6b4a2a,x+lean,5.6,z);walls.push([x-.25,x+.25,z-.25,z+.25])}
[-55,-30,26,48,70].forEach((x,i)=>{const c=[0xe0453a,0x2f6fd0,0xf2b01e,0x9c4fc0,0x1fa58a][i];add(scene,tube(.05,.05,2.4),0xf2efe8,x,1.2,208);add(scene,new THREE.ConeGeometry(1.7,.7,10),c,x,2.6,208);
  [-1.1,1.1].forEach(d=>{slab(.75,.12,1.8,c,x+d,.45,209);slab(.75,.9,.12,c,x+d,.75,208.1).rotation.x=-.35});add(scene,ball(.3),c,x+2.2,.35,212)});
[-78,82].forEach((x,i)=>{[-1.3,1.3].forEach(a=>[-1.3,1.3].forEach(b=>slab(.18,2.6,.18,0xf2efe8,x+a,1.3,190+b)));slab(3.4,.2,3.4,0xc98a55,x,2.6,190);slab(2.6,1.6,2.6,i?0x2f6fd0:0xe0453a,x,3.5,190);add(scene,new THREE.ConeGeometry(2.6,1,4),0xf2efe8,x,4.8,190).rotation.y=.785});
[[-12,218,0],[12,218,0]].forEach(([x,z,ry])=>{bp.push([x,z,ry]);slab(1.8,.08,.55,0x9a633c,x,.42,z);slab(1.8,.45,.08,0x9a633c,x,.85,z-.36);[-.82,.82].forEach(d=>slab(.08,.42,.5,0x2b2b30,x+d,.2,z))});
sign('PARALLEL BEACH',0,3.4,166);[-2.8,2.8].forEach(x=>slab(.2,3.2,.2,0x6b4a2a,x,1.6,166.1));
function seaStep(t){if(who[cur].position.z<80)return;const P=seaG.attributes.position,s=t*.0016;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i);P.setY(i,Math.sin(x*.16+s)*.16+Math.sin(z*.3-s*1.7)*.2)}P.needsUpdate=true;
  foam.forEach((f,i)=>{const k=(t*.00012+i/3)%1;f.position.z=232-k*6;f.material.opacity=.7*(1-k)})}
// slightly fairer skin for the two main characters
who.forEach((c,i)=>{const done=new Set(),skin=[0x7c5030,0x895938][i];c.traverse(o=>{if(!o.isMesh||done.has(o.material))return;if(o===c.userData.hm){o.material.color.setScalar(1.13);done.add(o.material)}else if(o.material.color.getHex()===skin){o.material.color.multiplyScalar(1.13);done.add(o.material)}})});
DEST.splice(DEST.length-1,0,['Beach',0,200]);dest.innerHTML=DEST.map((d,n)=>'<button data-d="'+n+'">'+d[0]+'</button>').join('');dest.querySelectorAll('button').forEach(b=>b.onclick=()=>{const d=DEST[b.dataset.d];d.length>1?setMark(d[1],d[2]):clearMark()});
// Mission 4: Beach Sunset
let sawKiss=false,snapAt=0;
function talk(lines,shot,done){ph.hidden=true;shopEl.hidden=true;drive=null;cut={talk:true,i:0,t:0,lines,shot,done};box_.hidden=false;$('next').hidden=false;HUD().forEach(e=>e.style.visibility='hidden');talkLine()}
function talkLine(){const[n,l]=cut.lines[cut.i];$('who_').textContent=n;$('line').textContent=l;$('next').textContent='Next'}
function talkEnd(){const done=cut.done;cut=null;box_.hidden=true;HUD().forEach(e=>e.style.visibility='');done()}
const firstNext=$('next').onclick,firstSkip=$('skip').onclick;
$('next').onclick=()=>{if(cut&&cut.talk){if(++cut.i>=cut.lines.length)talkEnd();else talkLine()}else firstNext()};
$('skip').onclick=()=>cut&&cut.talk?talkEnd():firstSkip();
function talkStep(t,dt){cut.t+=dt;for(const n in keys)keys[n]=false;jx=jy=0;peds.forEach(w=>{if(w.g.position.distanceTo(A.position)<12)w.g.visible=false});cut.shot(t,dt)}
function beachIntro(){stand(0);stand(1);
  talk([['Sanchita','I don’t want to go home yet…'],['Ayushman','Then let’s go to the beach.'],['Sanchita','Right now? With you? Yes!'],['Ayushman','Come on. We can still catch the sunset.']],
  ()=>{A.position.set(-4.45,0,-13);S.position.set(-3.55,0,-13);A.rotation.set(0,.25,0);S.rotation.set(0,-.25,0);const d=3.6*Math.max(1,.9/cam.aspect);cam.position.set(-4+Math.sin(cut.t*.25)*.6,1.8,-13+d);cam.lookAt(-4,1.25,-13)},
  ()=>{stage=7;setTask('Beach Sunset','Step 1: Go to the beach together. The red car is nearby.<br>Step 2: Sit together on a bench facing the sea.<br>Step 3: Take a selfie.');setMark(0,200)})}
const onBeach=i=>seated[i]&&bp[seated[i].b][1]===218;
function beachNote(text){MISSIONS[3].detail=text;buzz()}
function beachEnd(){const b=seated[0].b,x=bp[b][0],z=218,head=S.userData.hm.parent;snapAt=0;
  talk([['Sanchita','It’s beautiful…'],['Ayushman','Yeah. It really is.'],['Sanchita','You’re not even looking at the sunset.'],['Ayushman','I know.'],['','She rests her head on his shoulder, and for a while neither of them says a word.']],
  ()=>{clock=117;seated[0]={b,off:-.3};seated[1]={b,off:.3};const k=Math.min(1,cut.i/3+(cut.i>3?1:0));head.rotation.z+=(k*.38-head.rotation.z)*.04;
    const d=Math.max(3,1.7/cam.aspect);if(cut.i%2===0&&cut.i<4){cam.position.set(x+1.1,1.5,z+d);cam.lookAt(x,1.05,z)}else{cam.position.set(x-1.4-Math.min(1,cut.t*.05),1.9,z-d);cam.lookAt(x,1.1,z+4)}},
  ()=>{head.rotation.z=0;stage=10;complete(3)})}
function beachStep(t){
  if(cut){if(cut.kiss)sawKiss=true;return}
  if(sawKiss){sawKiss=false;if(stage===6){offer('Beach Sunset','A drive to the sea with Sanchita.',beachIntro);return}}
  if(stage===7&&A.position.z>162&&S.position.z>162&&A.position.distanceTo(S.position)<9&&!drive){stage=8;clearMark();beachNote('✅ Step 1: You reached the beach.<br>Step 2: Sit together on a bench facing the sea.<br>Step 3: Take a selfie.')}
  else if(stage===8&&onBeach(0)&&onBeach(1)&&seated[0].b===seated[1].b){stage=9;snapAt=0;beachNote('✅ Steps 1 and 2 done.<br>Step 3: Open the phone camera and tap Capture.')}
  else if(stage===9&&snapAt&&t-snapAt>1500&&onBeach(0)&&onBeach(1))beachEnd()}
$('snap').addEventListener('click',()=>{if(stage===9)snapAt=performance.now()});
{const list=$('testlist'),b=document.createElement('button');b.textContent='Mission 4: Beach Sunset';list.append(b);
  b.onclick=()=>{list.hidden=true;$('main').hidden=false;showMenu(false);jumpTo(3);sawKiss=false;MISSIONS[2].done=true;stage=6;beachIntro()}}
// sea and sand detail
const waterT=canvasTex(512,g=>{g.fillStyle='#808080';g.fillRect(0,0,512,512);for(let i=0;i<900;i++){const x=rnd(i+2)*512,y=rnd(i+3)*512,w=14+rnd(i+4)*50,v=rnd(i+5)<.5?40:215;g.strokeStyle=`rgba(${v},${v},${v},.35)`;g.lineWidth=2+rnd(i+6)*4;g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x,y-7,x+w,y);g.stroke()}});
const waterN=normalMap(waterT,2.4);waterN.repeat.set(16,6);
const colT=canvasTex(512,g=>{g.fillStyle='#d6f0f4';g.fillRect(0,0,512,512);for(let i=0;i<500;i++){g.fillStyle=i%7?'rgba(20,90,130,.16)':'rgba(255,255,255,.75)';g.beginPath();g.ellipse(rnd(i+11)*512,rnd(i+12)*512,i%7?30:9,i%7?5:1.6,0,0,7);g.fill()}});colT.repeat.set(9,4);
Object.assign(sea.material,{map:colT,normalMap:waterN,flatShading:false,shininess:180,reflectivity:.42});sea.material.color.set(0x1786ad);sea.material.needsUpdate=true;
const rip=canvasTex(512,g=>{g.fillStyle='#808080';g.fillRect(0,0,512,512);for(let y=0;y<512;y+=14){g.strokeStyle='rgba(230,230,230,.6)';g.lineWidth=5;g.beginPath();for(let x=0;x<=512;x+=16)g.lineTo(x,y+Math.sin(x*.05+y)*5);g.stroke()}for(let i=0;i<2500;i++){g.fillStyle=i%2?'#bbb':'#444';g.fillRect(rnd(i)*512,rnd(i+1)*512,3,3)}});
const ripN=normalMap(rip,1.6);ripN.repeat.set(14,5);sand.material.bumpMap=null;sand.material.normalMap=ripN;sand.material.needsUpdate=true;
slab(200,.02,7,0xb59a6c,0,.1,229.5).material.roughness=.25;
for(let i=0;i<160;i++)add(scene,ball(.05+rnd(i+70)*.07),[0xfff1e0,0xf2c4b0,0xd8d0c0,0x9a8a78][i%4],rnd(i+71)*190-95,.11,200+rnd(i+72)*31,1,.35,.8).castShadow=false;
function waves(t){if(who[cur].position.z<80)return;const P=seaG.attributes.position,s=t*.0015;
  for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),shore=Math.min(1,(z+90)/30),roll=Math.pow(Math.max(0,Math.sin(z*.17+s*1.6+Math.sin(x*.04)*1.5)),3);
    P.setY(i,shore*(roll*1.05+Math.sin(x*.16+s)*.14+Math.sin(x*.37-z*.23+s*1.9)*.08))}
  P.needsUpdate=true;seaG.computeVertexNormals();waterN.offset.set(t*.000012,-t*.00004);colT.offset.set(Math.sin(t*.0001)*.05,-t*.000018)}
// wardrobe app on the phone
const ward=document.createElement('div');ward.id='ward';ward.hidden=true;ward.style.cssText='flex:1;width:90%;overflow:auto;text-align:center';$('mis').after(ward);
{const b=document.createElement('button');b.innerHTML='👕<br>Wardrobe';$('home').append(b);b.onclick=()=>openApp('ward')}
function defaultTop(i){const t=topTex(i?['',0,'#f1e4da','#b01824','c']:['',0,'#2e221d','#2e221d','s']);t.repeat.set(1.75,1.125);(i?tint.S:tint.A).forEach(o=>cloth(o.material,t))}
function drawWard(){const i=cur,w=wallet.wear[i],item=(k,n,label,on)=>'<button data-k="'+k+'" data-n="'+n+'">'+label+(on?' ✓':'')+'</button>';
  ward.innerHTML='<h3>'+names[i]+'</h3>'+item('def',0,'Default outfit',w.top===undefined&&w.lux===undefined)+item('nohat',0,'No hat',w.hat===undefined)+wallet.own[i].map(id=>{const k=id.slice(0,3),n=+id.slice(3),L=KIND[k];return L?item(k,n,L[1]+L[0][n][0],w[k]===n):''}).join('')+(wallet.own[i].length?'':'<p>Buy clothes and hats at the stores to see them here.</p>');
  ward.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.k,n=+b.dataset.n;
    if(k==='nohat'){delete w.hat;wearHat(i,-1)}else if(k==='hat'){w.hat=n;wearHat(i,n)}else{delete w.lux;wearLux(i,-1);delete w.top;defaultTop(i);if(k==='top'){w.top=n;wearTop(i,n)}if(k==='lux'){w.lux=n;wearLux(i,n)}}save();drawWard()})}
// Mission 5: Walk Me Home
let fph=0,said=0;
function walkIntro(){stand(0);stand(1);
  talk([['Sanchita','It’s getting late…'],['Ayushman','I’ll walk you home.'],['Sanchita','Walk? Not drive?'],['Ayushman','Walking takes longer.']],
  ()=>{A.position.set(-4.45,0,-13);S.position.set(-3.55,0,-13);A.rotation.set(0,.25,0);S.rotation.set(0,-.25,0);const d=3.6*Math.max(1,.9/cam.aspect);cam.position.set(-4,1.8,-13+d);cam.lookAt(-4,1.25,-13)},
  ()=>{if(cur!==0)swap();A.position.set(-24,0,-8);S.position.set(-23,0,-8);clock=112;yaw=-2.2;said=0;stage=12;setTask('Walk Me Home','Walk Sanchita to her home. She walks beside you, so don’t run too far ahead.');setMark(14,20)})}
let pending=null;
function offer(title,detail,go){pending={title,detail,go};buzz()}
const baseMissions=showMissions;
showMissions=function(){baseMissions();if(!pending)return;const box=$('mis');if(!MISSIONS.length)box.innerHTML='<h3>2428 Missions</h3>';
  const card=document.createElement('div');card.style.cssText='border:2px solid #ffd45c;border-radius:12px;padding:8px;background:#0006';
  card.innerHTML='<b>New: '+pending.title+'</b><p>'+pending.detail+'</p>';
  const b=document.createElement('button');b.textContent='▶ Start Mission';b.style.cssText='background:#d9487a;color:#fff';
  b.onclick=()=>{if(cut||!pending)return;const go=pending.go;pending=null;openApp('');ph.hidden=true;$('phoneBtn').classList.remove('buzz');go()};
  card.append(b);box.querySelector('h3').after(card)};
const kick={x:0,z:0};let treeCool=0;
function trunks(){return [...spots.map(([x,z,s])=>[x,z,.28*s]),...crowns.map(g=>[g.position.x,g.position.z,.24*g.scale.x])]}
var TR;
function impactStep(dt){TR=TR||trunks();treeCool-=dt;
  if(drive){const x=mine.position.x+kick.x*dt,z=mine.position.z+kick.z*dt;if(!hits(x,z,.8))mine.position.set(x,0,z)}
  const fade=Math.exp(-4*dt);kick.x*=fade;kick.z*=fade;
  if(drive){const h=moveH,f=speed<0?-1.4:1.4,fx=mine.position.x+Math.sin(h)*f,fz=mine.position.z+Math.cos(h)*f;
    const tree=treeCool<=0&&Math.abs(speed)>.4&&TR.find(([x,z,r_])=>Math.hypot(fx-x,fz-z)<r_+.8);
    if(tree){const dir=Math.sin(h)*(tree[1]-mine.position.z)-Math.cos(h)*(tree[0]-mine.position.x)>0?1:-1,hard=Math.min(1,Math.abs(speed)/15);
      mine.rotation.y+=dir*(.25+hard*.4);moveH=mine.rotation.y;speed*=-.25;shake=.25+hard*.4;treeCool=.7;$('msg').textContent='You hit a tree!'}}
  else who.forEach(c=>TR.forEach(([x,z,r_])=>{const dx=c.position.x-x,dz=c.position.z-z,d=Math.hypot(dx,dz),m=r_+.28;if(d<m&&d>0){c.position.x=x+dx/d*m;c.position.z=z+dz/d*m}}))}
function follow(dt){const lead=who[cur],f=who[1-cur],dx=lead.position.x-f.position.x,dz=lead.position.z-f.position.z,d=Math.hypot(dx,dz),go=d>1.25&&!seated[1-cur];
  if(go){const sp=Math.min(4.6,(d-1)*2.2);f.position.x+=dx/d*sp*dt;f.position.z+=dz/d*sp*dt;f.rotation.y=Math.atan2(dx,dz);collide(f.position);fph+=dt*sp*3.6;
    const m=Math.min(.6,sp*.22);f.userData.legs.forEach((l,j)=>{const q=fph+j*Math.PI;l.rotation.x=m*Math.sin(q);l.userData.k.rotation.x=Math.max(0,-Math.cos(q))*m*1.6});f.userData.arms.forEach((a,j)=>a.rotation.x=-m*.8*Math.sin(fph+j*Math.PI))}
  if(d>9)$('msg').textContent='Wait for '+names[1-cur]+'!'}
function walkEnd(){clearMark();
  talk([['Sanchita','This is me.'],['Ayushman','Yeah… goodnight.'],['Sanchita','Text me when you reach home.'],['Ayushman','I will.'],['','He stays at the gate long after the door has closed.']],
  ()=>{const d=Math.max(4,2.2/cam.aspect);S.visible=cut.i<4;S.position.set(14.55,0,20.6);A.position.set(13.45,0,20.6);S.rotation.set(0,cut.i>1&&cut.i<4?-1.2:-1.45,0);A.rotation.set(0,1.45,0);if(cut.i===4)A.rotation.y=.1;
    [A,S].forEach(p=>p.userData.legs.forEach(l=>{l.rotation.x=0;l.userData.k.rotation.x=0}));cam.position.set(14,1.8,20.6-d+(cut.i===4?-Math.min(2,cut.t*.08):0));cam.lookAt(14,1.3,20.6)},
  ()=>{S.visible=true;S.position.set(14.55,0,20);stage=15;complete(4)})}
function homeStep(t,dt){if(cut)return;
  if(stage===10){stage=11;offer('Walk Me Home','It is getting late. Take Sanchita home.',walkIntro)}
  else if(stage===12){follow(dt);const d=Math.hypot(who[cur].position.x-14,who[cur].position.z-20);
    if(!said&&d<30){said=1;$('msg').textContent='Sanchita: “Can we walk a little slower?”'}
    if(d<3&&A.position.distanceTo(S.position)<3.5)walkEnd()}}
{const list=$('testlist'),b=document.createElement('button');b.textContent='Mission 5: Walk Me Home';list.append(b);
  b.onclick=()=>{list.hidden=true;$('main').hidden=false;showMenu(false);jumpTo(3);sawKiss=false;MISSIONS[2].done=true;MISSIONS.push({title:'Beach Sunset',detail:'A quiet evening by the sea.',done:true});stage=11;walkIntro()}}
foam.forEach(f=>f.position.z=231);
// traffic lights
const SIG=[[12,12,'x',0],[-12,-45,'x',8],[-30,-16,'z',4]];
const signals=SIG.map(([x,z,axis,off])=>{const lamps=[0xff2a2a,0xffc02a,0x2aff5a].map(c=>new THREE.MeshBasicMaterial({color:c})),ax=axis==='x';
  slab(ax?.35:7.4,.02,ax?7.4:.35,0xf4f4f4,x,.115,z);
  for(let k=-3;k<=3;k++)slab(ax?1.6:.55,.02,ax?.55:1.6,0xf4f4f4,x+(ax?1.6:k),.115,z+(ax?k:1.6));
  [-4.6,4.6].forEach(s=>{const px=x+(ax?0:s),pz=z+(ax?s:0);slab(.16,3.6,.16,0x22232a,px,1.8,pz);slab(.42,1.15,.42,0x15161c,px,4,pz);
    lamps.forEach((m,n)=>{const o=new THREE.Mesh(box(ax?.48:.24,.24,ax?.24:.48),m);o.position.set(px,4.36-n*.36,pz);scene.add(o)})});
  return {x,z,ax,off,lamps,state:2}});
const LC=[[0xff2a2a,0x3a0808],[0xffc02a,0x3a2a08],[0x2aff5a,0x083a14]];
function redAhead(g,dx,dz){return signals.some(s=>{if(s.state!==0||(s.ax?Math.abs(dx):Math.abs(dz))<.9)return false;const along=s.ax?(s.x-g.position.x)*Math.sign(dx):(s.z-g.position.z)*Math.sign(dz),side=s.ax?Math.abs(g.position.z-s.z):Math.abs(g.position.x-s.x);return side<4.2&&along>1.5&&along<5})}
const lastAt=new THREE.Vector3();
// motorbike
const car1=mine,bike=new THREE.Group(),steer=new THREE.Group();bike.rotation.order='YXZ';
{const M=(c,r_,met,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r_,metalness:met,envMap:envPBR,envMapIntensity:.7,...o});
const T=carTex(),paint=M(0x1857a8,.18,.65,{map:T.flake}),blk=M(0x131316,.75,.1),chr=M(0xd5dae0,.18,.95),eng=M(0x55585e,.4,.8),gold=M(0xc9a24a,.3,.9),tyre=M(0x222226,.92,0,{map:T.tyre.map,bumpMap:T.tyre.map,bumpScale:.02,envMapIntensity:.1});
const leather=canvasTex(128,g=>{g.fillStyle='#1c1a1a';g.fillRect(0,0,128,128);for(let i=0;i<900;i++){g.fillStyle=i%2?'#282425':'#121010';g.fillRect(rnd(i)*128,rnd(i+9)*128,2,2)}g.strokeStyle='#8a7a66';g.setLineDash([4,4]);[20,108].forEach(y=>{g.beginPath();g.moveTo(0,y);g.lineTo(128,y);g.stroke()})}),seat=M(0xffffff,.65,.05,{map:leather,bumpMap:leather,bumpScale:.01});
const P=(par,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;par.add(o);return o};
const rod=(par,a,b,r_,m)=>{const va=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(va),o=P(par,new THREE.CylinderGeometry(r_,r_,d.length(),12),m,0,0,0);o.position.copy(va).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())};
const pipe=(par,pts,r_,m)=>P(par,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>new THREE.Vector3(...a))),24,r_,10),m,0,0,0);
function wheel(par,z){const w=new THREE.Group();w.position.set(0,.45,z);par.add(w);(bike.userData.wheels||(bike.userData.wheels=[])).push(w);
  [[.36,.095,tyre],[.27,.022,chr],[.245,.012,gold]].forEach(([R,t_,m])=>P(w,new THREE.TorusGeometry(R,t_,16,40),m,0,0,0).rotation.y=Math.PI/2);
  P(w,tube(.065,.065,.2),eng,0,0,0).rotation.z=Math.PI/2;P(w,tube(.17,.17,.014),chr,.09,0,0).rotation.z=Math.PI/2;
  for(let k=0;k<12;k++){const a=k*Math.PI/6;rod(w,[k%2?.05:-.05,0,0],[0,Math.cos(a+.3)*.26,Math.sin(a+.3)*.26],.008,chr)}}
steer.position.set(0,0,.5);bike.add(steer);wheel(steer,.36);wheel(bike,-.82);
[-.13,.13].forEach(x=>{rod(steer,[x,.45,.36],[x,.82,.23],.045,chr);rod(steer,[x,.8,.24],[x,1.24,.06],.032,gold);rod(steer,[x*1.6,1.3,.02],[x*3,1.5,-.02],.01,chr);P(steer,ball(.055),chr,x*3.1,1.52,-.02).scale.set(1.2,.75,.35);P(steer,ball(.035),M(0xff9a1f,.3,.2,{emissive:0x7a3f00}),x*2,1.08,.2)});
pipe(steer,[[-.42,1.26,-.04],[-.2,1.3,.06],[0,1.22,.08],[.2,1.3,.06],[.42,1.26,-.04]],.022,chr);[-.4,.4].forEach(x=>rod(steer,[x-.08,1.265,-.03],[x+.08,1.265,-.045],.036,blk));
P(steer,ball(.15),paint,0,1.1,.2).scale.set(1,1,1.05);P(steer,ball(.11),new THREE.MeshBasicMaterial({color:0xfff6d0}),0,1.1,.28).scale.z=.5;P(steer,new THREE.TorusGeometry(.115,.018,10,28),chr,0,1.1,.33);
P(steer,new THREE.TorusGeometry(.49,.045,8,24,1.7),paint,0,.45,.36).rotation.set(0,-Math.PI/2,.55);
P(bike,new THREE.TorusGeometry(.5,.055,8,24,1.6),paint,0,.45,-.82).rotation.set(0,-Math.PI/2,.8);
P(bike,ball(.3),paint,0,.95,.14).scale.set(.78,.68,1.35);P(bike,tube(.05,.05,.03),chr,0,1.16,.18);[-.21,.21].forEach(x=>P(bike,box(.035,.09,.34),chr,x*1.05,.96,.14));
P(bike,box(.3,.11,.55),seat,0,.9,-.34);P(bike,box(.27,.11,.34),seat,0,.97,-.73).rotation.x=.18;P(bike,ball(.19),paint,0,.86,-.98).scale.set(.8,.6,1.5);
P(bike,box(.3,.28,.4),eng,0,.56,.04);for(let k=0;k<6;k++)P(bike,box(.38,.018,.34),chr,0,.62+k*.036,.1);[-.17,.17].forEach(x=>{P(bike,tube(.13,.13,.06),chr,x,.5,-.04).rotation.z=Math.PI/2;
  rod(bike,[x*.8,.45,-.82],[x*.8,.6,-.15],.035,blk);rod(bike,[x,.5,-.72],[x,.92,-.56],.035,chr);for(let k=0;k<5;k++)P(bike,new THREE.TorusGeometry(.05,.012,8,16),gold,x,.62+k*.05,-.66+k*.022).rotation.x=1.2;
  rod(bike,[x,.42,-.1],[x*2,.42,-.1],.022,blk)});
pipe(bike,[[.14,.62,.26],[.2,.38,.2],[.22,.34,-.2],[.23,.42,-.6]],.036,chr);rod(bike,[.23,.42,-.55],[.25,.55,-1.18],.085,chr);P(bike,ball(.06),blk,.25,.55,-1.19);
rod(bike,[0,1.08,.56],[0,.75,-.1],.04,blk);P(bike,box(.14,.08,.04),new THREE.MeshBasicMaterial({color:0xff2a2a}),0,.9,-1.26);P(bike,new THREE.PlaneGeometry(.3,.3),T.plate,0,.7,-1.28).rotation.y=Math.PI}
function roll(v,turn,dt){const u=v.userData,p=v.position;if(!u.wheels)return;if(u.px!==undefined){const h=v.rotation.y,d=(p.x-u.px)*Math.sin(h)+(p.z-u.pz)*Math.cos(h);if(Math.abs(d)<3)u.a=(u.a||0)+d/.43}u.px=p.x;u.pz=p.z;
  u.wheels.forEach(w=>{w.rotation.x=u.a||0;if(w.userData.front)w.rotation.y+=(-turn*.42-w.rotation.y)*Math.min(1,dt*8)})}
bike.position.set(2,0,9.5);bike.rotation.y=Math.PI/2;scene.add(bike);
function lightStep(t){
  if(!drive){const p=who[cur].position;mine=p.distanceTo(bike.position)<p.distanceTo(car1.position)?bike:car1}
  signals.forEach(s=>{const k=(t/1000+s.off)%16;s.state=k<8?2:k<10?1:0;s.lamps.forEach((m,n)=>m.color.setHex(LC[n][n===s.state?0:1]))});
  if(drive){const p=mine.position;signals.forEach(s=>{const a=s.ax?lastAt.x-s.x:lastAt.z-s.z,b=s.ax?p.x-s.x:p.z-s.z,side=s.ax?Math.abs(p.z-s.z):Math.abs(p.x-s.x);
    if(s.state===0&&side<4.4&&a*b<0&&lastAt.distanceTo(p)<5){wallet.money=Math.max(0,wallet.money-50);paintCash();save();$('msg').textContent='Red light! Fine ₹50'}})}
  lastAt.copy(mine.position);
  const dt=Math.min(.05,(t-(lightStep.t||t))/1000);lightStep.t=t;
  const turn=drive?Math.max(-1,Math.min(1,(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+jx)):0;
  [car1,bike,...traffic.map(c=>c.g)].forEach(v=>roll(v,v===mine?turn:0,dt));
  steer.rotation.y=mine===bike?steer.rotation.y+(-turn*.4-steer.rotation.y)*Math.min(1,dt*8):0;
  bike.rotation.z+=((mine===bike?turn*Math.min(1,Math.abs(speed)/10)*.16:0)-bike.rotation.z)*Math.min(1,dt*6)}
// get in / out animation, ragdoll, Mission 6
let crashV=0,was=null,anim=null,lastSeat=[new THREE.Vector3(),new THREE.Vector3()],rag=[null,null];
function knock(i,vx,vz,up){const c=who[i],sp=Math.hypot(vx,vz)||1;seated[i]=null;
  rag[i]={t:0,dx:vx/sp,dz:vz/sp,dist:Math.min(4,1+sp*.22),lift:Math.min(.8,up*.1),x:c.position.x,z:c.position.z,h:Math.atan2(-vx,-vz)}}
const smooth=(a,b,t)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)};
function pose(t,keys_){let n=1;while(n<keys_.length-1&&t>keys_[n][0])n++;const a=keys_[n-1],b=keys_[n],k=smooth(a[0],b[0],t);return a.map((v,j)=>v+(b[j]-v)*k)}
// time, lean, hip height, left leg, right leg, left knee, right knee, arm raise, arm spread
const FALL=[[0,0,1,0,0,0,0,0,.09],[.22,-.45,1.12,-.5,.15,.6,.3,-1.5,.7],[.5,-1.15,.9,-1,-.45,1.1,.7,-2.5,.8],[.75,-1.57,.17,-.55,-.2,.7,.4,-2.7,1],[.92,-1.5,.27,-.7,-.35,1,.6,-2.2,1.1],[1.15,-1.57,.17,-.15,-.75,.2,1.5,-2.9,1],[2.1,-1.57,.17,-.1,-.7,.15,1.4,-2.8,.9],[2.75,-.35,.2,-1.3,-1.45,.5,1.1,.75,.3],[3.3,.45,.55,-1.5,-.3,1.9,1.6,-.6,.2],[3.9,0,1,0,0,0,0,0,.09]];
function ragStep(i,dt){const r_=rag[i],c=who[i];r_.t+=dt;const[,lean_,hip,ll,rl,lk,rk,arm,spread]=pose(r_.t,FALL);
  const want=r_.dist*(1-Math.pow(1-Math.min(1,r_.t/1.15),2)),step=want-(r_.moved||0);r_.moved=want;
  if(!hits(r_.x+r_.dx*step,r_.z+r_.dz*step,.3)){r_.x+=r_.dx*step;r_.z+=r_.dz*step}
  const air=r_.t<.75?Math.sin(Math.PI*r_.t/.75)*r_.lift:0,s=c.scale.y,fx=Math.sin(r_.h),fz=Math.cos(r_.h),off=Math.sin(lean_)*s;
  c.rotation.set(lean_,r_.h,0);c.position.set(r_.x-fx*off,hip*s+air-Math.cos(lean_)*s,r_.z-fz*off);
  const flail=r_.t<.75?Math.sin(r_.t*22)*.35:0;
  c.userData.legs.forEach((l,j)=>{l.rotation.set((j?rl:ll)+(j?-flail:flail),0,0);l.userData.k.rotation.set(j?rk:lk,0,0)});
  c.userData.arms.forEach((a,j)=>{const side=j?1:-1;a.rotation.set(arm+(j?flail:-flail),0,side*spread);a.userData.k.rotation.set(-.25-(r_.t<1?.5:0),0,0)});
  if(r_.t>=3.9){rag[i]=null;c.position.y=0;c.rotation.set(0,r_.h,0)}}
function moveStep(t,dt){
  if(crashV&&drive){const h=mine.rotation.y,riders=drive.slice();drive=null;anim=null;was=null;riders.forEach((i,n)=>knock(i,Math.sin(h)*crashV*.55+(n?1.5:-1.5),Math.cos(h)*crashV*.55,3.5+Math.abs(crashV)*.18));crashV=0;speed=0;$('msg').textContent='Crash! Ouch…'}
  crashV=0;
  if(!!drive!==!!was){const ids=drive||was;anim={ids,t:0,from:ids.map(i=>drive?who[i].position.clone().setY(0):lastSeat[i].clone()),out:!drive}}was=drive?drive.slice():null;
  if(anim){anim.t+=dt;const k=Math.min(1,anim.t/1),e=k*k*(3-2*k);if(drive)speed=0;
    anim.ids.forEach((i,n)=>{const c=who[i],end=c.position.clone();c.position.lerpVectors(anim.from[n],end,e);c.position.y+=Math.sin(Math.PI*k)*.55;
      const step=Math.sin(Math.PI*k);c.userData.legs.forEach((l,j)=>{const sit=anim.out?1-e:e;l.rotation.x=-1.57*sit-(j?step*.9:0);l.userData.k.rotation.x=1.3*sit+(j?step*1.2:0)});
      c.userData.arms.forEach(a=>a.rotation.x=-.9*step-(anim.out?0:e))});if(k>=1)anim=null}
  else if(drive)drive.forEach(i=>lastSeat[i].copy(who[i].position));
  who.forEach((c,i)=>{if(!rag[i])return;if(cut){rag[i]=null;c.position.y=0;c.rotation.set(0,c.rotation.y,0);return}if(drive)drive=null;ragStep(i,dt)});
  if(rag[cur]){for(const n in keys)keys[n]=false;jx=jy=0}
  mission6(t,dt)}
// Mission 6
function makeBiker(i){const u=bike.userData;bike.userData={};const g=bike.clone(true);bike.userData=u;const w=walker(i*2);scene.remove(w.g);g.add(w.g);w.g.position.set(0,1.02-w.g.scale.y,-.1);w.g.rotation.set(0,0,0);w.legs.forEach(l=>{l.rotation.x=-1.57;l.userData.k.rotation.x=1.3});w.arms.forEach(a=>a.rotation.x=-1.1);g.visible=false;scene.add(g);return g}
const bikers=[0,1,2].map(makeBiker),pals=[1,2,3].map((n,i)=>{const w=walker(n*2);w.g.position.set(128.6+i*1.4,0,22.5);w.g.rotation.y=Math.PI;w.g.visible=false;return w.g});
let rest=0,hitsTaken=0;
function resetTrouble(){bikers.forEach(b=>b.visible=false);pals.forEach(p=>p.visible=false);S.visible=true;rag=[null,null]}
function troubleIntro(){resetTrouble();if(MISSIONS.length&&MISSIONS[MISSIONS.length-1].title==='Trouble on the Road')MISSIONS.pop();stand(0);stand(1);drive=null;clock=124;
  talk([['','Another evening walk home…'],['','VROOOM! Three bikes pull up beside them.'],['Sanchita','Ayushman… let’s go back. They look scary.'],['Ayushman','Don’t worry. I’m here. Go home. Fast.'],['Sanchita','No… I can’t leave you here!'],['Ayushman','Please. Just go.']],
  ()=>{A.position.set(-110,0,10.5);S.position.set(-111.2,0,10.5);const face=cut.i>2;A.rotation.set(0,face?-1.57:1.2,0);S.rotation.set(0,face?1.57:1.2,0);
    bikers.forEach((b,n)=>{b.visible=cut.i>0;b.position.x+=((-106+n*1.7)-b.position.x)*.05;b.position.z=13.1-n*.4;b.rotation.y=-1.57});if(cut.i===0)bikers.forEach(b=>b.position.x=-80);
    const d=Math.max(6,5/cam.aspect);cam.position.set(-108.5,2.3,10.5-d);cam.lookAt(-108.5,1.1,11.5)},
  ()=>{if(cur!==0)swap();A.position.set(-110,0,10.5);bike.position.set(-107.5,0,10.5);bike.rotation.set(0,Math.PI/2,0);yaw=-Math.PI/2;S.visible=false;S.position.set(14,0,20);bikers.forEach((b,n)=>{b.visible=true;(b.userData.h=1.57,b.userData.v=0,b.position.set(-125-n*3,0,10+n*2.5))});pals.forEach(p=>p.visible=true);rest=2.5;hitsTaken=0;stage=22;setTask('Trouble on the Road','Sanchita is safely home. RUN to your friends at Fresh Mart. It is a long way. Take the bike beside you or run. Five hits and you fail.');setMark(130,22);run=true;$('run').setAttribute('aria-pressed','true')})}
function troubleEnd(){clearMark();drive=null;
  talk([['Friends','Ayushman! What happened?'],['','The bikers see the group and speed away.'],['Sanchita 💬','Are you okay?? I couldn’t stop worrying about you.'],['Ayushman 💬','When I ask you to go, just go. They could have done anything to you!'],['Sanchita 💬','…I was scared for you too.']],
  ()=>{A.position.set(130,0,20.6);A.rotation.set(0,0,0);bikers.forEach((b,n)=>{b.visible=cut.i<2;if(cut.i===1){b.position.x-=.18;b.rotation.y=-1.57}else if(!cut.i){b.position.set(122-n*1.6,0,18);b.rotation.y=1.57}});
    const d=Math.max(5.5,4/cam.aspect);cam.position.set(128.5,2.2,22-d);cam.lookAt(129.8,1.2,22)},
  ()=>{resetTrouble();run=false;$('run').setAttribute('aria-pressed','false');stage=25;complete(5)})}
function mission6(t,dt){if(cut)return;
  if(stage===15){stage=20;offer('Trouble on the Road','An evening walk home takes a scary turn.',troubleIntro)}
  if(stage!==22)return;S.visible=false;const p=who[cur].position;rest-=dt;
    bikers.forEach((b,n)=>{const u=b.userData,h0=drive?mine.rotation.y:0,back=drive&&u.cool>0?7+n*2:0,side=drive&&u.cool>0?(n-1)*3:0,dx=p.x-Math.sin(h0)*back+Math.cos(h0)*side-b.position.x,dz=p.z-Math.cos(h0)*back-Math.sin(h0)*side-b.position.z,d=Math.hypot(dx,dz),wait_=rest>0||!!rag[cur];
    u.h=u.h===undefined?Math.atan2(dx,dz):u.h;u.v=u.v||0;
    const diff=Math.atan2(Math.sin(Math.atan2(dx,dz)-u.h),Math.cos(Math.atan2(dx,dz)-u.h));
    u.h+=Math.max(-1.5*dt,Math.min(1.5*dt,diff));
    u.v+=((wait_?0:Math.abs(diff)>1.2?3.5:drive?(u.cool>0?Math.max(0,Math.abs(speed)-1):Math.min(22,Math.abs(speed)+6-n)):6-n*.45)-u.v)*Math.min(1,dt*(wait_?4:.8));
    if(d>45&&!wait_)u.v=drive?16:8;
    b.position.x+=Math.sin(u.h)*u.v*dt;b.position.z+=Math.cos(u.h)*u.v*dt;
    u.cool=Math.max(0,(u.cool||0)-dt);
    if(drive){const ox=b.position.x-mine.position.x,oz=b.position.z-mine.position.z,o=Math.hypot(ox,oz)||1;
      if(o<1.9&&!u.cool&&!wait_){const h=mine.rotation.y,right=Math.sin(h)*oz-Math.cos(h)*ox,dir=right>0?1:-1;
        mine.rotation.y+=dir*(.35+Math.random()*.3);moveH+=dir*.3;speed*=.68;kick.x=-ox/o*7;kick.z=-oz/o*7;shake=.45;u.cool=2.5+Math.random()*1.5;u.h+=dir*1.1;$('msg').textContent='A biker rammed you! Steer back!'}
      if(o<1.6){b.position.x=mine.position.x+ox/o*1.6;b.position.z=mine.position.z+oz/o*1.6}}
    b.rotation.y=u.h;roll(b,0,dt);
    if(!wait_&&!drive&&d<1.3){hitsTaken++;knock(cur,Math.sin(u.h)*3,Math.cos(u.h)*3,2);rest=7;
      if(hitsTaken>=5){$('msg').textContent='Mission failed! Try again.';wait(troubleIntro,4200);stage=21}else $('msg').textContent='Hit '+hitsTaken+' of 5! Get up and get moving!'}});
  if(Math.hypot(p.x-130,p.z-22)<4)troubleEnd()}
{const list=$('testlist'),b=document.createElement('button');b.textContent='Mission 6: Trouble on the Road';list.append(b);
  b.onclick=()=>{list.hidden=true;$('main').hidden=false;showMenu(false);jumpTo(3);sawKiss=false;MISSIONS[2].done=true;['Beach Sunset','Walk Me Home'].forEach(title=>MISSIONS.push({title,detail:'Done.',done:true}));stage=20;troubleIntro()}}
// detailed pedestrians, friends and bikers
const HD={},MC={};
function faceHD(skin,girl,v){const key=skin+'_'+girl+'_'+v;return HD[key]||(HD[key]=(()=>{const t=canvasTex(1024,x=>{const oval=(a,b,c,d,col)=>{x.fillStyle=col;x.beginPath();x.ellipse(a,b,c,d,0,0,7);x.fill()},line=(col,w,a,b,cx,cy,d,e)=>{x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(cx,cy,d,e);x.stroke()};
x.fillStyle=css(skin);x.fillRect(0,0,1024,1024);for(let i=0;i<9000;i++){x.fillStyle=i%2?'rgba(255,220,190,.07)':'rgba(70,30,20,.07)';x.fillRect(rnd(i+v)*1024,rnd(i+v+.5)*1024,3,3)}
x.scale(1,2);[-1,1].forEach(s=>{const e=256+s*56;oval(e,254,32,18,'rgba(80,35,25,.18)');oval(e,262,21,girl?12:9,'#f3ece8');oval(e,262,9,9,['#3b2015','#54321c','#241610'][v%3]);oval(e,262,4,4,'#0b0605');oval(e+3,259,2.5,2.5,'#fff');line('#20100c',girl?6:4,e-24,262,e,244,e+24,261);line('rgba(90,40,30,.5)',2,e-20,270,e,277,e+20,270);line('#1a100d',girl?5:10,e-27,234,e,220+v%3*4,e+27,232);if(girl)oval(e+s*16,302,22,12,'rgba(210,80,90,.22)')});
line('rgba(100,50,35,.45)',5,262,262,266,295,270,305);line('rgba(100,50,35,.55)',4,244,308,256,316,268,308);oval(256,338,23,girl?8:6,girl?'#b04a58':'#8c4e48');line('#5e252a',3,232,336,256,341,280,336);
if(!girl&&v%2)for(let i=0;i<1400;i++){x.fillStyle='rgba(30,18,14,.35)';x.fillRect(256+(rnd(i)*2-1)*90,322+rnd(i+3)*60,2,1.5)}});return t})())}
const std=(key,make)=>MC[key]||(MC[key]=make());
const fabricM=(a,b,k)=>std('f'+a+b+k,()=>{const t=topTex(['',0,a,b,k]);t.repeat.set(1.75,1.125);return new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:.004,roughness:.82,side:THREE.DoubleSide})});
const jeansM=base=>std('j'+base,()=>{const t=denim(base);return new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:.006,roughness:.85})});
const strandT=canvasTex(256,g=>{g.fillStyle='#bbb';g.fillRect(0,0,256,256);for(let i=0;i<900;i++){const c=60+Math.floor(rnd(i+4)*195);g.strokeStyle=`rgb(${c},${c},${c})`;g.beginPath();const x=rnd(i)*256,y=rnd(i+1)*256;g.moveTo(x,y);g.lineTo(x+rnd(i+2)*10-5,y+45);g.stroke()}});strandT.repeat.set(5,2);
function upgrade(g,i,topM){const girl=i%2===1,skins=[0xc58a64,0xe8b08c,0xa8714f],tops=[0x4f8f8b,0xe0b44c,0x7a5aa6,0xb8533f,0x5b7fc4,0xece6dc,0x46704a,0x8a8f99];
g.traverse(o=>{if(!o.isMesh)return;const m=o.material,c=m.color&&m.color.getHex();
  if(m.map&&c===0xffffff&&!topM)o.material=std('h'+i%12,()=>new THREE.MeshStandardMaterial({map:faceHD(skins[i%3],girl,i%4),roughness:.7}));
  else if(m.map&&c===0xffffff)o.material=std('h'+i%12,()=>new THREE.MeshStandardMaterial({map:faceHD(skins[i%3],girl,i%4),roughness:.7}));
  else if(tops.includes(c))o.material=topM||fabricM(css(c),['#f2efe8','#1d2238','#e8d9b0'][i%3],['s','c','d','b'][i%4]);
  else if(c===0x26303f)o.material=jeansM(['#26344d','#3d5274','#1d1d24','#4a4038'][i%4]);
  else if(c===0x17110f||c===0x4a2c1c)o.material=std('hr'+c,()=>new THREE.MeshStandardMaterial({color:new THREE.Color(c).multiplyScalar(1.5),map:strandT,bumpMap:strandT,bumpScale:.008,roughness:.45,metalness:.1}))});
const belt=add(g,tube(girl?.165:.205,girl?.165:.205,.05),0x1a1410,0,.96,0,1,1,.73),buckle=add(g,box(.06,.045,.02),0xc9b27a,0,.96,girl?.122:.152);
[-.07,.07].forEach(x=>add(g,new THREE.ConeGeometry(.045,.1,3),0xf2efe8,x,1.53,.085,1,1,.3).rotation.z=Math.PI+x*4)}
peds.forEach((w,i)=>upgrade(w.g,i));
pals.forEach((g,i)=>{upgrade(g,i*2,fabricM(['#15151a','#d8cdb8','#22232b'][i],['#e8e8e8','#b9ac94','#15151a'][i],i?'b':'s'));add(g,ball(.14),[0x15151a,0xd8cdb8,0x22232b][i],0,1.55,-.15,1.3,.9,.8)});
const leatherM=c=>std('l'+c,()=>{const t=canvasTex(256,g=>{g.fillStyle=c;g.fillRect(0,0,256,256);weave(g,7);for(let i=0;i<500;i++){g.fillStyle='rgba(255,255,255,.07)';g.beginPath();g.arc(rnd(i)*256,rnd(i+8)*256,1+rnd(i+9)*3,0,7);g.fill()}g.fillStyle='#b9bec6';for(let y=0;y<256;y+=6)g.fillRect(60,y,5,3)});return new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:.008,roughness:.35,metalness:.25,side:THREE.DoubleSide})});
bikers.forEach((b,n)=>{const g=b.children[b.children.length-1];upgrade(g,n*2+6,leatherM(['#14141a','#3a1d16','#1c2418'][n]));
  add(g,new THREE.TorusGeometry(.13,.035,8,24),0x0d0d10,0,1.57,0).rotation.x=1.57;
  if(n===0){add(g,new THREE.SphereGeometry(.215,24,16,0,6.283,0,1.7),0x8c1c1c,0,1.83,-.01,1,1.15,1.1).rotation.x=-.35}
  if(n===1){add(g,new THREE.SphereGeometry(.19,20,10,0,6.283,0,1.3),0x15151a,0,1.86,-.01,1,1,1.08);add(g,box(.2,.02,.14),0x15151a,0,1.89,-.22)}
  if(n===2){add(g,box(.34,.07,.04),0x0a0a0c,0,1.83,.17);add(g,new THREE.TorusGeometry(.1,.008,6,32),0xd9c27a,0,1.47,.06).rotation.x=1.2}});
// vehicle physics
let thr=0,moveH=0,radial=0,accel=0,wasDriving=false;
const dash=document.createElement('div');dash.id='dash';dash.hidden=true;document.body.append(dash);car1.rotation.order='YXZ';
function drivePhys(gas,turn,dt){const h=mine.rotation.y;if(!wasDriving){moveH=h;thr=0;wasDriving=true}
  thr+=(Math.max(-1,Math.min(1,gas))-thr)*Math.min(1,dt*1.8);const v=speed,top=mine===bike?34:30,av=Math.abs(v);let a=0;
  if(gas>.1)a=v<-.3?16:(2.2+6*Math.min(1,av/9))*Math.max(0,thr)*Math.max(0,1-(av/top)**2)*(mine===bike?1.15:1);
  else if(gas<-.1)a=v>.3?-17:(v>-6?-4*Math.max(0,-thr):0);
  else a=-Math.sign(v)*Math.min(av/Math.max(dt,.001),1.2+.004*v*v);
  speed+=a*dt;accel+=(a-accel)*Math.min(1,dt*5);
  mine.rotation.y-=turn*dt*2.1*Math.max(-1,Math.min(1,speed/5))/(1+Math.abs(speed)/20);
  const d=Math.atan2(Math.sin(mine.rotation.y-moveH),Math.cos(mine.rotation.y-moveH));moveH+=d*Math.min(1,dt*(11-Math.min(7,av*.24)))}
function speedStep(t,dt){const on=!!drive,av=Math.abs(speed);if(!on){wasDriving=false;accel*=.9}
  radial+=((on&&!cut?Math.min(.13,Math.max(0,av-9)*.006):0)-radial)*Math.min(1,dt*4);
  const fov=42+(on?Math.min(16,av*.55):0);if(Math.abs(cam.fov-fov)>.05){cam.fov+=(fov-cam.fov)*Math.min(1,dt*3);cam.updateProjectionMatrix()}
  car1.rotation.x+=((on&&mine===car1?-accel*.0045:0)-car1.rotation.x)*Math.min(1,dt*6);
  car1.rotation.z+=((on&&mine===car1?Math.atan2(Math.sin(mine.rotation.y-moveH),Math.cos(mine.rotation.y-moveH))*-.25:0)-car1.rotation.z)*Math.min(1,dt*6);
  dash.hidden=!on||!!cut;if(on)dash.textContent=Math.round(av*3.6)+' km/h  ·  '+(speed<-.3?'R':'Gear '+Math.min(5,1+Math.floor(av/6.5)))}
petals.visible=false;
// Shadow Village (always night)
const VZ=-222,wood=0x3a2a20,stone=0x55555a;
slab(8,.02,14,0x3b3126,0,.1,-199);slab(110,.02,52,0x2a2a22,0,.05,-228);slab(5,.02,44,0x453a2c,0,.08,-227);
const lamp_=(x,y,z,s)=>{put(scene,ball(.16),basic(0xffa64a),x,y,z);const h=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:0xff9a3c,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));h.position.set(x,y,z);h.scale.set(s,s,1);scene.add(h)};
[[-16,-210],[17,-212],[-28,-228],[14,-230],[-14,-242],[31,-240],[35,-216],[-40,-212]].forEach(([x,z],i)=>{const face=x<0?1:-1;solid(x,z,6,5,3,[0x4a3a30,0x3d3a34,0x50402c][i%3]);
  const r_=add(scene,new THREE.ConeGeometry(4.6,2.6,4),0x2e2418,x,4.3,z);r_.rotation.y=Math.PI/4;slab(.12,2,1.1,0x1c120c,x+face*3.02,1,z);
  [-1.6,1.6].forEach(d=>{const w=new THREE.Mesh(box(.06,.7,.7),basic(i%3?0xd98a2b:0x14110f));w.position.set(x+face*3.03,1.8,z+d);scene.add(w)});lamp_(x+face*3.4,2.4,z+.9,1.8)});
add(scene,tube(1.2,1.3,.9),stone,7,.45,-220);add(scene,tube(.95,.95,.05),0x0a1018,7,.92,-220);[-1,1].forEach(d=>slab(.18,2.2,.18,wood,7+d,1.5,-220));slab(2.6,.15,1.4,wood,7,2.65,-220);walls.push([5.8,8.2,-221.2,-218.8]);
for(let i=0;i<22;i++){const x=(i%2?1:-1)*(8+rnd(i+40)*45),z=-202-rnd(i+41)*48;if(hits(x,z,2.5))continue;add(scene,tube(.14,.3,3.4),0x241c18,x,1.7,z);
  for(let k=0;k<5;k++){const b=add(scene,tube(.03,.09,1.7),0x241c18,x+Math.cos(k*1.3)*.55,2.5+k*.35,z+Math.sin(k*1.3)*.55);b.rotation.set(Math.sin(k*1.3)*.9,0,-Math.cos(k*1.3)*.9)}walls.push([x-.3,x+.3,z-.3,z+.3])}
for(let x=-54;x<=54;x+=3){slab(.18,1.1,.18,wood,x,.55,-252);slab(3,.12,.08,wood,x,.85,-252)}
for(let i=0;i<9;i++)slab(.7,1,.2,stone,-34+(i%3)*2,.5,-244+Math.floor(i/3)*2.4).rotation.z=(rnd(i)-.5)*.3;
{const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');g.fillStyle='#1c140e';g.fillRect(0,0,512,96);g.fillStyle='#d9c9a0';g.font='bold 46px Georgia';g.textAlign='center';g.fillText('SHADOW VILLAGE',256,64);
const m=new THREE.Mesh(new THREE.PlaneGeometry(6,1.1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(0,3.6,-201);scene.add(m);m.position.z=-210.2;[-3,3].forEach(x=>slab(.22,4,.22,wood,x,2,-210.3))}
DEST.splice(DEST.length-1,0,['Village',0,-205]);dest.innerHTML=DEST.map((d,n)=>'<button data-d="'+n+'">'+d[0]+'</button>').join('');dest.querySelectorAll('button').forEach(b=>b.onclick=()=>{const d=DEST[b.dataset.d];d.length>1?setMark(d[1],d[2]):clearMark()});
// the hidden ghost
const ghost=new THREE.Group(),gMat=new THREE.MeshBasicMaterial({color:0xdfeaff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}),gEye=new THREE.MeshBasicMaterial({color:0x05070c,transparent:true,opacity:0});
{const body=new THREE.LatheGeometry([[.55,0],[.42,.25],[.5,.35],[.36,.9],[.3,1.25],[.12,1.4]].map(a=>new THREE.Vector2(...a)),28);put(ghost,body,gMat,0,0,0);put(ghost,ball(.3),gMat,0,1.55,0);
[-.11,.11].forEach(x=>put(ghost,ball(.055),gEye,x,1.6,.27).scale.set(1,1.5,.6));put(ghost,ball(.07),gEye,0,1.43,.27).scale.set(1,1.3,.5);[-1,1].forEach(s=>put(ghost,new THREE.ConeGeometry(.13,.8,10),gMat,s*.46,1,.1).rotation.z=s*2.2)}
const gGlow=new THREE.SpriteMaterial({map:glow,color:0x9fc4ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});{const h=new THREE.Sprite(gGlow);h.position.y=1.1;h.scale.set(3.4,3.4,1);ghost.add(h)}

let gFade=0,gGone=0,seen=false,dark=0;
function villageStep(t,dt){const p=who[cur].position,inV=Math.abs(p.x)<60&&p.z<-199?Math.min(1,(-199-p.z)/7):0;dark+=(inV-dark)*Math.min(1,dt*3);
  if(dark>.01){const u=sky.material.uniforms,mix=(a,b)=>a+(b-a)*dark;u.n.value=mix(u.n.value,1);sun.intensity=mix(sun.intensity,.12);sun.color.lerp(new THREE.Color(0x7d96ff),dark);hemi.intensity=mix(hemi.intensity,.34);
    scene.fog.color.lerp(new THREE.Color(0x0b1024),dark);scene.fog.near=mix(scene.fog.near,8);scene.fog.far=mix(scene.fog.far,75);gm.uniforms.d.value=mix(gm.uniforms.d.value,.32);lit.forEach(m=>m.opacity=Math.max(m.opacity,.7*dark))}
  }
const GIRL='data:image/webp;base64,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';
// village textures, flickering lights, the girl in the corner
{const speck=(base,a,b,extra)=>canvasTex(256,g=>{g.fillStyle=base;g.fillRect(0,0,256,256);for(let i=0;i<3500;i++){g.fillStyle=i%2?a:b;g.fillRect(rnd(i+1)*256,rnd(i+2)*256,2+rnd(i+3)*4,2+rnd(i+4)*3)}extra&&extra(g)});
const plaster=speck('#c9bfb0','rgba(90,70,50,.22)','rgba(255,245,220,.15)',g=>{for(let i=0;i<10;i++){const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'rgba(30,25,15,.4)');gr.addColorStop(1,'transparent');g.fillStyle=gr;g.fillRect(rnd(i+5)*256,0,3+rnd(i+6)*14,80+rnd(i+7)*170)}g.strokeStyle='rgba(30,20,15,.7)';for(let i=0;i<12;i++){let x=rnd(i+8)*256,y=rnd(i+9)*256;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){x+=rnd(i*5+k)*24-12;y+=rnd(i*3+k)*20;g.lineTo(x,y)}g.stroke()}});
const thatch=speck('#b49a6a','rgba(60,40,15,.4)','rgba(240,215,150,.25)',g=>{for(let i=0;i<1400;i++){g.strokeStyle=i%2?'rgba(50,35,15,.6)':'rgba(230,200,130,.45)';const x=rnd(i)*256,y=rnd(i+1)*256;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(i+2)*6-3,y+22);g.stroke()}});thatch.repeat.set(8,3);
const mud=speck('#a89c86','rgba(40,30,18,.35)','rgba(120,120,80,.3)');
const grain=speck('#b9a48c','rgba(40,20,8,.35)','rgba(230,200,160,.15)',g=>{for(let x=0;x<256;x+=32){g.fillStyle='rgba(20,10,5,.7)';g.fillRect(x,0,2,256)}});
const skin=(o,t,unit,bump)=>{if(unit)tile(o,unit);o.material.map=t;o.material.bumpMap=t;o.material.bumpScale=bump;o.material.needsUpdate=true};
scene.traverse(o=>{if(!o.isMesh||!o.material.color||o.position.z>-191)return;const c=o.material.color.getHex(),box_g=o.geometry.type==='BoxGeometry';
  if(box_g&&[0x4a3a30,0x3d3a34,0x50402c].includes(c))skin(o,plaster,3,.04);else if(c===0x2e2418){o.material.color.setHex(0x5a4526);skin(o,thatch,0,.08)}
  else if(box_g&&(c===0x2a2a22||c===0x453a2c||c===0x3b3126))skin(o,mud,5,.08);else if(box_g&&(c===0x3a2a20||c===0x1c120c))skin(o,grain,1.2,.02);else if(c===0x55555a)skin(o,plaster,box_g?1.5:0,.05)})}
const flick=[];scene.traverse(o=>{const c=o.material&&o.material.color&&o.material.color.getHex();if(o.isSprite&&c===0xff9a3c)flick.push({o,k:1});else if(o.isMesh&&o.material.isMeshBasicMaterial&&c===0xd98a2b){flick.push({o,k:0,base:o.material.color.clone()});
  const pool=new THREE.Mesh(new THREE.PlaneGeometry(4.5,4.5),new THREE.MeshBasicMaterial({map:glow,color:0xff8a2a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));pool.rotation.x=-Math.PI/2;pool.position.set(o.position.x+(o.position.x<0?1.6:-1.6),.14,o.position.z);scene.add(pool);flick.push({o:pool,k:2})}});
const girlT=new THREE.Texture(new Image());girlT.image.onload=()=>girlT.needsUpdate=true;girlT.image.src=GIRL;
const girl=new THREE.Mesh(new THREE.PlaneGeometry(.78,2.1),new THREE.MeshBasicMaterial({map:girlT,color:0xc4cde0,transparent:true,alphaTest:.05,side:THREE.DoubleSide}));girl.position.set(38,1.08,-243);girl.visible=false;scene.add(girl);
let girlGone=false;
function hauntStep(t){const p=who[cur].position;
  if(dark<.05||Math.hypot(p.x-38,p.z+243)>20)girlGone=false;else if(!girlGone&&Math.hypot(p.x-38,p.z+243)<11){girlGone=true;$('msg').textContent='Someone was standing there…'}
  girl.visible=dark>.5&&!girlGone;girl.rotation.y=Math.atan2(cam.position.x-38,cam.position.z+243);
  if(dark<.05)return;flick.forEach((f,i)=>{const s=t*.001+i*7.3,n=.75+.18*Math.sin(s*13)+.12*Math.sin(s*31+i),off=Math.sin(s*1.7)+Math.sin(s*3.1+i)>1.55?(Math.sin(s*47)>0?.08:.6):1,v=Math.max(0,n*off);
    if(f.k===0)f.o.material.color.copy(f.base).multiplyScalar(.15+v);else f.o.material.opacity=(f.k===1?.9:.55)*v})}
// tree ring hiding the village
{const pts=[];for(let r=0;r<3;r++){for(let x=-64;x<=64;x+=3.2){if(Math.abs(x)>5+r)pts.push([x,-198.5-r*1.7]);pts.push([x,-254-r*2])}for(let z=-204;z>-254;z-=3.2)[-1,1].forEach(s=>pts.push([s*(58+r*2.4),z]))}
for(let x=-10;x<=10;x+=2.2)pts.push([x,-207],[x+1,-208.6]);
const crown=new THREE.InstancedMesh(new THREE.ConeGeometry(2.3,6.5,8),new THREE.MeshLambertMaterial({color:0xffffff}),pts.length),top=new THREE.InstancedMesh(new THREE.ConeGeometry(1.6,4,8),new THREE.MeshLambertMaterial({color:0xffffff}),pts.length),trunk=new THREE.InstancedMesh(tube(.28,.4,2.4),mat(0x4a3024),pts.length),o=new THREE.Object3D(),c=new THREE.Color();
pts.forEach(([x,z],i)=>{const s=.85+rnd(i+200)*.4,px=x+rnd(i+201)-.5,pz=z+rnd(i+202)-.5;c.setHSL(.29+rnd(i+203)*.06,.45,.2+rnd(i+204)*.12);
  [[trunk,1.2],[crown,4.8],[top,7.4]].forEach(([m,y])=>{o.position.set(px,y*s,pz);o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(m!==trunk)m.setColorAt(i,c)})});
[crown,top,trunk].forEach(m=>{m.frustumCulled=false;scene.add(m)});
walls.push([-64,-5,-202,-198],[5,64,-202,-198],[-11,12,-209.5,-206.5],[-64,-58,-258,-202],[58,64,-258,-202],[-58,58,-258,-253])}
// full-screen map
const PINS=[['🏫','OS Academy',0,-18],['🏠','Ayushman’s home',-14,19],['🏡','Sanchita’s home',14,19],['🍽️','Hearts Diner',0,23],['☕','Chai Corner',-9,46],['🍕','Pizza Point',9,46],['🧁','Sweet Bakery',-66,23],['🥟','Momo House',66,23],['⛲','City Park',-27,47],['🎮','Game Zone',-44,48],['⚽','Football pitch',30,47],['🍦','Ice cream',15,41],['✂️','Hair Salon',48,43],['🛒','Fresh Mart',130,23],['👕','Trend Bazaar',-130,23],['🤵','Royal Suits',45,-153],['🏖️','Beach',0,200],['🌲','Village',0,-196]];
const mapEl=document.createElement('div');mapEl.id='fullmap';mapEl.hidden=true;
mapEl.innerHTML='<canvas></canvas><div id="mtop"><b id="mtitle"></b><button data-m="close">✕</button></div><div id="mtools"><button data-m="in">＋</button><button data-m="out">－</button><button data-m="me">◎</button></div><div id="mbot"><div id="minfo" role="status"></div><div id="mlist"></div></div>';
document.body.append(mapEl);
const mc=mapEl.querySelector('canvas'),mg=mc.getContext('2d'),view={x:0,z:0,k:2,mode:'map'},touch=new Map();let moved=0,gap=0,listAt=0;
const zoom_=f=>view.k=Math.max(.6,Math.min(8,view.k*f));
function openMap(mode){ph.hidden=true;app='';view.mode=mode;view.x=who[cur].position.x;view.z=who[cur].position.z;view.k=2;mapEl.hidden=false;listAt=0;$('mtitle').textContent=mode==='car'?'Tap where you want your car':'Map'}
const closeMap=()=>{mapEl.hidden=true;touch.clear()};
function go(name,x,z){setMark(x,z);mark.n=name}
function pick(x,z){if(view.mode==='car'){if(drive){$('minfo').textContent='Exit your vehicle first';return}if(z<-196||z>228||Math.abs(x)>228||hits(x,z,2.2)){$('minfo').textContent='Pick an open spot';return}mine=car1;car1.position.set(x,0,z);speed=0;closeMap();$('msg').textContent='Your car has arrived';return}
  const near_=PINS.map(p=>[Math.hypot(p[2]-x,p[3]-z)*view.k,p]).sort((a,b)=>a[0]-b[0])[0];if(near_[0]<28)go(near_[1][1],near_[1][2],near_[1][3]);else go('Marker',x,z);listAt=0}
mc.onpointerdown=e=>{mc.setPointerCapture(e.pointerId);touch.set(e.pointerId,[e.clientX,e.clientY]);if(touch.size===1)moved=0;gap=0};
mc.onpointermove=e=>{const o=touch.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];touch.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);
  if(touch.size===2){const[a,b]=[...touch.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)zoom_(d/gap);gap=d;moved=99}else{view.x-=dx/view.k;view.z-=dy/view.k}
  view.x=Math.max(-230,Math.min(230,view.x));view.z=Math.max(-250,Math.min(240,view.z))};
mc.onpointerup=e=>{if(touch.size===1&&moved<10)pick(view.x+(e.clientX-innerWidth/2)/view.k,view.z+(e.clientY-innerHeight/2)/view.k);touch.delete(e.pointerId)};
mc.onpointercancel=e=>touch.delete(e.pointerId);mc.addEventListener('wheel',e=>{e.preventDefault();zoom_(e.deltaY<0?1.15:.87)},{passive:false});
mapEl.onclick=e=>{const b=e.target.closest('button');if(!b)return;const m=b.dataset.m;
  if(m==='close')closeMap();else if(m==='in')zoom_(1.4);else if(m==='out')zoom_(.7);else if(m==='me'){view.x=who[cur].position.x;view.z=who[cur].position.z}
  else if(m==='stop'){clearMark();listAt=0}else if(m==='start')closeMap();
  else if(b.dataset.p!==undefined){const p=PINS[b.dataset.p];view.x=p[2];view.z=p[3];view.k=3;if(view.mode==='map'){go(p[1],p[2],p[3]);listAt=0}}};
const baseOpen=openApp;openApp=function(a){if(a==='map'||a==='car')openMap(a);else baseOpen(a)};
function mapStep(t){if(mapEl.hidden)return;if(cut){closeMap();return}
  const W=innerWidth,H=innerHeight,r_=Math.min(devicePixelRatio,2),k=view.k;if(mc.width!==Math.round(W*r_)||mc.height!==Math.round(H*r_)){mc.width=Math.round(W*r_);mc.height=Math.round(H*r_)}
  const X=x=>(x-view.x)*k+W/2,Z=z=>(z-view.z)*k+H/2,rect=(x,z,w,d,c)=>{mg.fillStyle=c;mg.fillRect(X(x),Z(z),w*k,d*k)},dot=(x,z,rad,c)=>{mg.fillStyle=c;mg.strokeStyle='#fff';mg.lineWidth=2;mg.beginPath();mg.arc(X(x),Z(z),rad,0,7);mg.fill();mg.stroke()};
  mg.setTransform(r_,0,0,r_,0,0);mg.fillStyle='#b9dca0';mg.fillRect(0,0,W,H);
  rect(-110,162,220,70,'#f1dca4');rect(-250,232,500,120,'#6cc4e4');rect(-66,-260,132,62,'#5f8f55');
  W_R.forEach(([x,z,w,d])=>rect(x-w/2,z-d/2,w,d,'#fff'));walls.forEach(([a,b,c,d])=>{if(c>-196&&c<228)rect(a,c,b-a,d-c,'#c9b7a4')});
  if(mark){mg.strokeStyle='#1a73e8';mg.lineWidth=6;mg.lineJoin=mg.lineCap='round';mg.beginPath();mg.moveTo(X(who[cur].position.x),Z(who[cur].position.z));gpsPath.forEach(([x,z])=>mg.lineTo(X(x),Z(z)));mg.stroke()}
  mg.textAlign='center';mg.textBaseline='middle';const used=[];
  PINS.forEach(([icon,n,x,z])=>{dot(x,z,13,mark&&mark.n===n?'#1a73e8':'#2b2f4a');mg.font='14px system-ui';mg.fillStyle='#fff';mg.fillText(icon,X(x),Z(z)+1);
    mg.font='bold 12px system-ui';const w=mg.measureText(n).width+10,bx=X(x)-w/2,by=Z(z)+15;if(used.some(([a,b,c])=>bx<a+c&&bx+w>a&&Math.abs(by-b)<18))return;used.push([bx,by,w]);mg.fillStyle='#fffe';mg.fillRect(bx,by,w,17);mg.fillStyle='#1b1f33';mg.fillText(n,X(x),by+9)});
  dot(car1.position.x,car1.position.z,7,'#e0283c');dot(bike.position.x,bike.position.z,6,'#1857a8');dot(who[1-cur].position.x,who[1-cur].position.z,7,cur?'#222a4c':'#d9487a');
  if(mark&&mark.n==='Marker')dot(mark.x,mark.z,9,'#1a73e8');
  const p=who[cur];mg.save();mg.translate(X(p.position.x),Z(p.position.z));mg.rotate(Math.PI-p.rotation.y);mg.fillStyle='#1a73e8';mg.strokeStyle='#fff';mg.lineWidth=3;mg.beginPath();mg.moveTo(0,-15);mg.lineTo(10,11);mg.lineTo(0,5);mg.lineTo(-10,11);mg.closePath();mg.stroke();mg.fill();mg.restore();
  if(t-listAt<1500&&listAt)return;listAt=t;const dist=(x,z)=>Math.round(Math.hypot(x-p.position.x,z-p.position.z));
  $('minfo').innerHTML=view.mode==='car'?'Tap any open spot on the map':mark?'<span><b>'+(mark.n||'Marker')+'</b> · '+dist(mark.x,mark.z)+' m</span><button data-m="start">▶ Go</button><button data-m="stop">Stop</button>':'Tap a place or anywhere on the map';
  const old=$('mlist').scrollLeft;$('mlist').innerHTML=PINS.map((q,i)=>[dist(q[2],q[3]),i,q]).sort((a,b)=>a[0]-b[0]).map(([d,i,q])=>'<button data-p="'+i+'">'+q[0]+' '+q[1]+'<small>'+d+' m</small></button>').join('');$('mlist').scrollLeft=old}
// couple idle moments
let still=0,act=null,gapT=0,lastAct=-1,posed=false,walkPh=0;
const bubble=document.createElement('div');bubble.hidden=true;bubble.style.cssText='position:fixed;z-index:2;transform:translate(-50%,-100%);background:#fff;color:#1b1f33;font:600 .9rem system-ui,sans-serif;padding:7px 12px;border-radius:14px;white-space:nowrap;pointer-events:none;box-shadow:0 3px 10px #0006';document.body.append(bubble);
const bv3=new THREE.Vector3(),headOf=c=>c.userData.hm.parent;
function say(c,text){bv3.set(c.position.x,c.position.y+2.25*c.scale.y,c.position.z).project(cam);bubble.hidden=bv3.z>1;bubble.textContent=text;bubble.style.left=Math.max(90,Math.min(innerWidth-90,(bv3.x+1)/2*innerWidth))+'px';bubble.style.top=Math.max(60,(1-bv3.y)/2*innerHeight)+'px'}
const arm=(c,j,x,z,kx=0,kz=0)=>{const a=c.userData.arms[j];a.rotation.set(x,0,z);a.userData.k.rotation.set(kx,0,kz)};
// each moment: [who speaks first, first line, reply, pose(k = strength 0..1, s = seconds)]
const COUPLE=[
 ['a','Boop!','Heyyy! My forehead!',(k,s)=>{arm(A,1,-2.1*k,-.15*k,-.25*k-Math.max(0,Math.sin(s*9))*.25);if(s>1.2){headOf(S).rotation.x=-.25*k;arm(S,0,-1.3*k,.3*k,-1.9*k)}}],
 ['s','You’re so annoying.','Ow! Violence!',(k,s)=>{const jab=Math.max(0,Math.sin(s*8));arm(S,1,(-.6-jab*.9)*k,-.1,(-1.4+jab*1.1)*k);if(s>1.4){A.rotation.z=Math.sin(s*14)*.04*k;arm(A,0,-.5*k,.35*k,-1.5*k)}}],
 ['a','Aww, so tiny.','I am NOT that short!',(k,s)=>{arm(A,1,(-2.35+Math.sin(s*8)*.12)*k,-.1,-.35*k);headOf(S).rotation.x=.18*k;if(s>1.6){arm(S,0,-2.2*k,.2,-.7*k);arm(S,1,-2.2*k,-.2,-.7*k)}}],
 ['s','Give me your hand.','Only if you don’t let go.',(k,s)=>{const sw=Math.sin(s*3)*.15;[A,S].forEach(c=>{arm(c,0,(-.75+sw)*k,.12*k,-.35*k);arm(c,1,(-.75-sw)*k,-.12*k,-.35*k)})}],
 ['a','You look cute today.','Stop it… 🙈',(k,s)=>{arm(A,1,-.4*k,.5*k,-2.2*k);if(s>1.3){headOf(S).rotation.x=.3*k;arm(S,0,-1.25*k,-.32*k,-1.9*k);arm(S,1,-1.25*k,.32*k,-1.9*k);S.rotation.z=Math.sin(s*4)*.05*k}}],
 ['s','Guess what?','What? …“Nothing” ♥',(k,s)=>{S.rotation.x=.13*k;S.position.y=.09*k;arm(S,1,-1.5*k,-.25*k,-1.5*k);A.rotation.x=.08*k;headOf(A).rotation.z=.22*k}],
 ['s','Hahaha, your face!','What’s wrong with my face?',(k,s)=>{S.position.y=Math.abs(Math.sin(s*10))*.035*k;headOf(S).rotation.x=-.2*k;arm(S,0,-.5*k,-.2,-1.9*k);headOf(A).rotation.z=-.18*k;arm(A,0,-.2*k,-.5*k,-.6*k);arm(A,1,-.2*k,.5*k,-.6*k)}],
 ['a','No more cold drinks today.','Hey!! Give it back!',(k,s)=>{arm(A,1,-2.6*k,.1,-.15);if(s>1.1){S.position.y=Math.abs(Math.sin(s*7))*.22*k;arm(S,0,-2.5*k,0,-.2);arm(S,1,-2.5*k,0,-.2)}}]];
const SOLO=[['Where did you go…?',(c,k,s)=>{headOf(c).rotation.y=Math.sin(s*2)*.8*k}],['*yawn*',(c,k)=>{arm(c,0,-2.9*k,-.45*k,-.2);arm(c,1,-2.9*k,.45*k,-.2);headOf(c).rotation.x=-.2*k}],['Any texts from you? 📱',(c,k)=>{arm(c,1,-.5*k,-.2*k,-1.8*k);headOf(c).rotation.x=.3*k}]];
function endAct(){act=null;bubble.hidden=true;if(posed){[A,S].forEach(c=>headOf(c).rotation.set(0,0,0));posed=false}}
function coupleStep(dt){
  const busy=stage===33||coming||cut||drive||hug||rag[0]||rag[1]||stage===22||!ph.hidden||!mapEl.hidden||!shopEl.hidden||seated[0]||seated[1]||eat>0||jumpT[0]||jumpT[1]||waveT[0]>0||waveT[1]>0||jx||jy||Object.values(keys).some(Boolean)||who[cur].position.z<-196;
  if(busy){still=0;if(act||posed)endAct();return}
  still+=dt;if(still<2.5)return;
  const me=who[cur],other=who[1-cur],dx=other.position.x-me.position.x,dz=other.position.z-me.position.z,d=Math.hypot(dx,dz)||1;
  if(d<9&&d>.95){const step=Math.min(d-.85,1.5*dt);other.position.x-=dx/d*step;other.position.z-=dz/d*step;collide(other.position);other.rotation.y=Math.atan2(-dx,-dz);walkPh+=dt*6;
    other.userData.legs.forEach((l,j)=>{const q=walkPh+j*Math.PI;l.rotation.x=.42*Math.sin(q);l.userData.k.rotation.x=Math.max(0,-Math.cos(q))*.65});if(act)endAct();return}
  const together=d<=.95;
  if(together){me.rotation.y=Math.atan2(dx,dz);other.rotation.y=Math.atan2(-dx,-dz)}
  if(!act){gapT-=dt;if(gapT>0)return;const list=together?COUPLE:SOLO;let n=Math.floor(Math.random()*list.length);if(n===lastAct)n=(n+1)%list.length;lastAct=n;act={n,together,t:0,dur:together?4.6:3.2}}
  if(act.together!==together){endAct();return}
  act.t+=dt;posed=true;const s=act.t,k=Math.max(0,Math.min(1,s/.4,(act.dur-s)/.4));
  if(together){const[first,l1,l2,pose_]=COUPLE[act.n],one=first==='a'?A:S;pose_(k,s);say(s<2.1?one:one===A?S:A,s<2.1?l1:l2)}
  else{const[line,pose_]=SOLO[act.n];pose_(me,k,s);say(me,line)}
  if(act.t>=act.dur){endAct();gapT=.9}}
// GTA IV style filter toggle
if(set.iv===undefined)set.iv=true;
{const b=document.createElement('button'),label=()=>b.textContent='GTA IV filter: '+(set.iv?'On':'Off');label();$('bk').before(b);b.onclick=()=>{set.iv=!set.iv;label();try{localStorage.setItem('ph2',JSON.stringify(set))}catch(e){}}}
// phone calls
const callEl=document.createElement('div');callEl.hidden=true;callEl.style.cssText='flex:1;width:90%;text-align:center';$('mis').after(callEl);
{const b=document.createElement('button');b.innerHTML='📞<br>Call';$('home').append(b);b.onclick=()=>openApp('call')}
let ringing=0,coming=0,audio=null;
function beep(){try{audio=audio||new AudioContext();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=880;g.gain.value=.07;o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.35)}catch(e){}}
const contact=()=>cur?'Prince':'Princess';
function callScreen(status,button){callEl.innerHTML='<h2>'+contact()+' '+(cur?'🤴':'👸')+'</h2><p>+91 ••••• 2428</p><p role="status">'+status+'</p>';if(button){const b=document.createElement('button');b.textContent='📞 Call';b.style.background='#2e8b57';b.onclick=dial;callEl.append(b)}}
function dial(){if(ringing||cut)return;ringing=3;callScreen('Ringing…')}
const prevOpen=openApp;openApp=function(a){prevOpen(a);callEl.hidden=a!=='call';if(a==='call'){pv.hidden=true;ringing=0;callScreen('Saved contact',true)}};
function callStep(dt){if(ringing>0){const before=Math.ceil(ringing);ringing-=dt;if(Math.ceil(ringing)!==before)beep();if(ringing<=0){const far=A.position.distanceTo(S.position)>25;
      callScreen(contact()+': '+(far?'“I’m coming for you!”':'“I’m right here, silly.”'),true);if(far&&stage!==22&&stage!==33&&!drive){coming=3;$('msg').textContent=contact()+' is on the way'}}}
  if(coming>0&&!cut&&!drive){coming-=dt;if(coming<=0){const me=who[cur].position,o=who[1-cur];stand(1-cur);o.position.set(me.x+Math.sin(yaw)*11,0,me.z+Math.cos(yaw)*11);coming=-1}}
  if(coming<0){follow(dt);if(who[0].position.distanceTo(who[1].position)<2||drive)coming=0}}
// Mission 7: The Documents, in an open field
const before=new Set(scene.children);
const FX=228,FZ=-100,W_=48,D_=44,H_=13;
slab(26,.02,5,0x8b8378,192,.1,FZ);clad(W_,.02,D_,FX,.1,FZ,marble,0xf3ead8);slab(34,.02,5,0x8a1220,FX-7,.13,FZ);
const WALL=0xe7dcc6,GOLD=0xc9a24a;[[FX,FZ-D_/2,W_,.6],[FX,FZ+D_/2,W_,.6],[FX+W_/2,FZ,.6,D_],[FX-W_/2,FZ-12.5,.6,19],[FX-W_/2,FZ+12.5,.6,19]].forEach(([x,z,w,d])=>{solid(x,z,w,d,H_,WALL);slab(w+.5,.5,d+.5,GOLD,x,H_-.3,z);slab(w+.3,1.1,d+.3,0x5a3a28,x,.55,z)});
slab(.6,H_-6,6,WALL,FX-W_/2,H_/2+3,FZ);slab(W_+2,.6,D_+2,0x4a2a30,FX,H_+.3,FZ).castShadow=false;
{const r_=add(scene,new THREE.ConeGeometry(34,7,4),0x3a2530,FX,H_+4,FZ);r_.rotation.y=Math.PI/4;r_.scale.z=.92;r_.castShadow=false}
[-14,-6,6,14].forEach(z=>{add(scene,tube(.55,.65,8),0xf6f0e2,FX-W_/2-2,4,FZ+z);walls.push([FX-W_/2-2.6,FX-W_/2-1.4,FZ+z-.6,FZ+z+.6])});slab(4,.6,32,0xf6f0e2,FX-W_/2-2,8.2,FZ);
for(let y of [3.5,8.5])for(let z=-18;z<=18;z+=6){if(Math.abs(z)<5&&y<6)continue;const m=new THREE.Mesh(box(.1,2.6,1.8),basic(0xffd98a));m.position.set(FX-W_/2-.33,y,FZ+z);scene.add(m)}
[-14,-4,6,16].forEach(x=>[-13,13].forEach(z=>{add(scene,tube(.5,.5,H_),0xf6f0e2,FX+x,H_/2,FZ+z);add(scene,tube(.75,.75,.35),GOLD,FX+x,.2,FZ+z);add(scene,tube(.75,.6,.5),GOLD,FX+x,H_-.8,FZ+z);walls.push([FX+x-.55,FX+x+.55,FZ+z-.55,FZ+z+.55])}));
[-12,0,12].forEach(x=>{slab(.06,3,.06,GOLD,FX+x,H_-1.5,FZ);[[2,9.6],[1.3,10.3],[.7,10.9]].forEach(([R,y])=>{add(scene,new THREE.TorusGeometry(R,.08,8,28),GOLD,FX+x,y,FZ).rotation.x=1.57;for(let k=0;k<10;k++)put(scene,ball(.11),basic(0xfff0c0),FX+x+Math.cos(k*.628)*R,y+.2,FZ+Math.sin(k*.628)*R)});const h=new THREE.Sprite(haloM);h.position.set(FX+x,10,FZ);h.scale.set(7,7,1);scene.add(h)});
for(let i=0;i<14;i++)slab(.7,.35*(i+1),9,0xd9cdb4,FX+15+i*.6,.175*(i+1),FZ);walls.push([FX+14.6,FX+23.7,FZ-4.5,FZ+4.5]);[-4.6,4.6].forEach(z=>slab(8.4,.15,.2,GOLD,FX+19,3.6,FZ+z).rotation.z=.53);
[-18,-8,2,12].forEach((x,i)=>[-21.6,21.6].forEach((z,j)=>{slab(3.2,4,.15,GOLD,FX+x,6,FZ+z);slab(2.7,3.5,.2,[0x2f4a6a,0x6a2f3a,0x2f5a3a,0x5a4a2a][(i+j)%4],FX+x,6,FZ+z);slab(1.2,7,.3,0x7a1424,FX+x+4,6,FZ+z*.995)}));
[[-12,-18],[2,-18],[-12,18],[2,18]].forEach(([x,z])=>{slab(5,.9,1.6,0xf8f4ea,FX+x,.6,FZ+z);for(let k=-2;k<=2;k++){add(scene,tube(.2,.14,.06),GOLD,FX+x+k,1.1,FZ+z);add(scene,ball(.13),[0xb8432f,0xe0a030,0x6a8a2a][(k+2)%3],FX+x+k,1.25,FZ+z)}walls.push([FX+x-2.5,FX+x+2.5,FZ+z-.8,FZ+z+.8])});
slab(2.6,1,1.8,0x0a0a0c,FX+12,.8,FZ+17);slab(2.4,.05,.4,0xf8f8f8,FX+12,1.33,FZ+16.2);walls.push([FX+10.7,FX+13.3,FZ+16,FZ+18]);sign('ROYAL MANSION',0,-9,0);{const m=scene.children[scene.children.length-1];m.position.set(FX-W_/2-4.1,8.2,FZ);m.rotation.y=-Math.PI/2;m.scale.set(2,2,1)}
// more mansion detail, then combine the static pieces
{const X0=FX-W_/2,wood=0x5a3a28;
for(let x=-20;x<=20;x+=5)[-21.65,21.65].forEach(z=>{slab(3.6,1.6,.08,wood,FX+x,2,FZ+z);slab(3.8,.12,.12,GOLD,FX+x,2.9,FZ+z);put(scene,ball(.14),basic(0xffd98a),FX+x+2.4,4,FZ+z);slab(.1,.5,.25,GOLD,FX+x+2.4,3.65,FZ+z)});
for(let x=-18;x<=18;x+=9)slab(.5,.5,D_-1,wood,FX+x,H_-.35,FZ);
[-21,21].forEach(x=>slab(.4,.03,D_-3,GOLD,FX+x,.15,FZ));[-20,20].forEach(z=>slab(W_-6,.03,.4,GOLD,FX,.15,FZ+z));
for(let x=-18;x<=8;x+=4)[-3.2,3.2].forEach(z=>{slab(.14,1,.14,GOLD,FX+x,.6,FZ+z);add(scene,ball(.13),GOLD,FX+x,1.15,FZ+z);if(x<8)slab(4,.08,.08,0x8a1220,FX+x+2,.95,FZ+z)});
[[-21,-7],[-21,7],[12,-7],[12,7]].forEach(([x,z])=>{slab(1,1,1,0xf6f0e2,FX+x,.5,FZ+z);add(scene,tube(.22,.34,1.3),0xe8e4dc,FX+x,1.65,FZ+z);add(scene,ball(.25),0xe8e4dc,FX+x,2.55,FZ+z);walls.push([FX+x-.6,FX+x+.6,FZ+z-.6,FZ+z+.6])});
[[-22,-20],[-22,20],[21,-20],[21,20]].forEach(([x,z])=>{add(scene,tube(.55,.38,.9),GOLD,FX+x,.45,FZ+z);for(let k=0;k<5;k++)add(scene,ball(.5),0x2f6b35,FX+x+Math.cos(k*1.26)*.35,1.3+k*.18,FZ+z+Math.sin(k*1.26)*.35)});
[-9,9].forEach(z=>{add(scene,new THREE.TorusGeometry(1.1,.08,8,32),GOLD,FX+23.5,6,FZ+z).rotation.y=1.57;add(scene,tube(1,1,.08),0x9fc4e8,FX+23.55,6,FZ+z).rotation.z=1.57})}
mergeStatic([scene],new Set(scene.children.filter(o=>!before.has(o)&&o.isMesh)));
const doorG=new THREE.Group();doorG.position.set(FX-W_/2,0,FZ);scene.add(doorG);
[-1.5,1.5].forEach(z=>{add(doorG,box(.4,7,2.98),0x4a2614,0,3.5,z);[1.8,4.8].forEach(y=>add(doorG,box(.06,2.2,2.2),0x6a3a20,-.22,y,z));add(doorG,ball(.14),GOLD,-.3,3.2,z-Math.sign(z)*1.2)});
const inner=[0,1].map(i=>{const l=new THREE.PointLight(0xffdca8,0,40);l.position.set(FX-10+i*20,9,FZ);scene.add(l);return l});
const royal=[0x14213d,0x5a0f24,0x0f3d2e,0x2a1a4a,0x101014,0x7a5a1a].map(c=>fabricM(css(c),'#d9c27a','s'));
const person7=(i,x,z,top)=>{const w=walker(i);upgrade(w.g,i,top||royal[i%6]);w.g.position.set(x,0,z);return {...w,ph:i,calm:0,speed:1.3,x,z}};
const guests=Array.from({length:30},(_,i)=>{const g=i%10,cx=[-16,-10,-5,1,8,-16,-9,0,9,6][g],cz=[-7,7,-8,8,-9,16,-2,-3,9,-16][g],a=(i/10|0)*2.1;return person7(i,FX+cx+Math.cos(a)*1.1,FZ+cz+Math.sin(a)*1.1)});
guests.forEach((q,i)=>{const g=i%10,cx=[-16,-10,-5,1,8,-16,-9,0,9,6][g],cz=[-7,7,-8,8,-9,16,-2,-3,9,-16][g];q.g.rotation.y=Math.atan2(FX+cx-q.x,FZ+cz-q.z)});
const doorMen=[-3.8,3.8].map((z,i)=>{const q=person7(i*2,FX-W_/2-1,FZ+z,leatherM('#111116'));q.g.rotation.y=-Math.PI/2;return q});
const SEC=[[-14,0],[0,-8],[6,8]].map(([x,z])=>[FX+x,FZ+z]),guards=SEC.map(([x,z],i)=>person7(i*2,x,z,leatherM('#15151c')));
const SPOTS=[[-7,-19],[9,-19],[9,19],[-20,19]].map(([x,z])=>{const g=new THREE.Group();g.position.set(FX+x,0,FZ+z);scene.add(g);add(g,box(1.4,1.1,.7),0x4a2e1e,0,.55,0);add(g,box(1.45,.08,.75),GOLD,0,1.13,0);add(g,box(.4,.04,.3),0xf4f1e4,0,1.2,0);const m=add(g,new THREE.TorusGeometry(1,.05,8,28),0xffd45c,0,.16,0);m.rotation.x=1.57;m.visible=false;return {g,ring:m}});
const act7=document.createElement('button');act7.hidden=true;act7.textContent='Talk';act7.style.background='#b07a18';document.querySelector('nav').prepend(act7);
const ask=document.createElement('div');ask.id='ask';ask.hidden=true;document.body.append(ask);
const CONV=[
['That young man keeps opening cabinets. Do you know him?',[['He’s with the caterers, checking the linen.','The caterers? At this hour?',1],['What young man?','The one right there. Don’t play dumb.',-1],['Oh, him! He lost his mother’s ring. Poor thing.','Oh dear. How upsetting.',2]],'Should I send someone to help him?',[['That’s kind, but a crowd would embarrass him.','I understand. I’ll give him space.',2],['No! Stay away from him.','Now I’m really curious.',-2],['Could you help me find the dessert table first?','Of course, right this way.',1]]],
['Madam, may I see your invitation?',[['My partner has it. May I compliment this beautiful hall first?','Ah, you noticed! I helped arrange it.',2],['I don’t need one.','Everyone needs one.',-2],['We came with the host’s office.','Which department?',0]],'So what brings you here tonight?',[['The art. Who painted the portrait by the stairs?','Now that is a story! Let me tell you…',2],['Documents.','Documents?!',-3],['Good music and good company.','Then you’re in the right place.',1]]],
['You look nervous. Is everything all right?',[['First mansion party. I don’t know which fork to use!','Ha! Start from the outside.',2],['I’m fine. Leave.','How rude.',-2],['Just a little warm in here.','It is a bit stuffy.',1]],'Shall I fetch security for you?',[['No need. Would you dance with me for a moment?','I would be delighted.',2],['Why security? We did nothing!','I never said you did…',-2],['A glass of water would be lovely.','Right away.',1]]]];
let s7=null,allow=false,door7=null;
function lockDoor(){if(!door7){door7=[FX-W_/2-.3,FX-W_/2+.3,FZ-3,FZ+3];walls.push(door7)}}function openDoor(){const i=walls.indexOf(door7);if(i>=0)walls.splice(i,1);door7=null}
function reset7(){s7=null;openDoor();act7.hidden=ask.hidden=true;SPOTS.forEach(o=>o.ring.visible=false);guards.forEach((q,i)=>q.g.position.set(SEC[i][0],0,SEC[i][1]))}
function docsIntro(){reset7();stand(0);stand(1);drive=null;stage=30;
  talk([['📱 Incoming call','Unknown number… tap Next to answer.'],['Unknown caller','An important meeting is being held at the Royal Mansion tonight.'],['Unknown caller','Find the important documents. Dress like royalty or security will stop you.'],['Ayushman','I’ll search.'],['Sanchita','And I’ll do the talking.']],
  ()=>{A.position.set(-4.45,0,-13);S.position.set(-3.55,0,-13);A.rotation.set(0,.25,0);S.rotation.set(0,-.25,0);if(cut.i<3){A.userData.arms[1].rotation.set(-.5,0,.45);A.userData.arms[1].userData.k.rotation.set(-2.1,0,0)}const d=3.6*Math.max(1,.9/cam.aspect);cam.position.set(-4,1.8,-13+d);cam.lookAt(-4,1.25,-13)},
  ()=>{stage=31;clock=124;lockDoor();setTask('The Documents','Step 1: Both wear a suit or coat (Royal Suits shop, then your phone Wardrobe).<br>Step 2: Show security at the Royal Mansion gate.');setMark(FX-W_/2-4,FZ)})}
function fail7(){$('msg').textContent='Caught! Trying again…';act7.hidden=ask.hidden=true;s7=null;stage=32;wait(()=>{stage=31;startInside()},3000)}
function startInside(){stand(0);stand(1);drive=null;openDoor();if(cur!==1)swap();A.position.set(FX-19,0,FZ-1);S.position.set(FX-19,0,FZ+1);yaw=-Math.PI/2;guards.forEach((q,i)=>{q.g.position.set(SEC[i][0],0,SEC[i][1]);q.calm=6+i*5});
  s7={i:0,p:0,found:0,hunter:null,next:7,strikes:0,c:0,ph:0,talking:false};SPOTS.forEach(o=>o.ring.visible=true);stage=33;clearMark();MISSIONS[MISSIONS.length-1].detail='You are Sanchita. Stay near Ayushman while he searches. Walk up to suspicious security to talk before they reach him.';buzz()}
function converse(h){const c=CONV[s7.c++%CONV.length];let score=0;s7.talking=true;ask.hidden=false;
  const show=(line,opts,done)=>{ask.innerHTML='<div><p><b>Security:</b> '+line+'</p></div>';opts.forEach(([t_,reply,v])=>{const b=document.createElement('button');b.textContent=t_;b.onclick=()=>{if(!s7)return;score+=v;ask.innerHTML='<div><p><b>Sanchita:</b> '+t_+'</p><p><b>Security:</b> '+reply+'</p></div>';const n=document.createElement('button');n.textContent='Continue';n.onclick=done;ask.firstChild.append(n)};ask.firstChild.append(b)})};
  show(c[0],c[1],()=>show(c[2],c[3],()=>{ask.hidden=true;s7.talking=false;s7.hunter=null;s7.next=9;if(score>0){h.calm=25;$('msg').textContent='Convinced! Stay close to Ayushman.'}else{h.calm=2;h.speed+=.4;s7.next=3;$('msg').textContent='They didn’t believe you…'}}))}
act7.onclick=()=>{if(s7&&s7.hunter&&!s7.talking)converse(s7.hunter)};
function walkTo(q,x,z,sp,dt){const g=q.g.position,dx=x-g.x,dz=z-g.z,d=Math.hypot(dx,dz),go=d>.3;if(go){g.x+=dx/d*sp*dt;g.z+=dz/d*sp*dt;q.g.rotation.y=Math.atan2(dx,dz);q.ph+=dt*sp*4}
  const m=go?.42:0;q.legs.forEach((l,j)=>{const a=q.ph+j*Math.PI;l.rotation.x=m*Math.sin(a);l.userData.k.rotation.x=Math.max(0,-Math.cos(a))*m*1.7});q.arms.forEach((a,j)=>a.rotation.x=-m*.8*Math.sin(q.ph+j*Math.PI));return d}
const crowd=[...guests,...doorMen,...guards];
mergeStatic([...crowd.map(q=>q.g),...bikers,...pals]);
function docsStep(t,dt){
  const shut=!(stage===33||(stage===35&&cut));if(shut)lockDoor();else openDoor();doorG.visible=shut;
  const p=who[cur].position,near_=Math.hypot(p.x-FX,p.z-FZ)<90,inside=Math.abs(p.x-FX)<W_/2&&Math.abs(p.z-FZ)<D_/2;crowd.forEach(q=>q.g.visible=near_);inner.forEach(l=>l.intensity=inside?1:0);
  if(inside){hemi.intensity=.85;sun.intensity=.1}
  guests.forEach((q,i)=>{if(near_)q.arms[1].rotation.x=-.5-Math.max(0,Math.sin(t*.002+i))*.7});
  if(cut)return;if(stage===25){stage=26;offer('The Documents','An unknown number is calling Ayushman…',docsIntro)}
  if(stage===31&&!s7&&Math.hypot(p.x-(FX-W_/2),p.z-FZ)<6){if(worn[0].length&&worn[1].length&&!drive){$('msg').textContent='Security: “Welcome, please come in.”';startInside()}else $('msg').textContent=drive?'Security: “Leave your vehicle outside.”':'Security: “Royal dress only. Both of you need a suit or coat.”'}
  if(stage!==33||!s7)return;drive=null;if(cur!==1){swap();$('msg').textContent='Stay as Sanchita. Ayushman is searching.'}
  const spot=SPOTS[s7.i],close=S.position.distanceTo(A.position)<11;
  const d=walkTo({g:A,legs:A.userData.legs,arms:A.userData.arms,get ph(){return s7.ph},set ph(v){s7.ph=v}},spot.g.position.x,spot.g.position.z+(spot.g.position.z<FZ?2.4:-2.4),1.7,dt);
  if(d<=.3&&!s7.talking){A.rotation.y=spot.g.position.z<FZ?Math.PI:0;A.userData.arms.forEach((a,j)=>{a.rotation.x=-1.1+Math.sin(t*.01+j*3)*.3});
    if(close){s7.p+=dt;s7.next-=dt;$('msg').textContent='Ayushman is searching… '+Math.min(100,Math.round(s7.p/13*100))+'%'}else $('msg').textContent='Stay close to Ayushman!'}
  if(s7.p>=13){spot.ring.visible=false;const got=s7.i!==1;if(got)s7.found++;$('msg').textContent=got?'A document! '+s7.found+' of 3':'Nothing here';s7.i++;s7.p=0}
  if(s7.found>=3){act7.hidden=ask.hidden=true;s7=null;stage=35;talk([['Ayushman','Got all three. Let’s go.'],['Sanchita','Finally! I’ve never talked so much in my life.']],()=>{const d_=3.6*Math.max(1,.9/cam.aspect);A.position.set(FX-18,0,FZ);S.position.set(FX-17,0,FZ);A.rotation.set(0,.3,0);S.rotation.set(0,-.3,0);cam.position.set(FX-17.5,1.8,FZ+d_);cam.lookAt(FX-17.5,1.25,FZ)},()=>{A.position.set(FX-W_/2-8,0,FZ-1);S.position.set(FX-W_/2-8,0,FZ+1);yaw=-Math.PI/2;complete(6)});return}
  if(!s7.hunter&&s7.next<=0){const free=guards.filter(q=>q.calm<=0).sort((a,b)=>a.g.position.distanceTo(A.position)-b.g.position.distanceTo(A.position))[0];if(free){s7.hunter=free;$('msg').textContent='Security is suspicious! Go and talk.'}}
  guards.forEach((q,i)=>{q.calm-=dt;if(q===s7.hunter){if(s7.talking){walkTo(q,q.g.position.x,q.g.position.z,0,dt);q.g.rotation.y=Math.atan2(S.position.x-q.g.position.x,S.position.z-q.g.position.z)}
      else if(walkTo(q,A.position.x,A.position.z,q.speed,dt)<1.4){s7.strikes++;s7.hunter=null;s7.next=8;q.calm=12;if(s7.strikes>=3)fail7();else $('msg').textContent='Spotted! Warning '+s7.strikes+' of 3'}}
    else walkTo(q,SEC[i][0]+Math.sin(t*.0003+i*2)*3,SEC[i][1]+Math.cos(t*.0004+i)*3,.8,dt)});
  if(s7&&s7.hunter&&!s7.talking&&S.position.distanceTo(s7.hunter.g.position)<3.2)converse(s7.hunter)}
// night lamps that cast real shadows
let shadowFrame=0;r.shadowMap.autoUpdate=false;
const spotL=[0].map(()=>{const l=new THREE.SpotLight(0xffd9a0,0,18,1.05,.6,1.2);l.castShadow=true;l.shadow.mapSize.set(512,512);l.shadow.bias=-.002;scene.add(l,l.target);return l});
function lampStep(){const p=who[cur].position,night=sky.material.uniforms.n.value;r.shadowMap.needsUpdate=shadowFrame++%2===0;spotL[0].shadow.autoUpdate=night>.3;const near2=lamps.map(([x,z])=>[Math.hypot(x-p.x,z-p.z),x,z]).sort((a,b)=>a[0]-b[0]);
  spotL.forEach((l,i)=>{const q=near2[i];if(!q)return;const[d,x,z]=q;l.position.set(x,4.4,z);l.target.position.set(x,0,z);l.intensity=night*1.8*Math.max(0,Math.min(1,(30-d)/10))})}
{const list=$('testlist'),b=document.createElement('button');b.textContent='Mission 7: The Documents';list.append(b);
  b.onclick=()=>{list.hidden=true;$('main').hidden=false;showMenu(false);jumpTo(3);sawKiss=false;MISSIONS[2].done=true;['Beach Sunset','Walk Me Home','Trouble on the Road'].forEach(title=>MISSIONS.push({title,detail:'Done.',done:true}));stage=26;docsIntro()}}
// Mission 8: The Chocolate
let s8=null;
const buy8=document.createElement('button');buy8.hidden=true;buy8.textContent='Buy chocolate';buy8.style.background='#7a4a1c';document.querySelector('nav').prepend(buy8);
const bars=[A,S].map(c=>{const m=add(c.userData.arms[1].userData.k,box(.1,.2,.03),0x6a3a8a,0,-.38,.06);add(m,box(.102,.04,.032),0xd9c27a,0,.03,0);m.visible=false;return m});
const SHOP8=[[132,27],[-66,25]];
function reset8(){s8=null;buy8.hidden=true;bars.forEach(b=>b.visible=false)}
function note8(detail){const m=MISSIONS[MISSIONS.length-1];m.detail=detail;buzz()}
function chocoIntro(){reset8();stand(0);stand(1);drive=null;stage=41;clock=100;
  talk([['','The next morning…'],['Sanchita 💬','Meet me outside OS Academy at sunset. Don’t be late!'],['Ayushman','A surprise for her. She once said dark is too bitter… she likes it silky.'],['Sanchita','I’ll surprise him too. He says nuts make everything better.']],
  ()=>{A.position.set(-4.45,0,-13);S.position.set(-3.55,0,-13);A.rotation.set(0,.25,0);S.rotation.set(0,-.25,0);const d=3.6*Math.max(1,.9/cam.aspect);cam.position.set(-4,1.8,-13+d);cam.lookAt(-4,1.25,-13)},
  ()=>{if(cur!==0)swap();A.position.set(-4.45,0,-11);S.position.set(-3.55,0,-11);s8={part:0,time:240};stage=42;setTask('The Chocolate','Step 1: As Ayushman, buy her chocolate at Fresh Mart. Clue: dark is too bitter, she likes it silky.');setMark(132,27)})}
function chooseBar(){const i=cur,right=i===0?'Silk':'Hazelnut';ask.hidden=false;ask.innerHTML='<div><p><b>Which chocolate?</b></p></div>';
  ['Dark 70%','Silk','Hazelnut'].forEach(n=>{const b=document.createElement('button');b.textContent='🍫 '+n;b.onclick=()=>{ask.hidden=true;if(!s8)return;if(n!==right){$('msg').textContent='Hmm… remember what '+(i?'he':'she')+' said.';return}
      if(s8.part===0){s8.part=1;note8('✅ Step 1 done.<br>Step 2: Switch ❤️ to Sanchita and buy his chocolate at Sweet Bakery. Don’t let him see!<br>Clue: he says nuts make everything better.');setMark(-66,25)}
      else{s8.part=2;s8.time=240;note8('✅ Steps 1 and 2 done.<br>Step 3: Bring BOTH of them to the bench outside OS Academy before sunset.');setMark(-4,-13)}
      $('msg').textContent='Got it! Keep it a secret.'};ask.firstChild.append(b)})}
buy8.onclick=()=>{if(s8)chooseBar()};
function chocoEnd(){reset8();clearMark();stage=43;clock=117;
  talk([['Ayushman','I got you something.'],['Sanchita','Wait… me first!'],['','They both hold out a chocolate at the very same moment.'],['Sanchita','You too?!'],['Ayushman','Silk. Because dark is too bitter.'],['Sanchita','And hazelnut. You remembered… and so did I.'],['','They share them on the old bench until the sun goes down.']],
  ()=>{seated[0]={b:0,off:-.34};seated[1]={b:0,off:.34};bars.forEach(b=>b.visible=cut.i>=2);
    who.forEach((c,i)=>{if(cut.i>=1){const a=c.userData.arms[1];a.rotation.set(-1.15,0,i?-.35:.35);a.userData.k.rotation.set(-.6,0,0)}});
    const d=Math.max(3.2,1.8/cam.aspect);cam.position.set(-4+(cut.i%2?.9:-.9),1.6,-15+d);cam.lookAt(-4,1.05,-15)},
  ()=>{bars.forEach(b=>b.visible=false);stage=45;complete(7)})}
function chocoStep(t,dt){if(cut)return;if(stage===35){stage=40;offer('The Chocolate','The next morning, each of them has a secret plan.',chocoIntro)}
  if(stage!==42||!s8)return;
  const p=who[cur].position,at=SHOP8[s8.part],near_=at&&cur===s8.part&&!drive&&Math.hypot(p.x-at[0],p.z-at[1])<5;
  const seen=near_&&s8.part===1&&A.position.distanceTo(S.position)<15;if(seen)$('msg').textContent='He’ll see! Wait until he is farther away.';
  buy8.hidden=!near_||seen||!ask.hidden;
  if(s8.part===2){s8.time-=dt;$('msg').textContent='Sunset in '+Math.floor(s8.time/60)+':'+String(Math.floor(s8.time%60)).padStart(2,'0');
    if(s8.time<=0){s8.time=240;$('msg').textContent='The sun set too soon. Try again!'}
    if(!drive&&[A,S].every(c=>Math.hypot(c.position.x+4,c.position.z+14)<6))chocoEnd()}}
{const list=$('testlist'),b=document.createElement('button');b.textContent='Mission 8: The Chocolate';list.append(b);
  b.onclick=()=>{list.hidden=true;$('main').hidden=false;showMenu(false);jumpTo(3);sawKiss=false;MISSIONS[2].done=true;['Beach Sunset','Walk Me Home','Trouble on the Road','The Documents'].forEach(title=>MISSIONS.push({title,detail:'Done.',done:true}));stage=40;chocoIntro()}}
// lightweight mode for phones
if(MOB){
  level=3;blur=false;sun.castShadow=false;r.shadowMap.enabled=false;envAt=Infinity;
  grass.count=1600;crownF.geometry=new THREE.IcosahedronGeometry(1.15,0);crownF.material.vertexColors=false;crownF.material.needsUpdate=true;
  scene.traverse(o=>{if(!o.isInstancedMesh||o===grass||o===crownF||o===trunkF)return;const t=o.geometry.type;if(t==='CircleGeometry')o.count=Math.floor(o.count*.45);else if(t==='DodecahedronGeometry'||(t==='BufferGeometry'&&o.material.side===THREE.DoubleSide))o.count=Math.floor(o.count*.25)});
  peds.splice(14).forEach(w=>scene.remove(w.g));traffic.splice(8).forEach(c=>scene.remove(c.g));
  [...spotL,...inner,lamp].forEach(l=>scene.remove(l));
  const cheap=new Map(),lighten=m=>{if(!m||!m.isMeshStandardMaterial)return m;if(!cheap.has(m)){const n=new THREE.MeshLambertMaterial({color:m.color,map:m.map,transparent:m.transparent,opacity:m.opacity,side:m.side,vertexColors:m.vertexColors,emissive:m.emissive,emissiveMap:m.emissiveMap,emissiveIntensity:m.emissiveIntensity});cheap.set(m,n)}return cheap.get(m)};
  const keep=new Set([A.userData.hm,S.userData.hm,floor]);
  scene.traverse(o=>{if(o.isMesh&&!keep.has(o))o.material=lighten(o.material)});
  [tint.A,tint.S].forEach(list=>list.forEach(o=>o.material=lighten(o.material)));
  floor.material.normalMap=null;floor.material.needsUpdate=true;
  cam.far=260;cam.updateProjectionMatrix();r.setPixelRatio(.8);size();
  const fullMap=minimap;let frame_=0;minimap=function(){if(frame_++%4===0)fullMap()};
  const baseSet=applySet;applySet=function(){baseSet();r.domElement.style.filter='none';sun.castShadow=false;grass.count=[900,1600,2600][set.q];r.setPixelRatio([.6,.8,1][set.q]);blur=false;size()};applySet();
  $('play').addEventListener('click',()=>{try{const f=document.documentElement.requestFullscreen();f&&f.then(()=>screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}});
}
// frustum culling, simple occlusion culling and distance streaming
const VIEW=MOB?130:300,SMALL=MOB?65:140;
let cullList=null,occ=null,bigFrustum=new THREE.Frustum();const projM=new THREE.Matrix4(),hiddenNow=[],sph=new THREE.Sphere();
function buildCulling(){
  // split map-wide instanced sets into 60 m cells so each cell can be unloaded
  scene.children.filter(o=>o.isInstancedMesh&&o!==grass&&o!==petals&&o.count>80).forEach(im=>{const cells=new Map(),m=new THREE.Matrix4(),p=new THREE.Vector3();
    for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);p.setFromMatrixPosition(m);const key=Math.floor(p.x/60)+','+Math.floor(p.z/60);if(!cells.has(key))cells.set(key,[]);cells.get(key).push(i)}
    cells.forEach((ids,key)=>{const part=new THREE.InstancedMesh(im.geometry,im.material,ids.length),c=new THREE.Color();ids.forEach((i,n)=>{im.getMatrixAt(i,m);part.setMatrixAt(n,m);if(im.instanceColor){c.fromArray(im.instanceColor.array,i*3);part.setColorAt(n,c)}});
      const[x,z]=key.split(',').map(Number);part.castShadow=im.castShadow;part.receiveShadow=im.receiveShadow;part.frustumCulled=false;part.userData.cell=new THREE.Vector3(x*60+30,5,z*60+30);scene.add(part)});scene.remove(im)});
  scene.updateMatrixWorld(true);const box_=new THREE.Box3(),c=new THREE.Vector3(),sz=new THREE.Vector3();cullList=[];
  scene.children.forEach(o=>{if(o===sky||o===floor||o===grass||o===petals||o===beacon||o===arrow||o===football||o.isLight||o.isPoints||(o.isSprite&&o.scale.x>10))return;
    if(o.userData.cell){cullList.push({o,fix:o.userData.cell,r:48});return}
    if(o.isInstancedMesh)return;
    if(o.isMesh){o.geometry.computeBoundingSphere();const s=o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld);cullList.push({o,fix:s.center,r:s.radius});return}
    if(o.isSprite){cullList.push({o,off:new THREE.Vector3(),r:o.scale.x});return}
    box_.setFromObject(o);if(box_.isEmpty())return;box_.getCenter(c);box_.getSize(sz);cullList.push({o,off:c.clone().sub(o.position),r:Math.max(3,sz.length()/2),mover:true})});
  occ=walls.filter(([a,b,c_,d])=>b-a>=6&&d-c_>=6)}
function blocked(px,pz,x,z){const dx=x-px,dz=z-pz;return occ.some(([a,b,c,d])=>{let t0=.02,t1=.9;
  for(const[p,v,lo,hi]of[[px,dx,a,b],[pz,dz,c,d]]){if(Math.abs(v)<1e-6){if(p<lo||p>hi)return false;continue}let u=(lo-p)/v,w=(hi-p)/v;if(u>w)[u,w]=[w,u];t0=Math.max(t0,u);t1=Math.min(t1,w);if(t0>t1)return false}return true})}
const baseDraw=draw;draw=function(k){
  if(loading)return;
  if(!$('menu').hidden){baseDraw(k);return}
  if(!cullList)buildCulling();
  cam.updateMatrixWorld();bigFrustum.setFromProjectionMatrix(projM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  const cx=cam.position.x,cz=cam.position.z,low=cam.position.y<5.5;
  for(const e of cullList){const o=e.o;if(!o.visible||!o.parent)continue;const center=e.fix||sph.center.copy(o.position).add(e.off),d=Math.hypot(center.x-cx,center.z-cz);
    let hide=d-e.r>(e.r<2?SMALL:VIEW);
    if(!hide&&d>e.r+14){sph.radius=e.r;if(e.fix)sph.center.copy(e.fix);hide=!bigFrustum.intersectsSphere(sph)}
    if(!hide&&low&&e.mover&&e.r<4&&d>15)hide=blocked(cx,cz,center.x,center.z);
    if(hide){o.visible=false;hiddenNow.push(o)}}
  baseDraw(k);
  for(const o of hiddenNow)o.visible=true;hiddenNow.length=0};
// loading screen: do the slow one-time work before play
var loading=true;
(function(){
  const box=$('loading'),bar=$('lbar'),text=$('ltext');
  const steps=[
    ['Building the map…',()=>{if(!cullList)buildCulling()}],
    ['Preparing textures…',()=>{const done=new Set();scene.traverse(o=>{const m=o.material;if(!m)return;[m.map,m.normalMap,m.bumpMap,m.emissiveMap].forEach(t=>{if(t&&!done.has(t)&&t.image&&t.image.width){done.add(t);r.initTexture(t)}})})}],
    ['Compiling graphics…',()=>r.compile(scene,cam)],
    ['Loading the world into memory…',()=>{const pos=cam.position.clone(),q=cam.quaternion.clone(),far=cam.far,fog=scene.fog;scene.fog.near=2000;scene.fog.far=3000;cam.far=2000;cam.updateProjectionMatrix();cam.position.set(0,650,1);cam.lookAt(0,0,0);r.setRenderTarget(null);r.render(scene,cam);cam.position.copy(pos);cam.quaternion.copy(q);cam.far=far;cam.updateProjectionMatrix();fog.near=90;fog.far=460}],
    ['Planning roads…',()=>{findRoute(A.position,{x:100,z:100})}]];
  let n=0;
  function finish(){loading=false;bar.style.width='100%';text.textContent='Ready';setTimeout(()=>box.remove(),250)}
  function next(){if(n>=steps.length){finish();return}const[label,run]=steps[n];text.textContent=label;bar.style.width=Math.round((n+.4)/steps.length*100)+'%';
    setTimeout(()=>{try{run()}catch(e){console.warn(label,e)}n++;next()},60)}
  next()})();
r.setAnimationLoop(t=>{
  autoQuality(Math.min(.1,(t-prev)/1000));
  if(!prev)showInv();
  const dt=Math.min(.05,(t-prev)/1000);prev=t;
  const k=(a,b)=>keys[a]||keys[b]?1:0;
  let rt=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft')+jx,fw=k('KeyW','ArrowUp')-k('KeyS','ArrowDown')-jy;
  const len=Math.hypot(rt,fw),move=len>.15,fast=run||k('ShiftLeft','ShiftRight');
  if(len>1){rt/=len;fw/=len}
  who.forEach((p,i)=>{
    const on=i===cur&&move,sp=fast?4.5:2;
    if(on){const mx=rt*Math.cos(yaw)-fw*Math.sin(yaw),mz=-rt*Math.sin(yaw)-fw*Math.cos(yaw);
      p.position.x=Math.max(-260,Math.min(260,p.position.x+mx*sp*dt));p.position.z=Math.max(-260,Math.min(260,p.position.z+mz*sp*dt));
      const d=Math.atan2(mx,mz)-p.rotation.y;p.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*12);
      phase[i]+=dt*(fast?9.6:7.1)}
    const ease=Math.min(1,dt*7);
    amp[i]+=((on?(fast?.82:.48):0)-amp[i])*ease;runK[i]+=((on&&fast?1:0)-runK[i])*ease;
    const m=amp[i],rk=runK[i],go=Math.min(1,m/.48),ph=phase[i];
    p.userData.legs.forEach((l,n)=>{const q=ph+n*Math.PI,swing=Math.max(0,-Math.cos(q));
      l.rotation.x=m*Math.sin(q)-rk*.22;
      l.userData.k.rotation.x=go*(.08+Math.pow(swing,1.4)*(.95+rk*.95)+rk*.3+(1-rk)*.14*Math.pow(Math.max(0,Math.sin(2*q)),2))});
    p.userData.arms.forEach((a,n)=>{const q=ph+n*Math.PI;
      a.rotation.x=-m*(.75+rk*.5)*Math.sin(q)+rk*.1;
      a.userData.k.rotation.x=-.1-go*(.12+Math.max(0,Math.sin(q))*.4)-rk*1.25});
    bob[i]=go*((1-rk)*.05*(Math.abs(Math.cos(ph))-.6)+rk*.11*Math.abs(Math.sin(ph)));
    sway[i]=go*(1-rk)*.028*Math.sin(ph);lean[i]=go*.04+rk*.18;
  });
  focus.lerp(who[cur].position,Math.min(1,dt*6));
  const ox=Math.sin(yaw),oz=Math.cos(yaw);let cd=0;
  while(cd<dist){const n=cd+.1,x=focus.x+ox*n,z=focus.z+oz*n;if(walls.some(([a,b,c,d])=>x>a-.25&&x<b+.25&&z>c-.25&&z<d+.25))break;cd=n}
  cd=Math.max(.9,Math.min(cd,dist));cam.position.set(focus.x+ox*cd,1.8+Math.tan(pitch)*cd,focus.z+oz*cd);cam.lookAt(focus.x,1.8,focus.z);sky.position.copy(cam.position);sky.material.uniforms.t.value=t/1000;minimap();
  sun.position.set(focus.x+3,6,focus.z+4);sun.target.position.copy(focus);
  draw(extras(t,dt,move,fast));
});
