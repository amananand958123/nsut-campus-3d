// Each frond has its own bent midrib and two sloping halves. A shared mask
// cuts spaces between the leaflets, including on smaller mobile canopies.
function palmBladeMap(){
  return tex(512,256,(c,w,h)=>{
    c.strokeStyle='#dbc482';c.lineWidth=6;c.lineCap='round';
    c.beginPath();c.moveTo(1,128);c.lineTo(504,128);c.stroke();
    for(let k=0;k<29;k++)for(const sign of [-1,1]){
      const t=k/29,x=14+t*452+sign*3;
      const l=(.65+.34*Math.sin(t*Math.PI))*(98+17*Math.cos(k*11.785+sign));
      const end=Math.min(510,x+22+38*t+14*Math.sin(k*33.1));
      const y=129+sign*l;
      const green=Math.round(163+49*t+32*Math.sin(k*2.15+3*sign));
      c.fillStyle='rgb('+Math.round(.87*green)+','+green+','+Math.round(.70*green)+')';
      c.beginPath();c.moveTo(x-6,128);
      c.quadraticCurveTo(x+1,128+sign*l*.57,end,y);
      c.quadraticCurveTo(x+28,128+sign*l*.49,x+10,128);
      c.fill();
      c.beginPath();c.moveTo(x+3,128);
      c.quadraticCurveTo(x+16,128+sign*l*.48,end-1,y-sign*3);
      c.lineWidth=1.2;c.strokeStyle='rgba(251,255,212,.47)';c.stroke();
    }
  });
}
function archFronds(fronds,segments=mobile?6:9){
  const p=[],uv=[],colors=[],indices=[];
  for(const [i,f] of fronds.entries()){
    const dx=Math.cos(f.ang),dz=Math.sin(f.ang),rx=-dz,rz=dx;
    const shade=.70+.22*Math.cos(i*2.17)+.13*f.lift;
    for(let j=0;j<=segments;j++){
      const t=j/segments,r=f.reach*t;
      const height=f.lift*(2*t-t*t)-f.drop*t*t-.083*t*t*t;
      const half=(.014+.263*Math.sin(Math.PI*t)**.8)*(f.reach>1?1:.71);
      const start=p.length/3;
      for(const side of [-1,0,1]){
        const s=side*half;
        p.push(dx*r+rx*s,height-Math.abs(s)*.53, dz*r+rz*s);
        uv.push(t,.5+.5*side);
        const k=shade*(.73+.57*t)*(side?1.08:.94);
        colors.push(k*.94,k,k*.89);
      }
      for(const a of [start-3,start-2])if(j)indices.push(a,a+1,a+3,a+3,a+1,a+4);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  return geo;
}
function gardenerClay(){
  const grain=tex(256,128,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h);
    for(const [y,tint] of [[0,'#897668'],[.12,'#ded5c9'],[.25,'#fffcf4'],[.86,'#eeeae2'],[1,'#ada299']])grad.addColorStop(y,tint);
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    let i=72367;
    const random=()=>((i=Math.imul(i,1664525)+1013904223>>>0)/4294967296);
    for(let j=0;j<6200;j++){
      c.fillStyle=j%4?'rgba(99,76,58,.11)':'rgba(255,255,240,.29)';
      c.fillRect(random()*w,random()*h,.7+random()*2.6,.69+random());
    }
    for(let j=0;j<28;j++){
      c.fillStyle='rgba(128,104,78,.16)';c.fillRect(0,random()*h,w,.62);
    }
  });
  const profile=(rows)=>new THREE.LatheGeometry(rows.map(([r,y])=>new THREE.Vector2(r,y)),20);
  return {
    body:profile([[.151,-.216],[.186,-.215],[.191,-.202],[.191,-.183],
      [.197,-.178],[.262,.111],[.271,.13],[.273,.139],[.269,.144],[.28,.178],[.277,.206]]),
    rim:profile([[.278,-.036],[.293,-.035],[.303,-.024],[.304,.016],[.298,.031],
      [.287,.035],[.268,.03],[.263,.022],[.263,-.026]]),
    material:new THREE.MeshStandardMaterial({map:grain,roughness:.87})
  };
}

// Garden beds use irregular leaf clusters, individual arching fronds and
// terracotta containers. Reuse one leaf mesh across each planting group.
let leafSprayMap;
function gardenSpray(){
  if(leafSprayMap)return leafSprayMap;
  let seed=2314;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  leafSprayMap=tex(256,256,ctx=>{
    // Overlapping twigs in greyscale allow the same cutout to take leaf and
    // flower colours from instance attributes. Leave air between the tips.
    for(let i=0;i<24;i++){
      const a=i*2.4,l=70+random()*52;
      const dx=Math.sin(a),dy=Math.cos(a);
      ctx.strokeStyle='#8b816e';ctx.lineWidth=1.7;
      ctx.beginPath();ctx.moveTo(128,128);ctx.lineTo(128+l*dx,128+l*dy);ctx.stroke();
      for(let j=0;j<10;j++){
        const side=j%2?1:-1,t=.06+.09*j;
        const offset=side*(3+random()*11)*(1-t*.5);
        const x=128+l*t*dx+offset*dy,y=128+l*t*dy-offset*dx;
        const k=Math.floor(145+random()*76+t*31);
        const len=9+random()*9;
        ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx)+side*(random()-.98));
        ctx.beginPath();ctx.moveTo(-len*.78,0);
        ctx.quadraticCurveTo(-1,-len*.81,len,0);ctx.quadraticCurveTo(-3,len*.89,-len*.78,0);
        ctx.fillStyle='rgb('+k+','+k+','+Math.floor(k*.955)+')';ctx.fill();
        ctx.beginPath();ctx.moveTo(-len*.7,0);ctx.lineTo(len*.77,-1);
        ctx.strokeStyle='rgba(255,255,240,.47)';ctx.lineWidth=.97;ctx.stroke();ctx.restore();
      }
    }
  });
  return leafSprayMap;
}
function campusGarden(parent,seed,coarse){
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pieces=[],stems=[],containers=[],palms=[],shadows=[];
  const up=new THREE.Vector3(0,1,0);
  const green=0x638146,clay=0xae5638;
  function leafShape(long){
    const positions=[],normals=[],uv=[],colors=[],indices=[];
    const v=new THREE.Vector3(),u=new THREE.Vector3(),n=new THREE.Vector3();
    function vertex(p,normal,shade){
      positions.push(...p.toArray());normals.push(...normal.toArray());
      colors.push(shade,shade,shade);
    }
    const count=long?23:coarse?52:88;
    for(let i=0;i<count;i++){
      const theta=i*2.39996+random()*.28,dy=i/count*2-1,rad=Math.sqrt(1-dy*dy);
      n.set(Math.cos(theta)*rad,dy,Math.sin(theta)*rad);
      u.set(-Math.sin(theta),0,Math.cos(theta));
      v.crossVectors(n,u).normalize();
      const base=positions.length/3;
      if(long){
        const width=.045+random()*.057,reach=.32+.68*(i/count),lift=1-.43*reach;
        const dir=new THREE.Vector3(Math.cos(theta),0,Math.sin(theta));
        for(let j=0;j<6;j++){
          const t=j/5,height=lift*(1-(1-t)*(1-t))-.49*reach*t*t;
          const center=dir.clone().multiplyScalar(t*t*reach);
          center.y=height;
          const half=width*(.06+Math.sin(Math.PI*t));
          for(const side of [-1,1]){
            const normal=up.clone().addScaledVector(dir,t*1.6-.96).addScaledVector(u,side*.32).normalize();
            vertex(center.clone().addScaledVector(u,side*half),normal,.40+t*.62+random()*.14);
          }
          if(j>0){
            const k=base+2*j;
            indices.push(k-2,k-1,k,k,k-1,k+1);
          }
        }
      }else{
        const centre=n.clone().multiplyScalar(.72+random()*.24);
        const shade=(.81+random()*.47)*(.85+.26*n.y);
        const length=(.34+random()*.18)*(coarse?1.22:1),width=length*(.71+random()*.28);
        const twist=random()*Math.PI;
        const forward=v.clone().multiplyScalar(Math.cos(twist)).addScaledVector(u,Math.sin(twist));
        const across=v.clone().multiplyScalar(-Math.sin(twist)).addScaledVector(u,Math.cos(twist));
        for(const [a,b,curve] of [[1,0,-.013],[-.13,-1,.035],[-1,0,-.015],[-.13,1,.048]]){
          const p=centre.clone().addScaledVector(forward,a*length).addScaledVector(across,b*width).addScaledVector(n,curve);
          const normal=n.clone().addScaledVector(forward,a*.27).addScaledVector(across,b*.21).normalize();
          vertex(p,normal,shade*(a>0?1.22:.93));
        }
        uv.push(1,1,0,1,0,0,1,0);
        indices.push(base,base+1,base+2,base,base+2,base+3);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(indices);
    if(!long)g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    return g;
  }
  function bush(x,y,z,w,h,d,color=green){
    pieces.push([x,y,z,w,h,d,random()*6.28,color]);
  }
  function tree(x,y,z,H,r,bark=0x74634c){
    stems.push([x,y+H*.36,z,r*.081,H*.72,r*.081,0,bark]);
    bush(x,y+H*.69,z,r*.81,r*.98,r*.83,0x445d35);
    for(let i=0;i<12;i++){
      const angle=i*2.4,rad=r*(.31+random()*.37);
      bush(x+Math.cos(angle)*rad,y+H*.7+(random()-.4)*r,z+Math.sin(angle)*rad,
        r*.56,r*(.46+random()*.24),r*.6,[0x719258,0x58713a,0x4f6e43][i%3]);
    }
    shadows.push([x,y+.019,z,r*2.9,r*2.9,1,0,0xffffff]);
  }
  function pot(x,y,z,scale,fronds=true,potColor=clay,bloomColor=null){
    containers.push([x,y+scale*.5,z,scale,scale,scale,0,potColor]);
    shadows.push([x,y+.008,z,scale*2.7,scale*2.7,1,0,0xffffff]);
    if(fronds){
      palms.push([x,y+scale,z,scale*1.63,scale*2.24,scale*1.63,random()*6,0x598338]);
      if(scale>.36)palms.push([x,y+scale*1.08,z,scale*1.2,scale*1.75,scale*1.2,random()*6+1.1,0x4b772e]);
    }else if(bloomColor){
      bush(x,y+1.26*scale,z,.76*scale,.56*scale,.74*scale,0x49732f);
      for(let i=0;i<5;i++){
        const a=i*1.26+random()*.4,d=scale*(i?(.16+random()*.11):0);
        bush(x+Math.cos(a)*d,y+(1.42+random()*.21)*scale,z+Math.sin(a)*d,
          scale*(.28+random()*.11),scale*(.26+random()*.10),scale*(.28+random()*.11),bloomColor);
      }
    }else bush(x,y+1.34*scale,z,.72*scale,.77*scale,.69*scale,0x6d9235);
  }
  function palm(x,y,z,height=4.4,crownScale=1,potScale=0,potColor=clay){
    const base=potScale?y+potScale*.95:y;
    if(potScale)containers.push([x,y+potScale*.5,z,potScale,potScale,potScale,0,potColor]);
    const trunkH=Math.max(1.1,height-.75*crownScale);
    const rad=.088+.015*Math.min(1.4,crownScale);
    stems.push([x,base+trunkH*.46,z,rad*.92,trunkH*.92,rad*.92,0,0x7d7160]);
    stems.push([x,base+trunkH*.92,z,rad*.82,.42,rad*.82,0,0x567b33]);
    const cy=base+trunkH+.08;
    palms.push([x,cy,z,crownScale*1.55,crownScale*1.65,crownScale*1.55,random()*6,0x588635]);
    palms.push([x,cy+.14*crownScale,z,crownScale*1.12,crownScale*1.48,crownScale*1.12,random()*6+1.05,0x679440]);
    shadows.push([x,y+.016,z,crownScale*2.5,crownScale*2.5,1,0,0xffffff]);
  }
  function finish(){
    const matte=(opt={})=>new THREE.MeshStandardMaterial({roughness:.93,...opt});
    function scatter(items,geometry,material,cast=true,flat=false){
      if(!items.length)return;
      const mesh=new THREE.InstancedMesh(geometry,material,items.length);
      const obj=new THREE.Object3D(),col=new THREE.Color(),bounds=new THREE.Box3();
      for(const [i,[x,y,z,w,h,d,angle,color]] of items.entries()){
        obj.position.set(x,y,z);obj.rotation.set(flat?-Math.PI/2:0,angle,0);obj.scale.set(w,h,d);
        obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);
        mesh.setColorAt(i,col.set(color));
        bounds.expandByPoint(obj.position);
      }
      // Each bush has a closed woody core for its shadow. Individual
      // leaves receive shadows, but need no duplicate alpha-tested pass.
      mesh.castShadow=cast&&!material.alphaTest;mesh.receiveShadow=cast;
      if(parent===S){
        parent.add(spatialBatch(mesh,material.alphaTest?65:255,null,15));
        return;
      }
      geometry.boundingSphere=bounds.getBoundingSphere(new THREE.Sphere());
      geometry.boundingSphere.radius+=Math.max(...items.map(item=>Math.max(...item.slice(3,6))))*1.5;
      mesh.frustumCulled=true;
      parent.add(mesh);
    }
    if(pieces.length){
      const core=pieces.map(([x,y,z,w,h,d,angle,c])=>[x,y,z,w*.851,h*.851,d*.851,angle,c]);
      scatter(core,new THREE.IcosahedronGeometry(1,0),matte({color:0x949494}));
      scatter(pieces,leafShape(false),matte({vertexColors:true,side:THREE.DoubleSide,
        map:gardenSpray(),alphaTest:.39}));
    }
    if(palms.length)scatter(palms,leafShape(true),matte({vertexColors:true,side:THREE.DoubleSide}));
    scatter(stems,new THREE.CylinderGeometry(.58,1,1,8),matte());
    if(containers.length){
      scatter(containers,new THREE.CylinderGeometry(.62,.41,1,14),matte());
      const rims=containers.map(([x,y,z,w,h,d,a,c])=>[x,y+h*.416,z,w,h*.128,d,a,c===clay?0xc8754a:c]);
      scatter(rims,new THREE.CylinderGeometry(.672,.672,1,14),matte());
      const soil=containers.map(([x,y,z,w,h,d,a])=>[x,y+h*.511,z,w,.012,d,a,0x453629]);
      scatter(soil,new THREE.CylinderGeometry(.58,.58,1,14),matte(),false);
    }
    const contact=tex(64,64,ctx=>{
      const grad=ctx.createRadialGradient(32,32,0,32,32,32);
      grad.addColorStop(0,'rgba(26,14,5,.88)');grad.addColorStop(.5,'rgba(26,14,5,.36)');
      grad.addColorStop(1,'rgba(26,14,5,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
    });
    scatter(shadows,new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false}),false,true);
  }
  function shrub(x,z,r,h,tint){
    bush(x,h*.72,z,r,h,r,tint);
    shadows.push([x,.062,z,r*3.6,r*3.1,1,0,0xffffff]);
  }
  function rosette(x,y,z,size){
    palms.push([x,y,z,size*.69,size,size*.69,random()*Math.PI*2,0x455e30]);
  }
  function shade(x,y,z,width,depth){
    shadows.push([x,y,z,width,depth,1,0,0xffffff]);
  }
  return {bush,pot,palm,tree,shrub,rosette,finish,random,shade};
}
// Approximate the warm light under a porch in the model's own coordinates.
// Keep light local to the steps and gallery even when the player goes indoors.
// The two room lights stay available to the active interior.
const entranceDusk={value:0};
function lightPorch(material,span){
  const previous=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'|porch';
  material.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer);
    shader.uniforms.entranceDusk=entranceDusk;
    shader.uniforms.porch={value:span};
    const coord='varying vec4 entryPoint;\n';
    shader.vertexShader=coord+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nentryPoint=vec4(position,normal.y);');
    shader.fragmentShader=coord+'uniform vec4 porch; uniform float entranceDusk;\n'+
      shader.fragmentShader.replace('#include <output_fragment>',`
        // x is the half-spacing of two rows, y the height, zw the lit run.
        vec3 d=vec3(abs(entryPoint.x)-porch.x,entryPoint.y-porch.y,
          entryPoint.z-clamp(entryPoint.z,porch.z,porch.w));
        float reach=max(0.,1.-dot(d,d)*.015);
        float wash=reach*reach*(.26+.13*entryPoint.w);
        float along=.91+.09*cos((entryPoint.z-1.)*1.33);
        outgoingLight+=entranceDusk*wash*along*diffuseColor.rgb*vec3(1.,.78,.54);
        #include <output_fragment>`);
  };
}
// Freeze only the immovable parts of a local model. Keep each material, cast
// and receive flag, and the full surface UVs. Moving parts stay separate.
function bakeDetails(group,occlusion=null,allowTransparent=false,porch=null){
  const batches=new Map(),p=new THREE.Vector3(),n=new THREE.Vector3(),normal=new THREE.Matrix3();
  for(const mesh of group.children){
    if(!mesh.isMesh||mesh.isInstancedMesh||Array.isArray(mesh.material)||(mesh.material.transparent&&!allowTransparent)||
       mesh.geometry.attributes.color||mesh.userData.dynamic)continue;
    const id=[mesh.material.id,+mesh.castShadow,+mesh.receiveShadow].join('/');
    if(!batches.has(id))batches.set(id,[]);
    batches.get(id).push(mesh);
  }
  for(const meshes of batches.values()){
    if(meshes.length<2&&!occlusion&&!porch)continue;
    const positions=[],normals=[],uvs=[],rgb=[],indices=[];
    const first=meshes[0];
    for(const mesh of meshes){
      const g=mesh.geometry,offset=positions.length/3;
      const {position,normal:src,uv}=g.attributes;
      mesh.updateMatrix();normal.getNormalMatrix(mesh.matrix);
      for(let i=0;i<position.count;i++){
        p.fromBufferAttribute(position,i).applyMatrix4(mesh.matrix);
        n.fromBufferAttribute(src,i).applyNormalMatrix(normal);
        positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);
        uvs.push(uv?uv.getX(i):0,uv?uv.getY(i):0);
        if(occlusion){
          const v=occlusion(p,n,mesh);
          rgb.push(v,v,v);
        }
      }
      if(g.index){for(const index of g.index.array)indices.push(offset+index)}
      else for(let i=0;i<position.count;i++)indices.push(offset+i);
      group.remove(mesh);
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    geometry.setIndex(indices);
    // The lamp material is driven by setSun. Cloning it would freeze its
    // brightness at the time the entrance was built.
    const lamp=porch&&first.material===headM;
    const material=(occlusion||porch)&&!lamp?first.material.clone():first.material;
    if(material!==first.material){
      material.onBeforeCompile=first.material.onBeforeCompile;
      material.customProgramCacheKey=first.material.customProgramCacheKey;
      if(porch&&material.isMeshStandardMaterial)lightPorch(material,porch);
    }
    if(occlusion&&!lamp){
      geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
      material.vertexColors=true;
    }
    const combined=new THREE.Mesh(geometry,material);
    if(meshes.length===1)combined.name=first.name;
    combined.castShadow=first.castShadow;combined.receiveShadow=first.receiveShadow;
    group.add(combined);
  }
}
// The supplied masonry scan is much darker and more variegated than the
// fine red Delhi brick in the entrance photographs. Keep its relief, temper
// the darkest kilns and pick up the slight bloom in the mortar.
function campusClay(){
  const material=new THREE.MeshStandardMaterial(mapped('brick',1,1,.23));
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\n'+
      'vec3 raw=diffuseColor.rgb;\n'+
      'vec3 clayBase=diffuse;\n#ifdef USE_COLOR\n clayBase*=vColor.rgb;\n#endif\n'+
      'float joint=smoothstep(.069,.22,raw.g)*(1.-smoothstep(.07,.18,raw.r-raw.g));\n'+
      'diffuseColor.rgb=vec3(.235,.092,.050)*clayBase+raw*vec3(.56,.49,.45)+vec3(.065,.056,.042)*joint;');
  };
  return material;
}

// The entrance elevations are estimated from the exterior photographs.
const LIBRARY_ID=5260165;
const libraryApproach=Object.freeze({
  rise:2.48, inner:3.04, outer:5.98, bottom:-7.55, lip:-2.32,
  landingDepth:.28, steps:15, soffit:2.10,
  boardWidth:4.92, boardHeight:1.024, boardOffset:.211
});

function librarySurface(x,z) {
  const a=libraryApproach, u=Math.abs(x);
  if(u>=a.outer-.11 || z>a.landingDepth || z<a.bottom)return 0;
  if(z>=a.lip && (u>=a.inner+.12 || z>a.lip+.18))return a.rise;
  if(u>=a.inner+.12 && z<a.lip)
    return a.rise*(z-a.bottom)/(a.lip-a.bottom);
  return 0;
}

function entryApproachHeight(layout,x,z,current) {
  if(layout.id!==LIBRARY_ID)return 0;
  // The path beneath the raised landing also reaches the lower façade.
  return current<.22 && Math.abs(x)<libraryApproach.inner+.12 ? 0:librarySurface(x,z);
}

// The central walk passes UNDER the landing. librarySurface describes the
// walkable tops only, so it cannot protect the camera at the front edge.
function libraryCameraBlocked(x,z,height){
  const a=libraryApproach,u=Math.abs(x),pad=.18;
  if(u>a.outer+pad||z<a.bottom-pad||z>a.landingDepth+pad)return false;
  if(z>=a.lip-pad){
    // Allow space for the recessed lights, slab and near clipping plane.
    if(height<a.rise+pad&&(height>a.soffit-.09-pad||u>a.inner-pad))return true;
    if(u<a.inner+pad&&Math.abs(z-a.lip+.08)<pad+.04&&
       height>a.soffit-pad&&height<a.rise+.95+pad)return true;
  }
  if(u<a.boardWidth/2+pad&&Math.abs(z-a.lip+a.boardOffset)<pad+.04&&
     height>a.soffit-pad&&height<a.soffit+a.boardHeight+pad)return true;
  if(z<a.lip&&u>a.inner-pad){
    const deck=a.rise*Math.max(0,(z-a.bottom)/(a.lip-a.bottom));
    const rail=Math.min(Math.abs(u-a.inner),Math.abs(u-a.outer))<pad+.04;
    if(height<deck+(rail?1.1:.24))return true;
  }
  return false;
}

const hasReferencePortal=id=>[952148762,952148763,952148764,952148794,952148766,12821731,12821732,12821733,12824489].includes(id);
function addReferenceEntrances() {
  const stone=new THREE.MeshStandardMaterial(mapped('stone',.75,.75,.32));
  stone.color.setRGB(1.0,.72,.58);
  const cream=new THREE.MeshStandardMaterial({color:0xc9c1a6,roughness:.91});
  const stepGroove=new THREE.MeshStandardMaterial({color:0x68584a,roughness:.98});
  const dark=new THREE.MeshStandardMaterial({color:0x374e4b,roughness:.74,metalness:.23});
  const bronze=new THREE.MeshStandardMaterial({color:0xbdb9a4,roughness:.67,metalness:.35});
  const brick=campusClay();
  function groupAt(l) {
    const [x,y]=l.world(0,0),g=new THREE.Group();
    g.position.set(x,0,-y);g.rotation.y=l.angle;S.add(g);return g;
  }
  function block(g,m,x,y,z,w,h,d,rotation=0) {
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
    if(m===brick||m===stone) {
      // Scale each face using its own dimensions so tall piers retain brick courses.
      const {position,normal,uv}=mesh.geometry.attributes;
      const period=m===brick?1.32:1.55;
      for(let i=0;i<position.count;i++){
        const u=Math.abs(normal.getX(i))>.5 ? position.getZ(i)+z : position.getX(i)+x;
        const v=Math.abs(normal.getY(i))>.5 ? position.getZ(i)+z : position.getY(i)+y;
        uv.setXY(i,u/period,v/period);
      }
    }
    mesh.position.set(x,y,z);mesh.rotation.x=rotation;
    mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);return mesh;
  }
  function sign(label,x,y,z,w,h,g) {
    const map=tex(1024,256,(ctx,a,b)=>{
      ctx.fillStyle=label==='CENTRAL LIBRARY'?'#0983ad':'#0a5891';ctx.fillRect(0,0,a,b);
      ctx.lineWidth=10;ctx.strokeStyle='#e8eff0';ctx.strokeRect(13,13,a-26,b-26);
      ctx.fillStyle='#f4f6ee';ctx.font='bold 92px system-ui';ctx.textAlign='center';
      ctx.fillText(label,a/2,120,a-92);
      ctx.font='600 51px system-ui';
      ctx.fillText(label==='CENTRAL LIBRARY'?'NETAJI SUBHAS UNIVERSITY OF TECHNOLOGY':'Netaji Subhas University of Technology',a/2,198,a-84);
    });
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map,roughness:.71,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.23}));
    m.position.set(x,y,z);m.rotation.y=Math.PI;g.add(m);
    return m;
  }
  const l=indoorLayouts.get(LIBRARY_ID);
  if(l) {
    const a=libraryApproach,g=groupAt(l);
    const {rise,inner,outer,bottom,lip,steps,soffit}=a;
    const run=(lip-bottom)/steps,w=outer-inner;
    const grooves=new THREE.InstancedMesh(box,stepGroove,steps*6);
    const groovePose=new THREE.Object3D();
    let index=0;
    groovePose.scale.set(w-.075,.012,.010);
    grooves.receiveShadow=true;g.add(grooves);
    const apron=new THREE.PlaneGeometry(outer*2+.6,5.9);
    const uv=apron.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*7,uv.getY(i)*3.2);
    const paving=new THREE.Mesh(apron,new THREE.MeshStandardMaterial(mapped('stone',1,1,.21)));
    paving.material.color.setRGB(1.73,1.6,1.46);
    paving.rotation.x=-Math.PI/2;paving.position.set(0,.097,bottom-2.8);
    paving.receiveShadow=true;g.add(paving);
    // Chain link ends short of the centre walk. Leave space behind it to turn to either flight.
    const wireMap=tex(64,64,(ctx,w,h)=>{
      ctx.clearRect(0,0,w,h);ctx.strokeStyle='#485a4f';ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w,h);ctx.moveTo(w,0);ctx.lineTo(0,h);ctx.stroke();
    },{rep:[28,9]});
    const wire=new THREE.MeshStandardMaterial({map:wireMap,alphaTest:.32,side:THREE.DoubleSide});
    for(const side of [-1,1]){
      const z=bottom-4.7,x=side*4.05;
      const fence=new THREE.Mesh(new THREE.PlaneGeometry(4.5,1.43),wire);
      fence.position.set(x,.87,z);g.add(fence);
      for(const offset of [-2.25,0,2.25])block(g,dark,x+offset,.87,z,.075,1.68,.075);
      for(const y of [.16,1.59])block(g,dark,x,y,z,4.54,.05,.052);
      const m=l.world(x,z),e=l.world(x+2.25,z);
      obstacles.push([...m,.057,e[0]-m[0],e[1]-m[1]]);
    }
    // Side flights have visible risers and a smooth walking surface above the treads.
    for(const side of [-1,1]){
      const x=side*(inner+outer)/2;
      for(let i=0;i<steps;i++){
        const h=(i+1)*rise/steps,z=bottom+(i+.5)*run;
        block(g,stone,x,h/2,z,w,h,run+.008);
        block(g,cream,x,h+.01,z-run*.43,w,.023,.047);
        for(const offset of [.055,.080,.105]){
          groovePose.position.set(x,h+.003,z-run/2+offset);
          groovePose.updateMatrix();grooves.setMatrixAt(index++,groovePose.matrix);
        }
      }
      const slope=Math.atan2(rise,lip-bottom);
      for(const edge of [inner,outer]){
        block(g,dark,side*edge,rise/2+.91,(bottom+lip)/2,.061,.054,Math.hypot(rise,lip-bottom),-slope);
        for(let i=0;i<=5;i++){
          const t=i/5,y=rise*t,z=bottom+(lip-bottom)*t;
          block(g,dark,side*edge,y+.45,z,.058,.90,.058);
        }
      }
    }
    block(g,stone,0,(rise+soffit)/2,lip/2,2*outer,rise-soffit,-lip);
    block(g,cream,0,rise-.071,lip-.1,2*outer,.14,.21);
    for(const x of [-3.9,-1.75,1.75,3.9]){
      block(g,dark,x,soffit-.03,lip+.9,.46,.065,.19);
      block(g,headM,x,soffit-.072,lip+.9,.33,.024,.115);
    }
    for(const side of [-1,1]){
      block(g,dark,side*1.41,rise+.92,lip-.08,2.84,.056,.056);
      for(let i=0;i<5;i++)block(g,dark,side*(.10+i*.69),rise+.46,lip-.08,.043,.92,.056);
    }
    sign('STUDENT ACTIVITY CENTRE',0,1.88,-.16,2.75,.48,g);
    // Anchor the photographed central bay to the actual mapped recess.
    // Keep the cutaway for the reading room clear on the upper landing.
    g.name='Central Library · side flights and recessed screen';
    const mat=(color,r=.9)=>new THREE.MeshStandardMaterial({color,roughness:r});
    const windowFrame=mat(0xdedbc6),lightBrick=brick;
    const screen=mat(0xd3c7a4,.59),well=mat(0x242923),seal=mat(0x41433c),handrail=mat(0x747971,.47);
    const windowGlass=mat(0x627472,.35),lintel=mat(0x4d635e);
    const back=(m,x,y,z,w,h,d,angle=0)=>block(g,m,x,y,z,w,h,d,angle);
    // Recesses have a separate jamb, mesh screen, transom and deep sill.
    function punched(x,y,z,w,h,verticals=2){
      back(well,x,y,z,w+.14,h+.17,.087);
      back(windowGlass,x,y,z-.051,w,h,.054);
      for(const a of [-1,1])back(windowFrame,x,y+a*h/2,z-.10,w+.105,.068,.062);
      for(let i=0;i<=verticals;i++){
        back(windowFrame,x+w*(i/verticals-.5),y,z-.106,i===0||i===verticals?.066:.039,h,.062);
      }
      back(windowFrame,x,y+h*.22,z-.108,w,.044,.068);
      back(cream,x,y-h*.5-.085,z-.105,w+.17,.093,.22);
      for(let i=1;i<13;i++)back(bronze,x+w*(i/13-.5),y,z-.159,.009,h-.04,.009);
    }
    const stairWall=mat(0xd5c6a1);
    for(const side of [-1,1]){
      const slope=Math.atan2(rise,lip-bottom),diagonal=Math.hypot(rise,lip-bottom);
      for(const edge of [inner,outer]){
        back(stairWall,side*edge,rise*.5-.072,(bottom+lip)/2,.15,.42,diagonal,-slope);
        for(const y of [.36,.67])back(handrail,side*edge,rise*.5+y,(bottom+lip)/2,.026,.031,diagonal,-slope);
      }
      // Towers and returns, visible in the wider historical approach photo.
      const width=side===1?3.89:5.43,mid=side*(7.93+width/2);
      back(lightBrick,mid,8.12,side>0?-5.83:-6.0,width,16.22,.54);
      back(lightBrick,mid,16.50,side>0?-4.27:-4.45,width,1.12,3.7);
      for(let y of [2.84,6.13,9.45,12.77,16.04])
        back(dark,mid,y,side>0?-6.12:-6.29,width+.032,.17,.088);
      back(dark,mid,17.09,side>0?-4.27:-4.45,width+.124,.118,3.79);
      back(lightBrick,side*7.82,8.10,-2.79,.27,16.2,5.70);
      for(let y of [2.84,6.13,9.45,12.77,16.04])
        back(dark,side*7.66,y,-2.82,.07,.17,5.79);
      // Lower wall around the landing and the upper, recessed window rows.
      back(lightBrick,side*5.20,3.70,-.365,5.33,7.29,.66);
      back(lightBrick,side*5.18,9.27,-.146,5.24,4.19,.25);
      back(lightBrick,side*7.31,9.02,-.749,.66,4.55,1.48);
      for(const y of [2.84,6.13]){
        back(dark,side*5.20,y,-.718,5.34,.179,.067);
        back(dark,side*7.31,y,-1.49,.67,.179,.063);
      }
      back(cream,side*5.08,7.12,-.73,5.31,.086,.215);
      back(lintel,side*5.13,8.18,-.306,4.52,.144,.095);
      punched(side*6.54,4.34,-.772,1.08,1.74,2);
      for(const center of [3.52,5.68]){
        punched(side*center,7.58,-.32,1.57,1.19,3);
        punched(side*center,9.47,-.337,1.61,1.33,3);
      }
      // The outer stair edge meets a paved return instead of a vertical slit.
      back(lightBrick,side*6.85,rise/2,-1.39,1.62,rise,2.77);
      back(cream,side*6.85,rise+.029,-1.39,1.7,.075,2.77);
    }
    back(lightBrick,0,11.51,-.782,15.28,1.12,1.52);
    back(dark,0,11.39,-1.57,15.31,.19,.076);
    back(cream,0,12.11,-.79,15.35,.088,1.60);
    for(let x=-6.55;x<6.91;x+=1.29)back(seal,x,10.84,-.795,.129,.21,1.41);
    back(lightBrick,0,14.22,-.17,15.48,4.15,.22);
    back(dark,0,14.59,-.317,15.55,.156,.088);
    for(const x of [-5.44,-1.17,1.17,5.44])punched(x,13.32,-.358,1.78,1.08,3);
    // The lower room supplies its own moving doors. Keep the fixed side glazing.
    for(const side of [-1,1]){
      back(well,side*2.03,soffit/2,-.19,1.36,soffit,.337);
      back(windowGlass,side*1.91,1.02,-.38,1.05,1.72,.046);
      back(handrail,side*1.91,1.49,-.418,1.09,.039,.031);
      for(const x of [1.36,1.91,2.46])back(seal,side*x,.969,-.42,.065,1.93,.085);
    }
    for(const side of [-1,1]){
      back(lightBrick,side*2.72,soffit/2,-1.07,.44,soffit,2.17);
      const p=l.world(side*2.72,-1.07),q=l.world(side*2.72,-1.95);
      obstacles.push([...p,.245,q[0]-p[0],q[1]-p[1]]);
    }
    // Actual folding lattice. Leave the opening beneath it wide enough for
    // both leaves to sweep fully without touching either folded panel.
    for(const side of [-1,1]){
      back(lightBrick,side*2.355,3.793,-.414,.51,2.626,.835);
      back(lightBrick,side*2.355,7.892,-.834,.51,5.562,1.655);
      for(const y of [6.13,9.15])back(dark,side*2.355,y,-1.68,.53,.178,.075);
      back(well,side*1.74,3.805,-.30,.934,2.644,.48);
      for(let i=0;i<7;i++)back(screen,side*(1.44+i*.09),3.782,-.62,.028,2.55,.076);
      back(cream,side*2.10,7.71,-1.11,.053,5.18,1.074);
    }
    const opening=rise+InteriorLayout.doorTop+.07,grilleTop=9.53;
    back(well,0,(opening+grilleTop)/2,-.395,4.33,grilleTop-opening,.77);
    for(let i=-2;i<=2;i++){
      back(windowGlass,i*.797,7.30,-.817,.761,4.224,.072);
      back(seal,i*.797,7.307,-.876,.765,.083,.08);
    }
    for(let i=-15;i<=15;i++){
      const x=i*.134;
      back(screen,x,(opening+grilleTop)/2,-1.16,.016,grilleTop-opening,.025);
    }
    const rows=10,rowH=(grilleTop-opening)/rows;
    for(let j=0;j<rows;j++)for(let i=-15;i<15;i++){
      const x=(i+.5)*.134;
      const brace=back(screen,x,opening+(j+.5)*rowH,-1.20,.018,Math.hypot(rowH,.134)+.008,.028);
      brace.rotation.z=((i+j)&1?1:-1)*Math.atan2(.134,rowH);
    }
    for(const y of [opening,opening+rowH*2,opening+rowH*5,opening+rowH*8,grilleTop]){
      back(screen,0,y,-1.236,4.19,.061,.079);
      back(seal,0,y-.048,-1.212,4.186,.021,.052);
    }
    back(lightBrick,0,10.30,-.871,5.18,1.59,1.82);
    back(cream,0,11.12,-.894,5.36,.103,1.96);
    back(brick,0,(rise+soffit)/2,lip-.054,2*inner,rise-soffit,.144);
    back(cream,0,rise+.009,lip-.072,2*inner,.118,.197);
    sign('CENTRAL LIBRARY',0,10.30,-1.816,4.51,1.097,g);
    // Mount the board across the front rail. Keep the doorway below clear.
    const boardY=soffit+a.boardHeight/2;
    back(dark,0,boardY,lip-a.boardOffset+.041,a.boardWidth+.042,a.boardHeight+.025,.079);
    sign('Students Activity Center',0,boardY,lip-a.boardOffset,a.boardWidth,a.boardHeight,g);
    const landscape=campusGarden(g,LIBRARY_ID,mobile);
    const libColors=[0xd94570,0xf0be35,0xcb3a46,0xf2e9dc,0xab499b];
    for(const side of [-1,1]){
      const x=side*6.73;
      back(brick,x,.292,-4.26,1.18,.51,2.19);
      back(cream,x,.56,-4.26,1.224,.08,2.234);
      back(stepGroove,x,.601,-4.26,1.118,.019,2.135);
      landscape.tree(x,.604,-4.74,2.75,1.02);
      for(let i=0;i<4;i++)landscape.bush(x,.85,-3.47-i*.48,.584,.439,.572,0x6e904a);
      landscape.palm(side*7.25,0,-6.65,3.7,.86,.42,0x254b33);
      obstacles.push([...l.world(side*7.25,-6.65),.30]);
      for(let i=0;i<3;i++){
        const px=side*6.38,pz=-6.05-i*.92;
        const potCol=(i+(side>0?1:0))%2?0x264c34:0xae5638;
        landscape.pot(px,0,pz,.34,i===0,potCol,i===0?null:libColors[(i*2+(side>0?1:0))%libColors.length]);
        obstacles.push([...l.world(px,pz),.22]);
      }
      const p=l.world(x,-4.26),q=l.world(x,-4.86);
      obstacles.push([...p,.587,q[0]-p[0],q[1]-p[1]]);
      const face=l.world(x,-2.41),end=l.world(x,-1.19);
      obstacles.push([...face,.80,end[0]-face[0],end[1]-face[1]]);
    }
    landscape.finish();
    bakeDetails(g,(p,n,m)=>{
      if(m.material.isMeshBasicMaterial)return 1;
      const hood=p.z>lip+.04&&p.y<rise-.36;
      const inset=p.z>-.93&&p.y<11.15&&p.y>7.23;
      const core=Math.abs(p.x)<2.26&&p.z>-1.55&&p.y<9.54;
      return (hood?.44:inset?.56:core?.76:1)*(p.y<.23?.69:1)*(n.y<-.87?.76:1);
    },false,new THREE.Vector4(3.45,rise+1.1,bottom+2,lip));
  }
  if(D.features.some(f=>f.id===adminPassage.id)){
    const g=groupAt({world:()=>adminOrigin,angle:Math.atan2(adminDX,-adminDY)});
    g.name='Admin Block · covered public passage';
    const a=adminPassage,{halfWidth,clearance,porticoClearance,porticoDepth,reach,span}=a;
    const y0=a.floor+a.rise,soffit=8.14,top=12.36,faceZ=-reach+.12;
    const material=(color,roughness=.91)=>new THREE.MeshStandardMaterial({color,roughness});
    const belt=material(0x45645b),frame=material(0xd6d0ba),shadow=material(0x253330);
    const glass=material(0x33403e,.33),reveal=material(0x716a58),metal=material(0x99998c,.54);
    const brickFace=brick;
    const sandstone=new THREE.MeshStandardMaterial(mapped('stone',1,1,.18));
    sandstone.color.setRGB(2.15,1.45,.99);
    const granite=new THREE.MeshStandardMaterial(mapped('stone',1,1,.14));
    granite.color.setRGB(1.85,1.76,1.64);
    const redStone=new THREE.MeshStandardMaterial(mapped('stone',1,1,.20));
    redStone.color.setRGB(.81,.35,.235);
    const nosing=material(0xa27460,.64);
    const boxAt=(m,x,y,z,w,h,d)=>{
      const mesh=block(g,m,x,y,z,w,h,d);
      if(m.map){
        const {position,uv,normal}=mesh.geometry.attributes;
        const period=m===brickFace?1.47:m===redStone?2.38:2.13;
        for(let i=0;i<position.count;i++){
          const u=Math.abs(normal.getX(i))>.5?position.getZ(i)+z:position.getX(i)+x;
          const v=Math.abs(normal.getY(i))>.5?position.getZ(i)+z:position.getY(i)+y;
          uv.setXY(i,u/period,v/period);
        }
      }
      return mesh;
    };
    const pier=(m,x,y,z,rTop,rBase,h,faces=20)=>{
      const col=new THREE.Mesh(new THREE.CylinderGeometry(rTop,rBase,h,faces),m);
      col.position.set(x,y,z);col.castShadow=col.receiveShadow=true;g.add(col);
      return col;
    };
    function solid(x,z,r,dx=0,dz=0){
      obstacles.push([...adminWorld(x,z),r,dz*adminDX-dx*adminDY,dz*adminDY+dx*adminDX]);
    }
    // Follow the actual curve of the circular drive, including its offset
    // from the main axis. A small overlap conceals the road's edge bevel.
    const segments=48;
    const drive=lanes.filter(([a,b,,height])=>height===.06&&distanceToSection(adminOrigin,a,b)<32);
    for(let i=0;i<=segments;i++){
      const x=adminApron.half*(i*2/segments-1);
      const onRoad=z=>drive.some(([a,b,r])=>distanceToSection(adminWorld(x,z),a,b)<=r);
      let z=-10;
      while(z>-26&&!onRoad(z))z-=.25;
      if(z<=-26)z=-13-.017*x*x;
      else{
        let inner=z+.25;
        for(let n=0;n<8;n++){
          const mid=(z+inner)*.5;
          if(onRoad(mid))z=mid;else inner=mid;
        }
      }
      adminApron.edge.push(z-.10);
    }
    const court=new THREE.PlaneGeometry(2*adminApron.half,12.60,segments,2);
    const cp=court.attributes.position,ct=court.attributes.uv;
    for(let i=0;i<cp.count;i++){
      const x=cp.getX(i),t=ct.getY(i);
      const z=adminApron.back+t*(adminApron.edge[i%(segments+1)]-adminApron.back);
      cp.setXYZ(i,x,-z,0);ct.setXY(i,x/2.1,z/2.1);
    }
    const approach=new THREE.Mesh(court,sandstone);
    approach.rotation.x=-Math.PI/2;approach.position.y=adminApron.y;
    approach.name='Admin forecourt';
    approach.receiveShadow=true;g.add(approach);
    // Each rise has its own tread, nosing and dark reveal, including the first.
    const run=(a.stairTop-a.stairBase)/a.steps;
    for(let i=0;i<a.steps;i++){
      const z=a.stairBase+i*run,h=a.floor+a.rise*(i+1)/a.steps;
      const w=a.stairHalf*2+.19*(a.steps-i-1);
      boxAt(redStone,0,h/2,z+run/2,w,h,run+.003);
      boxAt(nosing,0,h-.016,z-.009,w+.035,.033,.043);
      boxAt(stepGroove,0,h-.046,z-.003,w,.022,.008);
    }
    boxAt(granite,0,y0/2,a.stairTop/2,a.stairHalf*2,y0,-a.stairTop);
    // Cast shadows and the gallery lights modulate the stone along the full bay.
    const floor=new THREE.PlaneGeometry(2*halfWidth,adminRearStair,16,16);
    const fp=floor.attributes.position,ft=floor.attributes.uv;
    for(let i=0;i<fp.count;i++){
      const x=fp.getX(i),z=(1-ft.getY(i))*adminRearStair;
      fp.setXYZ(i,x,-z,adminSurface(x,z));
      ft.setXY(i,x/2.05,z/2.05);
    }
    floor.computeVertexNormals();
    const paving=new THREE.Mesh(floor,granite);
    paving.rotation.x=-Math.PI/2;paving.receiveShadow=true;g.add(paving);
    // The rear flight descends from the covered floor to the promenade.
    const tread=a.rearFlight/a.rearSteps;
    for(let i=0;i<a.rearSteps;i++){
      const height=y0*(a.rearSteps-i)/a.rearSteps;
      const z=adminRearStair+(i+.5)*tread;
      boxAt(granite,0,height/2,z,2*halfWidth,height,tread+.002);
      boxAt(nosing,0,height-.016,z+tread/2-.018,2*halfWidth,.029,.042);
    }
    // Broad reddish inlays alternate with pale stone in the filmed portico.
    const inlay=redStone.clone();
    inlay.color.setRGB(.65,.265,.17);inlay.roughness=.44;
    const borderStart=a.stairTop+.12,borderEnd=a.porticoDepth+.34;
    for(const side of [-1,1]){
      boxAt(inlay,side*3.27,y0+.004,(borderStart+borderEnd)/2,.82,.008,borderEnd-borderStart);
      boxAt(inlay,side*2.68,y0+.005,(borderStart+borderEnd)/2,.087,.008,borderEnd-borderStart);
      for(const z of [-4.8,-.45,4.62,8.24]){
        boxAt(inlay,side*1.94,y0+.011,z,2.53,.006,.67);
        boxAt(inlay,side*.65,y0+.012,z-.34,.125,.006,1.35);
      }
    }
    // Proportions from the entrance elevation. The central relief spans
    // roughly half of the outer lintel. Keep its edges inside the returns.
    const panelWidth=9.79,gap=span-panelWidth/2;
    // Broad, recessed openings beside the relief. The back returns are solid
    // brick, so the repeated wing texture cannot appear inside either opening.
    const lining=material(0xcfbea0),outerSoffit=material(0xdac9a7);
    boxAt(lining,0,soffit+.115,-reach/2,span*2,.23,reach+.11);
    // The projecting lintel meets the brick. Only its underside is visible.
    boxAt(outerSoffit,0,soffit-.20,-reach+.59,span*2-.30,.405,1.17);
    boxAt(lining,0,soffit-.375,-reach+.31,span*2-.28,.071,.61);
    boxAt(brickFace,0,(soffit+top)/2,faceZ,panelWidth,top-soffit,.55);
    boxAt(brickFace,0,10.57,-.18,span*2+.8,5.86,.36);
    boxAt(belt,0,11.15,-.385,span*2+.7,.156,.064);
    // The flanking bays are open to the sky behind the lintel.
    boxAt(brickFace,0,top-.17,-reach/2,panelWidth,.32,reach);
    boxAt(brickFace,0,10.8,-.68,span*2,3.19,.29);
    boxAt(belt,0,10.74,-.852,span*2,.142,.061);
    boxAt(nosing,0,top+.008,faceZ+.033,span*2+.075,.029,.574);
    for(const side of [-1,1]){
      const x=side*(span-gap/2);
      boxAt(brickFace,x,soffit+.57,faceZ,gap,1.15,.55);
      boxAt(brickFace,x,top-.48,faceZ,gap,.96,.55);
      boxAt(cream,x,soffit+1.17,faceZ-.034,gap+.015,.07,.61);
      boxAt(belt,side*(span-.67),top-.74,faceZ-.302,1.34,.115,.057);
      boxAt(brickFace,side*(span-.26),10.10,-2.635,.52,4.46,5.74);
      boxAt(brickFace,side*(span-1.18),10.02,-1.14,.4,4.13,2.2);
      boxAt(brickFace,side*6.36,10.45,-.64,.45,3.28,.78);
      // Set the two flanks forward of the curved footprint. The opening
      // stays wide along the sightline from the circular drive.
      const sideX=side*10.72;
      boxAt(brickFace,sideX,6.23,-2.30,3.15,12.26,6.904);
      // The return follows the bowed front toward the outer wing.
      for(const [mat,y,h] of [[brickFace,6.22,12.22],[belt,3.08,.16],[belt,6.54,.16],[belt,11.62,.16]]){
        const section=boxAt(mat,side*13.76,y,-1.70,3.82,h,mat===belt?7.92:7.85);
        section.rotation.y=-side*.215;
      }
      solid(side*13.63,-1.57,1.88,.39,2.1);
      boxAt(brickFace,side*7.20,4.06,-1.17,4.23,8.03,3.76);
      boxAt(brickFace,side*4.89,4.04,-.07,.42,7.98,.82);
      boxAt(cream,sideX,.65,-5.79,3.17,1.23,.127);
      boxAt(cream,side*7.23,.70,-3.10,4.37,1.28,.16);
      boxAt(cream,side*9.10,.65,-4.40,.14,1.23,2.64);
      solid(side*10.70,-2.43,1.59,0,1.87);
      solid(side*7.30,-1.37,1.73,.59,0);
      solid(side*4.91,-.32,.29);
      for(const y of [3.08,6.54,11.62]){
        boxAt(belt,sideX,y,-5.772,3.17,.162,.045);
        if(y>8)continue;
        boxAt(belt,side*9.127,y,-4.39,.055,.162,2.74);
        boxAt(belt,side*7.14,y,-3.08,4.13,.162,.061);
        boxAt(belt,side*5.062,y,-1.63,.057,.162,2.89);
      }
      // Pale drums, bases, cap blocks and longitudinal beams.
      for(const z of [-5.12,-2.30,1.18,5.06]){
        const x=side*(z>0?4.565:5.09),h=(z>0?porticoClearance:soffit)-y0-.41;
        pier(frame,x,y0+h/2,z,.243,.297,h);
        pier(cream,x,y0+.20,z,.331,.338,.40);
        pier(frame,x,y0+.435,z,.353,.353,.08);
        boxAt(lining,x,y0+h-.11,z,.79,.27,.80);
        boxAt(outerSoffit,x,y0+h+.073,z,1.02,.13,.80);
        solid(x,z,z>0?.297:.354);
      }
      boxAt(lining,side*5.09,soffit-.232,-2.77,.65,.536,5.19);
      boxAt(cream,side*4.39,porticoClearance-.28,4.25,.56,.62,8.6);
      boxAt(stepGroove,side*4.00,y0+.004,(a.stairTop+adminRearStair)/2,.084,.009,adminRearStair-a.stairTop);
    }
    for(const z of [-4.74,-2.83,-.84,1.18,3.12,5.06,7.04]){
      const outside=z<0,roof=outside?soffit:porticoClearance;
      const w=outside?(z<-3.2?18.32:10.16):halfWidth*2;
      boxAt(outerSoffit,0,roof-.254,z,w,.527,.481);
      boxAt(lining,0,roof-.498,z,w,.052,.489);
      for(const side of [-1,1])boxAt(lining,side*(outside?5.10:4.36),roof-.474,z,1.12,.15,.565);
      // Continue the passage lighting out to the steps. Exact fittings
      // under the front overhang are an estimate.
      if(z===-4.74||z===-.84||z===3.12||z===7.04)for(const side of [-1,1]){
        boxAt(metal,side*2.1,roof-.55,z,.84,.058,.21);
        boxAt(headM,side*2.1,roof-.59,z,.762,.024,.143);
      }
    }
    // The bridge joins the two wings above the passage. Model its deck,
    // underside beams and both parapet faces within the existing gallery.
    const bridgeZ=porticoDepth-.25,bridgeDepth=a.bridgeDepth;
    boxAt(outerSoffit,0,clearance+.125,bridgeZ,halfWidth*2,.25,bridgeDepth);
    for(const side of [-1,1]){
      const edge=bridgeZ+side*(bridgeDepth/2-.14);
      boxAt(cream,0,clearance+.48,edge,halfWidth*2,.46,.25);
      boxAt(lining,0,clearance+.106,edge,halfWidth*2,.21,.20);
    }
    boxAt(cream,0,clearance+.47,bridgeZ,halfWidth*2,.94,.72);
    boxAt(frame,0,clearance+.95,porticoDepth-.27,halfWidth*2,.075,.81);
    const alcove=material(0x867765),rail=material(0x69685d,.55);
    boxAt(alcove,0,clearance+1.98,porticoDepth-.062,halfWidth*2-.2,2.02,.08);
    for(let j=-4;j<=4;j++){
      boxAt(rail,1.01*j,6.16,porticoDepth-.139,.061,1.91,.084);
      boxAt(shadow,1.01*j,5.91,porticoDepth-.172,.918,1.17,.044);
    }
    boxAt(lining,0,6.996,porticoDepth-.39,halfWidth*2,.156,.78);
    boxAt(rail,0,6.57,porticoDepth-.228,halfWidth*2,.047,.16);
    // Fine, recessed joints and weathered end caps on the gallery parapet.
    for(let i=-4;i<=4;i++)boxAt(frame,i*1.03,clearance+.46,porticoDepth-.617,.013,.85,.019);
    boxAt(reveal,0,6.75,porticoDepth-.32,halfWidth*2,.43,.54);
    boxAt(belt,0,5.56,porticoDepth-.65,halfWidth*2-.15,.063,.078);
    for(let i=-6;i<=6;i++)boxAt(metal,i*.717,5.31,porticoDepth-.65,.039,.47,.039);
    const planter=material(0x95553a),leaf=material(0x5b7339);
    for(let i=-7;i<=7;i++){
      const x=i*.536;
      pier(planter,x,5.258,porticoDepth-.446,.137,.093,.24,10);
      pier(planter,x,5.361,porticoDepth-.446,.15,.146,.048,12);
      for(let k=0;k<3;k++){
        const plant=new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),leaf);
        const ang=i*1.48+k*2.09;
        plant.position.set(x+Math.cos(ang)*.082,5.433,porticoDepth-.44+Math.sin(ang)*.075);
        plant.scale.set(.132,.112+.042*Math.sin(i*27+k),.105);
        plant.rotation.set(.18,ang,.39);g.add(plant);
      }
    }
    for(const side of [-1,1]){
      boxAt(frame,side*(halfWidth-.175),4.11,porticoDepth-.26,.344,6.42,.748);
      boxAt(cream,side*(halfWidth-.086),1.05,5.14,.17,.56,10.57);
      boxAt(belt,side*(halfWidth-.029),3.08,adminLength/2,.05,.145,adminLength-.38);
      boxAt(belt,side*(halfWidth-.029),6.54,4.15,.05,.145,8.35);
      // Narrow punched windows, deep sills and grilles on the side returns.
      // Their positions beyond the visible entrance are representative.
      function windowBay(z,y,w,h){
        const x=side*halfWidth;
        boxAt(reveal,x-side*.033,y,z,.065,h+.17,w+.17);
        boxAt(glass,x-side*.083,y,z,.043,h,w);
        for(const e of [-1,1])boxAt(frame,x-side*.11,y+e*h/2,z,.065,.051,w+.06);
        for(let i=0;i<5;i++)boxAt(metal,x-side*.117,y,z+w*(i/4-.5),.063,h,i===0||i===4?.05:.026);
        boxAt(metal,x-side*.124,y+.244*h,z,.054,.037,w);
        boxAt(cream,x-side*.146,y-h/2-.083,z,.27,.092,w+.28);
        boxAt(reveal,x-side*.108,y+h/2+.088,z,.212,.10,w+.22);
      }
      for(const z of [2.95,6.70]){
        windowBay(z,2.25,1.88,1.31);windowBay(z,5.16,1.90,1.22);
      }
      for(let i=0;i<5;++i){
        const z=10.6+i*4.78;
        windowBay(z,adminSurface(0,z)+1.44,2.18,1.54);
        const end=Math.min(z+2.405,adminRearStair);
        if(end>z-2.405)boxAt(cream,side*(halfWidth-.04),y0+.14,(end+z-2.405)/2,
          .083,.43,end-z+2.405);
      }
    }
    for(let i=0;i<6;i++){
      const z=9.16+i*4.72;
      boxAt(frame,0,clearance-.11,z,halfWidth*2,.23,.29);
      for(const side of [-1,1]){
        boxAt(cream,side*4.525,(clearance+.09)/2,z,.315,clearance-.09,.55);
        boxAt(cream,side*4.444,clearance-.29,z,.50,.18,.65);
        solid(side*4.563,z,.19);
        boxAt(metal,side*2.1,clearance-.032,z+1.31,1.01,.084,.28);
        boxAt(headM,side*2.1,clearance-.083,z+1.31,.92,.021,.21);
      }
    }
    // UV corners measured on the existing CC-licensed Commons photograph by
    // Prateek Karandikar. See data/sources.csv for the original and licence.
    const photo=surface('admin-portico-photo');
    const relief=new THREE.PlaneGeometry(panelWidth+.02,top-soffit+.02,96,44);
    const uv=relief.attributes.uv;
    for(let i=0;i<uv.count;i++){
      const u=uv.getX(i),v=uv.getY(i);
      const left=.294*(1-v)+.310*v,right=.766*(1-v)+.744*v;
      uv.setXY(i,left+(right-left)*u,.506*(1-v)+.762*v);
      // Shallow, continuous backing for the existing mural. The wheel,
      // dishes and spindle protrude in profile when seen from the steps.
      const bump=(x,y,w,h,tilt=0)=>{
        const a=(u-x),b=(v-y),q=((a+b*tilt)/w)**2+((b-a*tilt)/h)**2;
        return Math.max(0,1-q)**1.5;
      };
      const d=Math.hypot(u-.507,(v-.543)*.416);
      const wheel=.089*Math.exp(-((d-.140)**2)/.00028)+.118*bump(.505,.54,.088,.194);
      const ridge=.12*bump(.685,.692,.22,.13,1.07)+.085*bump(.265,.311,.102,.21);
      const form=.085*bump(.61,.295,.137,.207)+.07*bump(.789,.31,.139,.201);
      const edging=THREE.MathUtils.smoothstep(Math.min(u,1-u,v/2,(1-v)/2),0,.05);
      relief.attributes.position.setZ(i,edging*(.026+wheel+ridge+form));
    }
    relief.computeVertexNormals();
    const reliefMaterial=new THREE.MeshStandardMaterial({map:photo,roughness:.89});
    // This photograph already contains daylight. Compress direct highlights
    // on its pale background without washing out the sculpted relief.
    reliefMaterial.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <output_fragment>',
        'outgoingLight *= 1.04/(1.0+.32*max(0.0,max(outgoingLight.r,outgoingLight.g)-.39));\n#include <output_fragment>');
    };
    const art=new THREE.Mesh(relief,reliefMaterial);
    art.receiveShadow=true;art.rotation.y=Math.PI;art.position.set(0,(soffit+top)/2,faceZ-.307);
    g.add(art);
    const garden=campusGarden(g,352511730,mobile);
    const adminBlooms=[0xd94570,0xf0be35,0xcb3a46,0xf2e9dc,0xab499b];
    const soil=material(0x5c4934),edge=material(0x98634a);
    for(const side of [-1,1]){
      const bedX=8.4*side;
      // Low rail and close-set flower pots along the Admin forecourt beds.
      for(const h of [.35,.79])boxAt(rail,bedX,h,-13.64,4.04,.046,.042);
      for(let i=-11;i<=11;i++){
        const x=bedX+i*.18;
        boxAt(rail,x,.536,-13.64,.026,.572,.026);
        if(i%6===0)garden.pot(x,.25,-13.23,.235,false,0x9c4d32,adminBlooms[(i+12)%5]);
      }
      solid(bedX,-13.64,.06,2.02);

      boxAt(soil,bedX,.171,-9.70,3.9,.19,7.75);
      solid(bedX,-9.67,1.88,0,2.11);
      for(const [x,z,w,d] of [[6.44,-9.72,.112,7.85],[10.36,-9.72,.112,7.85],[8.4,-13.6,4.04,.12]])
        boxAt(edge,x*side,.194,z,w,.263,d);
      for(let i=0;i<15;i++){
        const z=-6.1-i*.51;
        garden.bush(side*(6.61+garden.random()*.16),.398,z,.361,.222+garden.random()*.12,.375, i%2?0xa2b34e:0x95b53b);
        garden.bush(side*(7.66+garden.random()*.27),.597,z,.8,.48+garden.random()*.24,.65, i%3?0x587633:0x48642c);
        garden.bush(side*(9.22+garden.random()*.3),.51,z,1.04,.47+garden.random()*.20,.82, i%2?0x80943d:0x45683d);
        if(i%2)garden.bush(side*6.44,.50,z+.12,.15,.10,.16,adminBlooms[(i+2)%adminBlooms.length]);
      }
      garden.tree(side*8.12,.24,-7.46,4.18,1.45);
      garden.tree(side*10.08,.24,-10.64,3.49,1.42);
      for(const [idx,[x,z,size]] of [[5.68,-5.42,.49],[5.4,-4.24,.32],[5.3,-3.60,.36],[5.35,-2.89,.33]].entries()){
        const pc=idx%2?0x264c34:0xae5638;
        garden.pot(side*x,y0,z,size,idx===0,pc,idx===0?null:adminBlooms[(idx+(side>0?1:0))%adminBlooms.length]);
        solid(side*x,z,size*.63);
      }
      for(let i=0;i<4;i++){
        const z=2.05+1.9*i;
        garden.pot(side*4.26,y0,z,.316,i===2,i%2?0x264c34:0xae5638,i===2?null:adminBlooms[i%adminBlooms.length]);
        solid(side*4.26,z,.193);
      }
      for(let i=0;i<5;i++){
        const px=side*5.94,pz=-9.15-i*.92;
        garden.pot(px,a.floor,pz,.34,false,i%2?0xae5638:0x264c34,adminBlooms[(i+(side>0?2:0))%adminBlooms.length]);
        solid(px,pz,.22);
      }
    }
    garden.finish();
    bakeDetails(g,(p,n,m)=>{
      if(m===art)return 1.01;
      const d=Math.min(p.z+reach,adminLength-p.z);
      const depth=THREE.MathUtils.smoothstep(d,-1,11);
      const wall=THREE.MathUtils.smoothstep(Math.abs(p.x),3,4.73);
      const base=1-.16*Math.exp(-Math.max(0,p.y-adminSurface(0,p.z))*2.2);
      const behind=Math.abs(p.x)>5.7&&Math.abs(p.x)<9.5&&p.z>-5.4;
      const returnShade=behind?.76:1;
      const column=m.geometry.type==='CylinderGeometry'&&(m.material===frame||m.material===cream)&&Math.abs(n.y)<.5;
      const bounce=column?1.06-.25*n.z-.12*n.x:1;
      const ceiling=p.y>3.62&&Math.abs(p.x)<5.5&&p.z<porticoDepth&&p.z>-reach;
      const dim=ceiling?1-.22*THREE.MathUtils.smoothstep(p.z,-4,7):1;
      const grazing=n.y<-.8?.84:1;
      const shelf=m.material===alcove||m.material===planter||m.material===leaf;
      return base*(1-(shelf?.06:.53)*depth)*(1-.21*wall*depth)*returnShade*bounce*dim*grazing;
    },false,new THREE.Vector4(2.1,3.64,a.stairTop,adminRearStair));
  }
  // Locate the freestanding kiosk relative to the mapped building across
  // the side drive. The reference photos do not establish its exact setback.
  const cafe=placeData.cafe;
  if(D.features.some(f=>f.id===cafe.host)){
    const front=P(cafe.origin),[tx,ty]=cafe.tangent,nx=ty,ny=-tx;
    const cafeWorld=(x,z)=>[front[0]+tx*x+nx*z,front[1]+ty*x+ny*z];
    const g=groupAt({world:()=>front,angle:Math.atan2(nx,-ny)});
    g.name='Nescafé at the building beside Admin';
    g.userData.featureId=cafe.host;
    const material=(color,roughness=.9)=>new THREE.MeshStandardMaterial({color,roughness});
    const boxAt=(m,x,y,z,w,h,d)=>block(g,m,x,y,z,w,h,d);
    function solid(x,z,r,dx=0,dz=0){
      obstacles.push([...cafeWorld(x,z),r,tx*dx+nx*dz,ty*dx+ny*dz]);
    }
    // The photographed kiosk stands on its own slab near this mapped building.
    // The photos establish the proportions. These dimensions are approximate.
    const {width,depth,front:frontZ,eave}=cafe,backZ=frontZ+depth;
    const centerZ=(frontZ+backZ)/2,sideX=-width/2,base=.18;
    const woodMap=tex(256,128,(ctx,w,h)=>{
      ctx.fillStyle='#8d6045';ctx.fillRect(0,0,w,h);
      for(let x=0;x<w;x+=16){
        const light=42+Math.round(5*Math.sin(x*.8));
        const gradient=ctx.createLinearGradient(x,0,x+16,0);
        gradient.addColorStop(0,'#483022');
        gradient.addColorStop(.15,'#71462e');
        gradient.addColorStop(.41,'hsl(24 37% '+light+'%)');
        gradient.addColorStop(1,'#8b5a3b');
        ctx.fillStyle=gradient;ctx.fillRect(x,0,16,h);
      }
    });
    const wood=(repeat)=>{
      const map=woodMap.clone();map.wrapS=THREE.RepeatWrapping;map.repeat.x=repeat;map.needsUpdate=true;
      return new THREE.MeshStandardMaterial({map,roughness:.8});
    };
    const facade=wood(2),sidewood=wood(1),frame=material(0x241d1a,.54);
    const roofFinish=tex(128,128,(ctx,w,h)=>{
      ctx.fillStyle='#56616a';ctx.fillRect(0,0,w,h);
      for(let x=0;x<w;x++){
        const wave=Math.sin(x*.27)+.65*Math.sin(x*.079)+.31*Math.sin(x*1.41);
        ctx.fillStyle=wave<0?'rgba(37,46,52,.19)':'rgba(156,162,164,.17)';
        ctx.fillRect(x,0,1,h);
      }
    });
    const roof=new THREE.MeshStandardMaterial({map:roofFinish,color:0x6a7786,roughness:.62,metalness:.21,side:THREE.DoubleSide});
    const seams=material(0x374552,.54),soffit=material(0xdfddd0,.9),slab=material(0x929999,.96);
    const light=new THREE.MeshStandardMaterial({color:0xffedc2,emissive:0xffcf82,emissiveIntensity:1.25});
    const apron={x:.08,z:centerZ-.47,width:width+1.94,depth:depth+2.06};
    boxAt(slab,apron.x,.10,apron.z,apron.width,.16,apron.depth);
    boxAt(slab,0,.064,frontZ-1.67,width+1.25,.09,.39);
    cafeApronHeight=(x,y)=>{
      const dx=x-front[0],dy=y-front[1],u=tx*dx+ty*dy,v=nx*dx+ny*dy;
      if(Math.abs(u-apron.x)<apron.width/2&&Math.abs(v-apron.z)<apron.depth/2)return base;
      return Math.abs(u)<(width+1.25)/2&&Math.abs(v-(frontZ-1.67))<.195?.109:0;
    };
    boxAt(facade,1.29,(eave+base)/2,frontZ,2.21,eave-base,.17);
    boxAt(facade,-1.103,.55,frontZ,2.57,.74,.17);
    boxAt(facade,-1.103,2.745,frontZ,2.57,.23,.17);
    boxAt(sidewood,0,(eave+base)/2,backZ,width,eave-base,.18);
    boxAt(sidewood,width/2,(eave+base)/2,centerZ,.17,eave-base,depth);
    boxAt(sidewood,sideX,.70,centerZ,.17,1.04,depth);
    boxAt(sidewood,sideX,2.70,centerZ,.17,.34,depth);
    for(const [z,d] of [[frontZ+.32,.64],[backZ-.44,.88]])
      boxAt(sidewood,sideX,1.94,z,.17,1.44,d);
    for(const x of [sideX,width/2]){
      boxAt(frame,x,1.52,frontZ-.072,.07,eave-base,.082);
      boxAt(frame,x,1.52,backZ,.07,eave-base,.082);
    }
    const sign=(name,w,h,x,y,z,angle,paint)=>{
      const map=tex(384,384,paint);
      const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({
        map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.25,transparent:true,alphaTest:.45,roughness:.84
      }));
      mesh.name=name;mesh.position.set(x,y,z);mesh.rotation.y=angle;g.add(mesh);
    };
    sign('Nescafé · neighboring building',1.52,1.41,1.40,1.79,frontZ-.091,Math.PI,(ctx,w,h)=>{
      ctx.fillStyle='#df1524';ctx.beginPath();ctx.moveTo(179,35);
      ctx.quadraticCurveTo(190,11,243,11);ctx.lineTo(297,11);
      ctx.bezierCurveTo(286,125,242,212,98,221);
      ctx.quadraticCurveTo(150,182,179,35);ctx.fill();
      ctx.fillStyle='#19191d';ctx.fillRect(8,255,w-16,89);
      ctx.fillStyle='#fff7eb';ctx.font='900 72px system-ui';ctx.textAlign='center';
      ctx.fillText('NESCAFÉ',w/2,327,w-35);
    });
    const menu=(ctx,w,h)=>{
      ctx.fillStyle='#221a17';ctx.fillRect(0,0,w,h);
      const items=[['#c4ab78','COFFEE'],['#a74537','MAGGI'],['#5c9da6','BROWNIES']];
      for(const [i,[color,name]] of items.entries()){
        const top=12+i*121;
        ctx.fillStyle=color;ctx.fillRect(12,top,w-24,113);
        ctx.fillStyle='#fff2d0';ctx.font='bold 44px system-ui';
        ctx.fillText(name,28,top+44,w-56);
        for(let line=0;line<3;line++)ctx.fillRect(28,top+61+line*13,w-56-line*22,2);
      }
    };
    sign('Nescafé menu',.39,1.39,.42,1.93,frontZ-.096,Math.PI,menu);
    sign('Nescafé side menu',.39,1.39,sideX-.096,1.93,frontZ+.30,-Math.PI/2,menu);
    const glass=material(0x42555d,.24),interior=material(0x292625,.91);
    boxAt(interior,-1.12,1.73,frontZ+.52,2.42,1.80,.06);
    boxAt(frame,-1.14,2.69,frontZ,2.44,.15,.23);
    boxAt(frame,-1.14,2.09,frontZ,2.44,.10,.23);
    boxAt(frame,-1.14,1.16,frontZ,2.57,.14,.36);
    for(const x of [-2.29,.024])boxAt(frame,x,1.94,frontZ,.115,1.56,.23);
    boxAt(glass,-.54,1.62,frontZ+.29,1.00,.81,.033);
    boxAt(glass,sideX+.12,1.89,centerZ, .04,1.32,1.70);
    boxAt(frame,sideX-.025,1.17,centerZ,.30,.13,1.85);
    boxAt(frame,sideX,2.59,centerZ,.22,.12,1.84);
    for(const z of [centerZ-.86,centerZ+.86])boxAt(frame,sideX,1.88,z,.23,1.42,.11);
    const display=material(0x455254,.32),tray=material(0xafad98,.56);
    boxAt(frame,-1.65,.66,frontZ-.11,1.18,.92,.22);
    boxAt(display,-1.65,.70,frontZ-.239,1.038,.65,.027);
    boxAt(tray,-1.65,.303,frontZ-.226,1.008,.139,.037);
    for(const y of [.48,.69,.91]){
      boxAt(tray,-1.65,y,frontZ-.263,.98,.025,.024);
      for(let i=0;i<7;i++)
        boxAt(i%3?soffit:tray,-2.08+i*.145,y+.064,frontZ-.265,.095,.10,.025);
    }
    const packs=[material(0xb54729),material(0xd9ac37),material(0xaa2932),material(0x6d7750)];
    for(let i=0;i<12;i++){
      const x=-2.19+i*.191;
      boxAt(packs[i%packs.length],x,2.28+(i%2)*.022,frontZ+.169,.14,.21,.12);
      boxAt(soffit,x,2.29,frontZ+.106,.082,.024,.007);
    }
    for(let i=0;i<8;i++)boxAt(tray,-1.65,.25+i*.015,frontZ-.25,.947,.006,.016);
    for(const y of [1.47,2.19]){
      boxAt(frame,sideX-.034,y,centerZ,.105,.031,1.64);
      for(let i=0;i<7;i++)boxAt(packs[i%4],sideX-.02,y+.115,centerZ-.65+.21*i,.092,.195,.132);
    }
    for(const x of [-1.92,-.43,.91,1.97])
      boxAt(light,x,eave-.021,frontZ-.43,.113,.016,.082);

    const [sideOverhang,endOverhang]=cafe.roofOverhang;
    const roofHalfX=width/2+sideOverhang,roofHalfZ=depth/2+endOverhang,ridgeHalf=1.48,crest=eave+.68;
    boxAt(soffit,0,eave,centerZ,roofHalfX*2,.09,roofHalfZ*2);
    const corners=[[-roofHalfX,eave+.055,centerZ-roofHalfZ],
      [roofHalfX,eave+.055,centerZ-roofHalfZ],[roofHalfX,eave+.055,centerZ+roofHalfZ],
      [-roofHalfX,eave+.055,centerZ+roofHalfZ]];
    const west=[-ridgeHalf,crest,centerZ],east=[ridgeHalf,crest,centerZ];
    const slopes=[[corners[0],corners[1],east,west],[corners[1],corners[2],east,east],
      [corners[2],corners[3],west,east],[corners[3],corners[0],west,west]];
    const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
    for(const [a,b,c,d] of slopes){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c,...d],3));
      geo.setIndex(d===c?[0,2,1]:[0,2,1,0,3,2]);geo.computeVertexNormals();
      const panel=new THREE.Mesh(geo,roof);panel.castShadow=panel.receiveShadow=true;g.add(panel);
      const count=Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/.20);
      for(let i=1;i<count;i++){
        const t=i/count,r=lerp(a,b,t),q=lerp(d,c,t);
        const delta=new THREE.Vector3(q[0]-r[0],q[1]-r[1],q[2]-r[2]);
        const center=lerp(r,q,.5),rib=boxAt(seams,center[0],center[1]+.025,center[2],.026,delta.length(),.035);
        rib.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
      }
    }
    boxAt(seams,0,crest,centerZ,ridgeHalf*2,.055,.12);
    // Fill the kiosk's closed footprint from front to back without blocking the apron.
    for(let z=frontZ+.31;z<backZ;z+=.56)solid(0,z,.32,width/2-.25,0);

    bakeDetails(g);
    flyOccluders.push(g);
  }

  // IMG 133402 is the north counter face. The 13:31:38 walk and 13:32:03
  // corner pan also show the long glazed return facing the other path.
  {
    const g=new THREE.Group(),side=new THREE.Group();
    const angle=.277,c=Math.cos(angle),s=Math.sin(angle);
    const world=(u,v)=>[-153.75-c*u-s*v,128-s*u+c*v];
    const front=2.8,half=3.15;
    g.name='Mother Dairy and Safal';g.position.set(-153.75,0,-128);
    g.rotation.y=Math.PI+angle;S.add(g);
    side.position.x=-half;side.rotation.y=-Math.PI/2;g.add(side);
    const surface=(color,roughness=.81)=>new THREE.MeshStandardMaterial({color,roughness});
    const wall=surface(0xd4d0c2),cream=surface(0xe4dbc6),dark=surface(0x252224);
    const glass=surface(0x405555,.28),steel=surface(0x868579,.43),tile=surface(0x636860);
    const red=surface(0x992130),green=surface(0x086c57),wood=surface(0x785545);
    const apron=new THREE.MeshStandardMaterial(mapped('stone',3.4,3,.19));
    apron.color.setRGB(.75,.78,.73);
    function barrier(x,z,r,u=0,v=0){
      const [a,b]=world(x,z),[h,k]=world(x+u,z+v);
      obstacles.push([a,b,r,h-a,k-b]);
    }
    // A single sign sheet for the printed panels, without photographing people or payment codes.
    const sheet=tex(1024,1024,(ctx)=>{
      function text(t,x,y,size,color,max,font='Arial'){
        ctx.fillStyle=color;ctx.textAlign='center';ctx.font='bold '+size+'px '+font;
        ctx.fillText(t,x,y,max);
      }
      const paper='#eee6cd',gold='#ffd65b',wine='#a41e2e';
      function logo(x,y){
        ctx.fillStyle=paper;ctx.beginPath();ctx.ellipse(x,y,70,26,-.04,0,7);ctx.fill();
        text('Safal',x,y+12,38,wine,124,'Georgia');
      }
      ctx.fillStyle=wine;ctx.fillRect(0,0,1024,1024);
      logo(201,38);
      const menu=[['JUICE','Mausambi','Orange','Pineapple','Mix Fruit','Water Melon','Anar','Apple','Vegetable'],
        ['SHAKES','Mango','Banana','Strawberry','Butter Scotch','Vanilla','Pineapple','Cold Coffee','Chocolate','Chikoo','Kesar Pista']];
      let y=72;
      for(const [heading,...list] of menu){
        ctx.fillStyle=gold;ctx.fillRect(12,y,154,33);
        text(heading,89,y+26,27,wine,145);
        y+=62;
        for(const item of list){
          text(item.toUpperCase(),106,y,20,paper,183);
          ctx.fillStyle='#deb896';
          for(let j=0;j<3;j++)ctx.fillRect(210+j*25,y-8,16,2);
          y+=31;
        }
      }
      text('FRESH FRUIT',149,812,24,gold,260);
      for(let j=0;j<4;j++){
        ctx.fillStyle=['#8ba843','#dd963c','#f5ce55','#c7423f'][j];
        ctx.beginPath();ctx.arc(43+j*56,875,36,0,7);ctx.fill();
      }
      ctx.fillStyle='#8a1829';ctx.fillRect(300,0,724,324);
      logo(385,45);
      for(const [word,x,h,sz] of [['Safal',665,117,135],['Fresh Juice',659,245,121]]){
        text(word,x+4,h+6,sz,'#321518',675,'Georgia');
        text(word,x,h,sz,gold,675,'Georgia');
      }
      text('No Added Colour  •  No Preservative',662,302,29,paper,648);
      ctx.fillStyle='#2b2329';ctx.fillRect(300,328,724,107);
      text('Fresh Juice',662,395,68,gold,640,'Georgia');
      ctx.fillStyle='#22593d';ctx.fillRect(300,440,724,146);
      text('Mother Dairy',662,531,81,paper,642);
      ctx.fillStyle='#eee8d8';ctx.fillRect(300,591,724,246);
      for(let i=0;i<2;i++){
        const x=303+i*360;
        ctx.fillStyle=i?'#366141':'#385682';ctx.fillRect(x+15,607,332,29);
        for(let j=0;j<11;j++)ctx.fillRect(x+21,651+j*16,289-j*27%114,4);
      }
      ctx.fillStyle='#242327';ctx.fillRect(300,841,724,183);
      for(let i=0;i<6;i++){
        const x=363+i*118;
        ctx.fillStyle=['#fbcb5b','#cd7f53','#86aa65'][i%3];ctx.fillRect(x-25,876,50,76);
        ctx.fillStyle=paper;ctx.fillRect(x-28,871,56,9);ctx.fillRect(x-35,977,70,6);
      }
    });
    const ink=new THREE.MeshStandardMaterial({map:sheet,roughness:.67});
    function print(parent,x,y,z,w,h,u,v,sw,sh){
      const geo=new THREE.PlaneGeometry(w,h),uv=geo.attributes.uv;
      for(let i=0;i<4;i++)uv.setXY(i,(u+uv.getX(i)*sw)/1024,1-(v+(1-uv.getY(i))*sh)/1024);
      const m=new THREE.Mesh(geo,ink);m.position.set(x,y,z);parent.add(m);
    }
    // Rolled green and cream fabric with scalloped valances and closed end cheeks.
    const awningMap=tex(512,128,(ctx,w,h)=>{
      for(let i=0;i<28;i++){
        ctx.fillStyle=i%2?'#e7e3d1':'#14735e';ctx.fillRect(i*w/28,0,19,h);
      }
      for(let j=0;j<680;j++){
        ctx.fillStyle='rgba(73,55,26,.10)';ctx.fillRect((j*199)%512,(j*23)%128,1,5);
      }
    });
    const fabric=new THREE.MeshStandardMaterial({map:awningMap,roughness:.99,side:THREE.DoubleSide});
    function canopy(parent,x,z,width){
      const profile=[[0,3.04],[.45,2.94],[.83,2.67],[1.01,2.32],[1.01,2.18]];
      const pos=[],uv=[],idx=[];
      for(let i=0;i<=112;i++){
        const t=i/112;
        profile.forEach(([v,y],j)=>{
          pos.push(x+(t-.5)*width,y-(j===4?.035*Math.sin(Math.PI*14*t)**2:0),z+v);
          uv.push(t,1-j/4);
          const k=i*5+j;
          if(i&&j)idx.push(k-6,k-5,k,k-6,k,k-1);
        });
      }
      for(const f of [-1,1]){
        const u=x+f*width/2;
        for(let j=1;j<4;j++){
          const k=pos.length/3,[a,b]=profile[j-1],[p,q]=profile[j];
          pos.push(u,2.32,z,u,b,z+a,u,q,z+p);uv.push(.011,0,a*.34,1,p*.34,1);idx.push(k,k+1,k+2);
        }
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
      const cover=new THREE.Mesh(geo,fabric);cover.castShadow=cover.receiveShadow=true;parent.add(cover);
      for(const [v,y] of profile.slice(1,4))block(parent,steel,x,y,z+v,width+.018,.017,.024);
    }
    block(g,tile,0,.184,0,6.355,.20,5.669);
    block(g,dark,0,.139,0,6.41,.035,5.725);
    // The two serving hatches share a deep shadowed recess. The glazing sits at the sill.
    const lining=surface(0x5f5550),lintel=surface(0x9b9586),cool=surface(0x497174);
    block(g,wall,0,.681,0,6.3,.798,5.6);
    block(g,wall,0,2.69,0,6.3,1.14,5.6);
    block(g,wall,half-.064,1.6,0,.128,1.04,5.6);
    block(g,wall,-half+.064,1.6,-1.34,.128,1.04,2.92);
    block(g,wall,-half+.064,1.6,.265,.128,1.04,.29);
    block(g,wall,-half+.064,1.6,2.56,.128,1.04,.48);
    block(g,wall,0,1.6,-front+.064,6.3,1.04,.128);
    for(const [x,w] of [[-2.858,.584],[0,.663],[2.858,.584]])
      block(g,wall,x,1.6,front-.062,w,1.04,.124);
    block(g,lining,0,1.62,front-1.04,5.46,1.22,.06);
    block(g,lining,-half+1,1.62,1.15,.06,1.23,2.61);
    block(g,lintel,0,1.06,front-.45,5.55,.088,.922);
    block(g,lintel,-half+.5,1.06,1.23,1.02,.089,2.29);
    for(const x of [-1.45,1.45]){
      if(x>0){
        // Safal has a clear hatch with a steel worktop and cups inside it.
        block(g,steel,x,1.193,front-.664,1.95,.04,.62);
        block(g,steel,x+.308,1.386,front-.57,.305,.367,.26);
        block(g,dark,x+.308,1.593,front-.57,.332,.052,.28);
        continue;
      }
      block(g,steel,x,1.36,front-.767,1.74,.042,.4);
      block(g,steel,x,1.873,front-.8,1.74,.04,.34);
      for(let k=0;k<7;k++){
        const u=x-.61+.193*k;
        block(g,[green,cream,cool,wood,red][(k+2)%5],u,1.506,front-.756,.122,.252,.116);
        block(g,steel,u,1.645,front-.756,.089,.026,.077);
      }
      for(const y of [1.127,2.087])block(g,steel,x,y,front+.146,2.29,.019,.029);
    }
    for(const y of [1.22,1.53,1.84])block(side,steel,1.46,y,-.656,1.92,.032,.46);
    for(let i=0;i<6;i++)block(side,i%2?wood:green,1.04+i*.17,1.647,-.684,.11,.192,.12);
    const vent=new THREE.MeshStandardMaterial({map:tex(256,128,(ctx,w,h)=>{
      ctx.fillStyle='#363935';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#c4bba5';ctx.lineWidth=2;
      for(let x=-h;x<w+h;x+=15)for(const slope of [-1,1]){
        ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+slope*h,h);ctx.stroke();
      }
    })});
    block(g,cream,-2.13,1.64,-front-.053,1.46,1.06,.112);
    block(g,vent,-2.13,1.65,-front-.123,1.33,.915,.044);
    block(g,steel,-2.13,2.24,-front-.21,1.58,.062,.46);
    for(const x of [-2.82,-2.15,-1.49])block(g,cream,x,1.64,-front-.163,.036,.99,.056);
    block(g,steel,-3.01,1.74,-front-.094,.036,2.92,.04);
    block(g,cream,0,3.29,0,6.44,.088,5.73);
    block(g,steel,0,3.224,0,6.33,.021,5.63);
    // Thin stone platform and the two connected paths leading to the roadside.
    block(g,apron,-1.12,.065,1.10,9.34,.132,8.12);
    for(const u of [-5.04,-3.68,-2.32,-.96,.4,1.76,3.12])
      block(g,tile,u,.133,1.1,.009,.003,8.11);
    for(let i=0;i<7;i++)block(g,tile,-1.12,.133,-2.65+1.21*i,9.33,.003,.009);
    block(g,apron,-.11,.054,6.24,3.48,.107,2.22);
    block(g,apron,-6.51,.054,.26,1.48,.107,3.18);
    for(let j=0;j<8;j++)barrier(0,-2.45+.7*j,.36,2.79);
    for(const x of [-3.09,-2.47,-.42,.41,2.58,3.085])
      block(g,steel,x,1.725,front+.006,.009,2.91,.01);
    for(const sign of [-1,1]){
      const x=sign*1.45;
      canopy(g,sign*1.559,front+.045,2.98);
      block(g,steel,x,2.188,front+.074,2.46,.169,.125);
      block(g,cream,x,2.207,front+.087,2.43,.131,.147);

      for(const f of [-1,1]){
        block(g,cream,x+f*1.12,1.61,front+.08,.063,1.05,.135);
        block(g,cream,x,1.61+f*.487,front+.083,2.27,.076,.141);
        const dx=sign<0?.81:.78;
        block(g,glass,x+f*dx,1.61,front+.053,.64,.89,.029);
        block(g,cream,x+f*(dx-.32),1.61,front+.099,.04,.90,.063);
        if(sign>0||f>0)print(g,x+f*dx,1.63,front+.119,.34,.62,303,592,356,242);
        block(g,steel,x+f*.648,.988,front+.189,.033,.29,.045,.71);
      }
      block(g,steel,x,1.112,front+.244,1.64,.049,.45);
      block(g,cream,x,1.143,front+.24,1.63,.014,.44);
      barrier(x,front+.258,.172,.65);
    }
    print(g,.015,1.355,front+.163,.775,1.63,0,0,298,917);
    print(g,1.554,.678,front+.017,2.28,.827,301,0,722,321);
    print(g,1.451,2.18,front+.17,2.23,.255,300,330,723,103);
    for(let j=0;j<4;j++)print(g,2.86,1.241+j*.245,front+.026,.484,.248,302,843,718,180);
    for(let j=0;j<5;j++){
      const cup=new THREE.Mesh(new THREE.CylinderGeometry(.034,.025,.099,9),steel);
      cup.position.set(1.05+.075*j,1.203,front+.101);g.add(cup);
    }
    // Round standing table and rectangular brown cabinet at the Safal end.
    block(g,wood,2.91,.574,front+.352,.73,.823,.656);
    for(const h of [.203,.99])block(g,cream,2.91,h,front+.351,.754,.048,.68);
    barrier(2.91,front+.352,.347,.08);
    for(const x of [2.555,3.267])block(g,cream,x,.605,front+.69,.033,.862,.041);
    const top=new THREE.Mesh(new THREE.CylinderGeometry(.435,.435,.051,32),dark);
    top.position.set(2.249,1.07,front+.916);g.add(top);
    block(g,dark,2.249,.609,front+.916,.052,.917,.052);
    for(const rot of [0,Math.PI/3,-Math.PI/3])block(g,dark,2.249,.162,front+.916,.69,.034,.031).rotation.y=rot;
    barrier(2.249,front+.916,.43);
    // Long return with a full-height sliding door at the rear and cold case by the hatch.
    for(const x of [-1.32,1.32])canopy(side,x,.02,2.56);
    block(side,green,-1.24,3.50,.045,2.76,.55,.079);
    print(side,-1.24,3.51,.09,2.69,.507,300,442,722,141);
    for(const x of [-.548,.185])block(side,cream,x,.604,1.464,.036,.914,.039);
    for(const h of [.251,.936])block(side,cream,-.18,h,1.469,.77,.038,.046);
    block(side,wood,-.18,.578,1.121,.761,.732,.663);
    for(const y of [.224,.952])block(side,cream,-.18,y,1.121,.8,.041,.706);
    barrier(-half-1.121,-.18,.334,0,.078);
    block(side,glass,-1.262,1.207,.033,2.49,1.99,.057);
    for(const h of [.236,2.18])block(side,cream,-1.262,h,.105,2.52,.079,.132);
    for(const u of [-2.49,-1.47,-.824,-.043])block(side,cream,u,1.21,.099,.058,1.94,.107);
    for(const u of [-1.145,-.446]){
      block(side,cream,u,1.075,.079,.573,1.49,.025);
      print(side,u,1.434,.099,.54,.234,300,442,722,141);
      print(side,u,1.04,.099,.48,.418,300,592,357,244);
      block(side,green,u,.557,.101,.57,.436,.022);
    }
    block(side,green,-1.998,.54,.099,.771,.53,.042);
    print(side,-1.998,.54,.131,.76,.22,300,442,722,141);
    block(side,glass,.862,1.58,.019,.81,.99,.036);
    for(const h of [1.04,2.124])block(side,cream,1.395,h,.084,1.97,.074,.106);
    for(const u of [.44,1.29,2.35])block(side,cream,u,1.582,.08,.057,1.08,.082);
    block(side,steel,1.47,1.014,.248,1.57,.053,.461);
    const extinguisher=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.47,12),red);
    extinguisher.position.set(2.58,1.533,.137);side.add(extinguisher);
    block(side,cream,2.58,1.532,.228,.128,.145,.01);
    block(side,dark,2.58,1.796,.138,.056,.098,.059);
    block(side,dark,2.451,1.634,.145,.023,.405,.034);
    block(side,dark,2.58,1.842,.111,.118,.094,.109);
    block(side,steel,.348,1.998,.572,.852,.07,.846);
    block(side,steel,.347,1.055,.572,.765,1.812,.766);
    block(side,glass,.347,1.09,.965,.68,1.485,.034);
    for(let j=0;j<4;j++){
      block(side,cream,.347,.51+j*.312,.988,.673,.021,.06);
      for(let i=0;i<5;i++)block(side,[green,red,cream][(i+j)%3],.106+i*.12,.634+j*.31,.989,.083,.164,.029);
    }
    barrier(-half-.58,.347,.407,0,.076);
    barrier(-half-.244,1.49,.201,0,.614);
    for(const [x,z] of [[-1.45,front+.012],[1.45,front+.012]]){
      for(let i=0;i<5;i++)block(g,steel,x,2.253+i*.027,z+.08,2.268,.009,.065);
      for(const f of [-1,1])block(g,cream,x+f*1.173,1.715,z+.081,.051,1.243,.058);
    }
    const garden=campusGarden(g,133138,mobile);
    for(const [u,v,h,r] of [[4.95,-.61,9,3.26],[-4.95,-3.76,8.1,2.91],[4.55,5.37,8.6,2.5]]){
      garden.tree(u,0,v,h,r);barrier(u,v,.245);
    }
    for(let i=0;i<12;i++)if(i<4||i>9)garden.shrub(-5.82+.11*Math.sin(i),-2.89+i*.47,.483,.42+.073*Math.cos(i),0x62703c);
    garden.shade(0,.14,3.27,8.72,2.93);
    garden.shade(-1.5,.143,1.82,10.8,8.4);
    garden.shade(2.97,.143,3.2,1.92,1.89);
    garden.shade(-3.65,.14,0,3.23,7.05);
    garden.shade(2.26,.141,3.74,1.45,1.38);
    garden.finish();
    const shelter=(p,n,m)=>m.material===ink?1:.67+.33*Math.min(1,Math.abs(p.y-1.58)/1.31);
    bakeDetails(side,shelter);bakeDetails(g,shelter);flyOccluders.push(g);
  }

  // Match the visible materials and silhouettes at the existing entrances.
  // The reference videos are used for observation only.
  const enamel=new THREE.MeshStandardMaterial({color:0x155077,metalness:.24,roughness:.49});
  const limestone=new THREE.MeshStandardMaterial({color:0xb7b2a1,roughness:.89});
  const graphite=new THREE.MeshStandardMaterial({color:0x393c37,roughness:.9});
  const renderPaint=new THREE.MeshStandardMaterial({color:0xc7cbc1,roughness:.93});
  const russet=new THREE.MeshStandardMaterial({color:0x9a5744,roughness:.91});
  const sheet=new THREE.MeshStandardMaterial({color:0x5a6861,roughness:.68});
  const porchStone=stone.clone();
  porchStone.color.setRGB(1.38,1.32,1.21);
  function pavingAt(g,x,z,width,depth){
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,depth),porchStone);
    const uv=mesh.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*width/1.83,uv.getY(i)*depth/1.83);
    mesh.position.set(x,.087,z);mesh.rotation.x=-Math.PI/2;mesh.receiveShadow=true;g.add(mesh);
  }
  function portalPosts(layout,g,span,z,width,height,mat){
    for(const side of [-1,1]){
      const x=side*span;
      block(g,mat,x,height/2,z,width,height,width*.89);
      obstacles.push([...layout.world(x,z),width*.59]);
    }
  }
  function canopyBounds(layout,half,depth,height){
    canopies.push([...layout.world(0,0),-layout.ny,layout.nx,-layout.nx,-layout.ny,half,depth,height]);
  }
  // The plaques in the two December walks identify the two departmental
  // porches. Distances are fitted to the mapped door and inner ring.
  function academicEntrance(l,g){
    const four=l.id===12821731,c=l.court,six=c.link,porch=4.24;
    const b=(m,x,y,z,w,h,d)=>block(g,m,x,y,z,w,h,d);
    const plain=(color,r=.83)=>new THREE.MeshStandardMaterial({color,roughness:r});
    const granite=new THREE.MeshStandardMaterial(mapped('stone',1,1,.22));
    granite.color.setRGB(1.19,1.04,.94);
    const plinth=plain(four?0xb2a294:0xb9ad99),cap=plain(0x70503e,.46);
    const slate=plain(0x293333),sand=plain(four?0xc6b9a9:0xe1d6bf),sill=plain(0x986952,.47);
    const trim=plain(0x224f48),glass=plain(0x35474c,.27),aluminium=plain(0xbbbaa7,.41);
    const garden=campusGarden(g,l.id,mobile);
    function board(lines,x,y,z,w,h,bg='#007fbb',size=75,angle=Math.PI){
      const W=w>4?1536:512,H=Math.max(180,Math.round(W*h/w));
      const map=tex(W,H,(ctx,a,t)=>{
        ctx.fillStyle=bg;ctx.fillRect(0,0,a,t);
        ctx.strokeStyle='#e7f1ec';ctx.lineWidth=6;ctx.strokeRect(14,14,a-28,t-28);
        ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';
        lines.forEach((line,i)=>{
          ctx.font='bold '+(size*W/1536*(line.length===1?1.33:1))+'px Arial';
          ctx.fillText(line,a/2,t*(.16+.68*(i+.5)/lines.length),a*.91);
        });
      });
      const face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,toneMapped:false}));
      face.position.set(x,y,z);face.rotation.y=angle;g.add(face);
    }
    if(six){
      // Parking-side cream lattice with a fixed transom. The centre lane
      // follows the existing side-door collision and sloping threshold.
      const u=c.exitX;
      const cream=plain(0xf0e4c8);
      b(headM,u+.98,3.34,-.624,.18,.21,.09);
      for(let j=-11;j<=11;j++)b(slate,u+j*.242,3.51,-.597,.011,.19,.015);
      const ramp=b(granite,u,.084,-.88,1.63,.04,1.12);
      ramp.rotation.x=-.036;
      for(const sign of [-1,1]){
        b(cream,u+sign*.868,1.37,-.65,.055,2.54,.083);
        b(cream,u+sign*1.72,1.64,-.65,.061,3.09,.08);
      }
      b(brick,u,3.58,-.47,5.78,.8,.18);
      b(trim,u,3.51,-.57,5.8,.19,.045);
      for(const sign of [-1,1]){
        b(brick,u+sign*1.98,1.56,-.335,2.16,3.13,.28);
        b(sand,u+sign*2.0,.40,-.493,2.18,.8,.052);
        const x=u+sign*2.47;
        b(glass,x,1.80,-.55,.62,1.88,.078);
        for(let i=0;i<9;i++)b(aluminium,x,1.02+.19*i,-.601,.62,.025,.028);
      }
      board(['BLOCK','6'],u+1.92,1.74,-.57,.52,.63,'#135893',338);
      for(let i=-10;i<10;i++){
        const x=u+(i+.5)*.17,topOnly=Math.abs(i+.5)<5;
        b(cream,x,(topOnly?2.59:.14)+(topOnly?.29:1.515),-.613,.021,topOnly?.58:3.03,.028);
        for(let j=topOnly?5:0;j<6;j++)for(const r of [-1,1]){
          const q=b(cream,x, .385+j*.50,-.634,.021,.525,.025);
          q.rotation.z=r*.327;
        }
      }
      b(cream,u,3.16,-.615,3.51,.065,.08);
      b(cream,u,2.63,-.615,1.77,.077,.09);
      pavingAt(g,u,-1.78,5.62,3.37);
      garden.shade(u,.106,-.58,3.38,1.18);
    }
    // Portal seen from the campus walk. Narrow pale plinths return as seats.
    pavingAt(g,0,-2.53,6.16,4.93);
    pavingAt(g,0,-8.34,3.34,6.72);
    for(const side of [-1,1]){
      b(slate,side*1.16,.096,-8.11,four?.19:.14,.009,6.78);
      if(four)b(slate,side*1.16,.098,-2.48,.19,.01,4.5);
      if(!four&&!six){
        // Wall-mounted condensing units and grilles flank the CSE porch.
        const u=side*3.76,ac=side*5.92;
        b(sand,ac,2.36,-.837,.84,.61,.55);
        b(slate,ac,2.36,-1.117,.57,.51,.039);
        for(let j=-3;j<=3;j++)b(aluminium,ac,2.36+j*.065,-1.148,.55,.024,.04);
        for(const dx of [-.285,.285])b(slate,ac+dx,2.022,-.79,.048,.048,.71);
        for(let i=0;i<3;i++)garden.bush(u,.56+i*.565,-6.02,.55-.09*i,.61,.51,0x30503b);
      }
      b(plinth,side*1.54,.096,-8.28,.22,.013,6.6);
      const x=side*2.84;
      b(brick,x,1.72,-porch,.83,3.44,.84);
      b(sand,x,.442,-porch,.86,.884,.88);
      b(sand,x,.399,-2.52,.79,.78,3.45);
      b(sill,x,.817,-2.52,.821,.062,3.43);
      const mid=l.world(x,-2.61),end=l.world(x,-4.32);
      obstacles.push([...mid,.451,end[0]-mid[0],end[1]-mid[1]]);
      b(brick,side*4.62,1.71,-.23,3.49,3.42,.43);
      b(sand,side*4.62,.45,-.48,3.48,.90,.15);
      b(glass,side*4.67,1.83,-.478,2.38,1.51,.055);
      for(let j=-4;j<=4;j++)b(graphite,side*4.67,1.83+j*.172,-.524,2.36,.022,.034);
      for(const j of [-1,0,1])b(aluminium,side*4.67+j*1.14,1.82,-.536,.042,1.51,.06);
      // Slender concertina grille beside the two swinging leaves.
      const folds=four?9:six?12:11;
      for(let j=0;j<folds;j++){
        const u=side*(1.53+j*.105);
        b(aluminium,u,1.38,-.409,.046,2.65,.048);
        for(let k=0;k<10&&j+1<folds;k++)for(const slope of [-1,1]){
          const bar=b(aluminium,u+side*.053,.255+k*.251,-.435,.022,.273,.024);
          bar.rotation.z=slope*.39;

        }
      }
      b(sand,side*1.41,1.38,-.34,.105,2.68,.13);
      if(six){
        // Cream frame around each folded grille and a dark stone sill.
        const grilleWidth=1.29,center=side*(1.48+grilleWidth/2);
        for(const h of [.16,2.69])b(aluminium,center,h,-.456,grilleWidth,.054,.074);
        b(aluminium,side*2.77,1.43,-.456,.065,2.57,.078);
      }
      garden.shade(side*2.57,.104,-2.67,2.18,6.1);
      garden.shade(side*2.78,.105,-4.4,2.54,2.58);
      b(brick,side*4.28,2.09,-porch,.28,4.18,.53);
      b(sand,side*4.28,.42,-porch,.31,.84,.56);
      obstacles.push([...l.world(side*4.28,-porch),.32]);
      // Deep windows in the course above the turquoise nameboard.
      for(let j=0;j<3;j++){
        const u=side*(.79+j*1.59);
        b(brick,u,5.38,-4.015,1.59,1.89,.49);
        b(glass,u,5.35,-4.28,1.38,1.55,.052);
        for(const v of [-.68,0,.68])b(aluminium,u+v,5.35,-4.324,.035,1.57,.042);
        for(const h of [4.58,5.83,6.12])b(aluminium,u,h,-4.33,1.38,.042,.038);
      }
      for(let i=0;i<4;i++)garden.bush(side*(3.68+i*.39),.43,-5.86-i*.25,.48,.49,.5,0x4f723a);
      const tx=side*(four?4.65:5.16);
      garden.tree(tx,.01,-5.72,6.15,1.86,0x504839);
      obstacles.push([...l.world(tx,-5.72),.29]);
    }
    if(!four&&!six){
      for(const i of [0,1]){
        const x=2.18+i*.6;
        const bin=i?plain(0x6eb384):plain(0x196ca7);
        b(bin,x,.54,-7.52,.51,.98,.55);
        b(bin,x,1.078,-7.52,.56,.155,.61);
        b(bin,x,1.205,-7.52,.56,.195,.57).rotation.x=.31;
        b(slate,x,1.182,-7.817,.371,.12,.019).rotation.x=.31;
        obstacles.push([...l.world(x,-7.52),.31]);
      }
      b(trim,0,3.81,-4.703,9.54,.167,.03);
    }
    b(slate,0,.094,-4.78,2.45,.012,.117);
    if(!four){
      // Pink-grey stone within the covered approach seen at 00:17 in the Block 6 walk.
      const porchStone=new THREE.MeshStandardMaterial(mapped('stone',2.7,2.1,.23));
      porchStone.color.setRGB(1.05,.79,.75);
      // Separate stone courses catch the daylight at the lip of the canopy.
      const grey=plain(0x827e77),rose=plain(0x976d62);
      for(let j=0;j<6;j++){
        const z=-.49-j*.756;
        b(porchStone,0,.089,z,4.79,.021,.748);
        for(const sign of [-1,1]){
          b(grey,sign*1.16,.102,z,.144,.009,.748);
          b(rose,sign*2.31,.102,z,.105,.009,.748);
        }
      }
      garden.shade(0,.111,-.83,6.74,5.68);
      if(six){
        const soil=plain(0x685441);
        b(soil,-4.42,.077,-6.32,2.28,.06,2.08);
        b(grey,-3.22,.101,-6.31,.095,.114,2.31);
        for(let i=0;i<7;i++)garden.bush(-4.79+i*.205,.33,-6.76+.15*Math.sin(i*2),.36,.34,.41,i%2?0x536332:0x627a40);
        const x=-2.69,z=-7.39,bin=plain(0x479665);
        b(bin,x,.53,z,.54,.94,.53);
        b(bin,x,1.109,z,.6,.33,.58);
        b(slate,x,1.117,z-.302,.39,.19,.021);
        b(sand,x,.56,z-.273,.21,.17,.016);
        obstacles.push([...l.world(x,z),.34]);
      }else{
        b(brick,0,3.29,-4.76,6.33,.17,.32);
        b(slate,0,3.19,-4.77,6.33,.042,.31);
        for(const side of [-1,1])b(trim,side*3.94,3.88,-4.72,1.7,.21,.045);
      }
    }
    b(plain(0xaca18c),0,3.17,-2.37,9.56,.22,4.7);
    b(brick,0,3.68,-4.27,9.54,1.42,.84);
    b(brick,0,4.42,-2.28,9.54,.25,4.32);
    b(sand,0,4.51,-4.38,9.57,.095,.58);
    b(brick,0,6.41,-2.24,9.55,.44,4.54);
    b(trim,0,6.28,-4.535,9.57,.087,.054);
    for(const side of [-1,1])b(brick,side*4.61,5.43,-2.33,.31,2.07,4.19);
    b(sand,0,2.78,-.21,4.69,.39,.32);
    b(glass,0,2.767,-.407,2.87,.32,.048);
    for(const side of [-1,1])b(aluminium,side*1.32,2.76,-.451,.048,.39,.065);
    b(headM,0,3.175,-4.786,.224,.224,.105);
    for(const x of [-1.65,1.65])b(headM,x,3.046,-2.54,.12,.04,.12);
    canopyBounds(l,4.78,4.7,3.06);
    const departments=six?
      ['INSTRUMENTATION AND CONTROL ENGINEERING',
       'MANUFACTURING PROCESSES AND AUTOMATION ENGINEERING','DEPARTMENT OF PHYSICS     •     DEPARTMENT OF CHEMISTRY']:four?
      ['DEPARTMENT OF ELECTRONICS AND COMMUNICATION ENGINEERING','DEPARTMENT OF BIOLOGICAL SCIENCES AND ENGINEERING']:
      ['DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING','DEPARTMENT OF INFORMATION TECHNOLOGY'];
    b(sheet,0,3.933,-4.711,6.13,1.11,.073);
    board(departments,0,3.933,-4.753,6.075,1.069,'#079dcc',54);
    const plaqueX=four||six?-2.84:2.84;
    board(['BLOCK',six?'6':four?'4':'5'],plaqueX,1.744,-4.704,.726,.816,six?'#343577':'#0069a2',347);
    board(['CCTV','IN OPERATION'],plaqueX,1.084,-4.677,.46,.242,'#147698',182);
    let noticeMaterial;
    const notice=(x,y,z,rot=0,w=.66,h=.87)=>{
      const face=noticeMaterial?.map||tex(384,512,(ctx,w,h)=>{
        ctx.fillStyle='#f4f2dc';ctx.fillRect(0,0,w,h);
        ctx.fillStyle='#177564';ctx.fillRect(0,0,w,71);ctx.fillRect(0,456,w,56);
        ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 32px Arial';ctx.fillText('NSUT',192,46);
        for(let j=0;j<13;j++){
          ctx.fillStyle=j%5?'#8d9287':'#15665d';ctx.fillRect(30,102+j*25,215+(j%4)*30,j%5?5:9);
        }
      });
      noticeMaterial??=new THREE.MeshBasicMaterial({map:face});
      const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),noticeMaterial);
      m.rotation.y=rot;m.position.set(x,y,z);g.add(m);
    };
    notice(-plaqueX,1.77,-4.678,Math.PI);

    if(four){
      const x=-3.94,z=-5.12;
      for(const u of [-.52,.52])b(slate,x+u,.97,z,.043,1.94,.044);
      b(enamel,x,1.53,z,1.14,1.02,.061);
      board(['DIVISION OF ELECTRONICS','&','COMMUNICATION ENGINEERING','DIVISION OF BIO TECHNOLOGY'],x,1.53,z-.036,1.10,.99,'#173c58',106);
      const p=l.world(x,z),q=l.world(x+.56,z);
      obstacles.push([...p,.082,q[0]-p[0],q[1]-p[1]]);
      b(enamel,2.31,.524,-8.04,.53,1.04,.56);
      b(enamel,2.31,1.12,-8.04,.59,.28,.62);
      b(slate,2.31,1.12,-8.36,.4,.143,.018);
      obstacles.push([...l.world(2.31,-8.04),.33]);
    }
    if(six){
      // The signed phone walk shows a freestanding directory on the
      // same side as the plaque. Centre it beyond the walk approach.
      const x=-3.88,z=-5.24;
      for(const u of [-.58,.58])b(slate,x+u,.98,z,.042,1.96,.044);
      b(aluminium,x,1.55,z,1.48,1.24,.075);
      board(['INSTRUMENTATION & CONTROL ENGINEERING',
        'MANUFACTURING PROCESSES & AUTOMATION ENGINEERING',
        'SCHOOL OF APPLIED SCIENCES'],x,1.55,z-.042,1.41,1.17,'#3c454b',105);
      const p=l.world(x,z),q=l.world(x+.71,z);
      obstacles.push([...p,.085,q[0]-p[0],q[1]-p[1]]);
    }
    // Open cross-gallery, stone seats and barred sidelights.
    const frost=plain(0x6b7775),jamb=plain(0xbab7a6);
    for(const side of [-1,1]){
      const x=side*1.786,mid=l.partition+2.37;
      // Leave the transverse teaching corridor open on the stair side.
      const cut=side<0?c.hallEnd-l.partition:0,wallRun=4.76-cut;
      b(brick,x,1.77,mid+cut/2,.095,3.28,wallRun);
      b(granite,side*1.708,.534,mid+cut/2,.052,.827,wallRun);
      b(slate,side*1.709,.95,mid+cut/2,.058,.041,wallRun);
      for(const z of [l.partition+1.22,l.partition+3.50]){
        if(side<0&&z<c.hallEnd)continue;
        b(frost,side*1.71,1.906,z,.073,1.55,1.88);
        for(let j=-4;j<=4;j++)b(sheet,side*1.679,1.88+j*.162,z,.042,.019,1.83);
        for(const k of [-1,0,1])b(jamb,side*1.676,1.906,z+k*.91,.059,1.58,.046);
        b(sand,side*1.63,1.102,z,.237,.082,1.93);
      }
      if(six){
        // The recessed link stays within the narrow stem of the mapped wing.
        const length=c.portal-l.depth;
        b(granite,side*1.36,.57,l.depth+length/2,.07,.91,length);
        b(cap,side*1.35,1.03,l.depth+length/2,.085,.045,length);
        {
          const z=l.depth+length/2,pane=Math.min(1.53,length-.18);
          b(brick,side*1.36,2.21,z,.08,2.34,length);
          b(jamb,side*1.30,2.09,z,.065,1.65,pane+.1);
          b(glass,side*1.251,2.09,z,.044,1.52,pane);
          for(const u of (pane<.75?[0]:[-.47,0,.47]))b(aluminium,side*1.22,2.09,z+u,.033,1.54,.034);
          for(const h of [1.89,2.67])b(aluminium,side*1.22,h,z,.037,.03,pane+.01);
          b(sand,side*1.29,1.22,z,.18,.083,pane+.16);
        }
        const z=(c.portal+c.end)/2;
        b(brick,side*4.08,1.76,z,.115,3.27,c.end-c.portal);
        b(plinth,side*4,.54,z,.078,.83,c.end-c.portal);
        b(slate,side*3.98,1.94,z,.12,1.25,2.27);
        for(let j=-1;j<=1;j++)notice(side*3.91,1.93,z+j*.62,-side*Math.PI/2,.46,.64);
        b(brick,side*2.74,1.77,c.portal+.17,2.72,3.30,.06);
        b(plinth,side*2.74,.55,c.portal+.22,2.72,.86,.06);
        continue;
      }
      // The shorter Block 5 gallery ends at the rear lab wall. A fixed
      // length here would project brickwork through its teaching board.
      const wall=side*6.96,start=l.depth+.16,run=c.end-start;
      b(brick,wall,1.76,start+run/2,.115,3.27,run);
      b(granite,wall-side*.079,.582,start+run/2,.043,.924,run);
      const centre=(14.25+c.end)/2;
      b(slate,side*6.87,1.88,centre,.12,1.27,2.42);
      for(let j=0;j<4;j++)notice(side*6.801,1.91,centre+(j-1.5)*.564,-side*Math.PI/2,.46,.64);
      b(cap,side*6.84,1.18,centre,.21,.063,2.5);
      for(const loc of [14.14]){
        b(brick,side*4.43,1.76,loc,4.99,3.29,.097);
        b(granite,side*4.43,.545,loc+.071,4.99,.84,.066);
        for(let j=0;j<4;j++){
          const u=side*(2.52+j*1.025);
          b(jamb,u,1.392,loc+.082,1.02,2.53,.076);
          b(glass,u,1.735,loc+.129,.946,1.68,.056);
          b(frost,u,.53,loc+.129,.95,.62,.056);
          b(sand,u,.876,loc+.16,1.006,.071,.045);
        }
      }
    }
    b(sand,0,3.274,c.end-.29,c.gallery*2+.03,.298,.725);
    for(const z of (six?[4.08,6.97,8.43,13,14.55]:[4.08,7.45,9.43,14.04,c.end-2.26])){
      const span=six?(z<13?8.96:z<c.portal?2.78:8.24):Math.abs(z-14)<1?14:10.94;
      // Split the gallery beam at the stairwell. The soffit must not
      // cross the player's headroom as they approach the upper landing.
      const stair=l.stair;
      const spans=stair&&z+.10>stair.z0&&z-.10<stair.z1
        ?[[-span/2,Math.min(span/2,stair.x0-.06)],[Math.max(-span/2,stair.x1+.06),span/2]]
        :[[-span/2,span/2]];
      for(const [left,right] of spans)if(right>left)
        b(sand,(left+right)/2,3.265,z,right-left,.294,.197);
      b(headM,0,3.096,z,.14,.045,.132);
    }
    // The side paths return behind the tree. The low brick edges keep
    // the open ground route within the visible courtyard.
    const turf=new THREE.MeshStandardMaterial(mapped('lawn',3.4,4.3,.35,'#b9ba85'));
    const rose=new THREE.MeshStandardMaterial(mapped('stone',1,1,.18));
    rose.color.setRGB(1.52,1.22,1.08);
    const loam=plain(0x5a4534),inlay=plain(0xd7bca2);
    // Use the same stone scale on the path and the short returns.
    const path=(x,z,w,d)=>{
      const tile=b(rose,x,.119,z,w,.022,d),uv=tile.geometry.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,(x+w*(uv.getX(i)-.5))/2,(z-d*(uv.getY(i)-.5))/2);
    };
    if(six){
      path(0,(c.end+.3)/2,2.38,c.end-.3);
      for(const side of [-1,1])b(slate,side*1.085,.133,(c.end+.3)/2,.057,.007,c.end-.3);
    }
    if(!four){
      b(cream,0,3.101,c.end-.59,1.14,.238,.112);
      board(['GROUND FLOOR'],0,3.101,c.end-.657,1.068,.204,'#343638',160);
      b(cap,.97,3.053,c.end-.45,.054,.2,.06);
      b(cream,.97,2.96,c.end-.492,.153,.13,.245).rotation.x=-.29;
      b(slate,.97,2.923,c.end-.615,.096,.075,.036);
    }
    b(turf,0,.082,c.end+8.5,14.15,.062,17.08);
    for(const side of [-1,1]){
      path(side*.779,c.end+4.35,1.558,8.7);
      b(inlay,side*1.071,.132,c.end+4.35,.044,.009,8.7);
      path(side*1.21,c.end+11.36,1.33,1.38);
      for(const dz of [9.685,13.035])path(side*2.84,c.end+dz,5.68,1.97);
      for(let i=0;i<5;i++)garden.rosette(side*(3.48+.55*i),.116,c.end+7.24+.38*Math.sin(i),.59);
    }
    path(0,c.end+15.48,3.11,2.92);
    // Connect the inner ring's stepped rear elevation to the teaching wing.
    // The mapped storey heights differ from the two walkable floor heights.
    const building=D.features.find(f=>f.id===l.id);
    const rear=RINGS(building)[1].map(p=>l.local(...P(p)))
      .filter(([x,z])=>z>41&&(six||z>44||Math.abs(x)<3));
    if(rear.length>2){
      const roof=H(building),floors=FL(building),first=rear[0],last=rear.at(-1);
      const shape=new THREE.Shape([...rear,[last[0],49.61],[first[0],49.61]].map(([x,z])=>new THREE.Vector2(x,-z)));
      // Keep the soffit clear of the narrow overlap with the outer rim.
      const slab=new THREE.ExtrudeGeometry(shape,{depth:.255,bevelEnabled:false});
      slab.rotateX(-Math.PI/2);
      for(let i=1;i<=floors;i++){
        const mesh=new THREE.Mesh(slab,sand);
        mesh.position.y=roof*i/floors-.269;mesh.receiveShadow=true;g.add(mesh);
      }
      for(const [x,z] of [first,last])b(brick,x,roof/2,(49.6+z)/2,.18,roof,49.6-z);
    }
    // Keep the garden return open to the rear teaching gallery.
    // Continue the planting beyond it, clear of the walkable paths.
    const {back,turn,returnHalf}=c,span=back-c.far,centre=(back+c.far)/2;
    const bend=turn-2.22;
    // Both aisles feed the existing gallery cutout, clear of the central masonry.
    const drain=plain(0x55504b);
    b(sand,0,3.31,turn+.99,returnHalf*2+.8,.275,2.84);
    b(brick,0,4.83,turn+.12,returnHalf*2+.78,2.93,.52);
    b(trim,0,3.64,turn-.158,returnHalf*2+.81,.155,.041);
    for(const side of [-1,1]){
      const u=side*2.67;
      b(plain(0x384646),u,4.97,turn-.17,1.72,1.74,.078);
      for(const y of [4.18,4.39,4.6])b(aluminium,u,y,turn-.25,1.82,.041,.034);
      for(const dx of [-.86,0,.86])b(cream,u+dx,5,turn-.227,.045,1.69,.044);
      b(headM,u,3.154,turn+.6,.84,.027,.12);
      b(inlay,side*1.04,.135,(c.end+14.02+bend)/2,.049,.006,bend-c.end-14.02);
      b(inlay,side*1.92,.135,bend+.66,1.79,.006,.052);
      b(inlay,side*2.79,.135,turn-.11,.051,.006,2.98);
      b(drain,u,.135,turn-.94,.51,.007,.28);
      for(let i=-3;i<=3;i++)b(granite,u+i*.069,.14,turn-.94,.034,.006,.251);
      garden.shade(u,.143,turn+.37,4.49,4.95);
    }
    b(turf,0,.078,centre,14,.054,span);
    path(0,(c.far+bend)/2,2.48,bend-c.far);
    path(0,(bend+back)/2,returnHalf*2,back-bend);
    // Brick returns frame the passage into the classroom corridor.
    for(const side of [-1,1]){
      const from=back,len=49.6-from;
      // Close the blind corners so the visible floor matches the collision limits.
      const edge=side*(returnHalf+1.24)/2;
      b(brick,edge,1.61,back+.09,returnHalf-1.24,3.08,.18);
      b(granite,edge,.55,back-.016,returnHalf-1.24,.88,.045);
      b(brick,side*(returnHalf+.09),1.61,(turn+back)/2,.18,3.08,back-turn);
      b(granite,side*(returnHalf-.016),.55,(turn+back)/2,.045,.88,back-turn);
      b(brick,side*1.32,1.61,49.6-len/2,.16,3.08,len);
      b(granite,side*1.22,.55,49.6-len/2,.06,.88,len);
      b(slate,side*1.05,.136,(49.6+back)/2,.053,.008,49.6-back);
    }
    b(sand,0,3.19,(49.6+back)/2,2.72,.18,49.6-back);
    board(['TEACHING GALLERY'],0,2.77,back+.22,2.28,.38,'#25443c',82);
    path(0,(back+49.61)/2,14,49.61-back);
    for(const side of [-1,1]){
      path(side*6.34,centre-.73,1.32,span-1.46);
      for(const x of [4.83]){
        const u=side*x,z=centre-.74;
        garden.shade(u,.113,z,3.95,3.48);
        garden.bush(u,.52,z,.88,.67,.83,x<2?0x557439:0x779148);
        for(let i=-1;i<=1;i++)garden.rosette(u+i*.66,.115,z+.92,.55);
      }
    }
    for(const {kind,x,z,w,d,h} of c.features){
      if(kind==='returnWall'||kind==='returnPier'){
        b(brick,x,1.764,z,w,3.27,d);
        b(sand,x,.521,z,w+.038,.802,d+.035);
        b(cap,x,.185,z,w+.054,.116,d+.047);
        b(sill,x,.937,z,w+.047,.046,d+.051);
        garden.shade(x,.142,z,w+1.19,d+1.42);
        if(kind==='returnWall'){
          b(trim,0,1.639,z-.241,.348,.168,.016);
          for(let i=-1;i<=1;i++)b(cream,0,1.64+.032*i,z-.253,.207-i*.035,.012,.01);
          b(slate,-1.61,1.94,z-.262,.049,2.31,.047);
        }
      }
      if(kind==='pier'){
        b(brick,x,1.76,z,w,3.285,d);
        b(plinth,x,.52,z,w+.043,.80,d+.043);
        garden.shade(x,.131,z,w+1.95,d+1.95);
        b(sill,x,.936,z,w+.05,.043,d+.05);
        if(z<5&&x>0)notice(x,1.87,z-d/2-.02,Math.PI);
      }
      if(kind==='seat'){
        b(six?slate:w>d?plinth:cap,x,.57,z,w,.091,d);
        garden.shade(x,.13,z,w*1.24+.87,d*1.24+.87);
        if(!four&&z>c.end-1.5){
          // Squared dark-stone seating plinths flank the court opening.
          b(six?slate:sill,x,.321,z,w-.028,.414,d-.027);
          b(cap,x,.104,z,w,.027,d);
        }else for(const i of [-1,0,1])
          b(granite,x+i*w*.4,.322,z+i*d*.4,w>d?.128:w-.05,.401,w>d?d-.06:.158);
        if(four&&w>d)b(sand,x,.787,z+.26,w,.419,.145);
      }
      if(kind==='tree'){
        b(loam,x,.127,z,w+.49,.028,d+.49);
        if(!x){
          for(let i=0;i<9;i++){
            const a=i*2.399;
            const root=b(cap,.246*Math.cos(a),.183,z+.246*Math.sin(a),.43,.089,.073);
            root.rotation.y=-a;root.rotation.z=-.226;
          }
          for(let i=0;i<44;i++){
            const a=i*2.4,r=.68+(i*43%31)*.066;
            const leaf=b(i%2?sill:loam,r*Math.cos(a),.136,z+r*Math.sin(a),.093,.005,.032);
            leaf.rotation.y=a;
          }
        }
        garden.tree(x,.124,z,h,h*.39,0x554333);
        // Tapered trunk divides just above the eye line.
        for(const side of [-1,1]){
          const branch=b(cap,x+side*.43,3.27,z,.173,2.48,.19);
          branch.rotation.z=-side*.40;
        }
      }
      if(kind==='topiary'){
        b(cap,x,.49,z,.086,.76,.082);
        garden.shade(x,.118,z,1.82,1.82);
        for(let j=0;j<3;j++)garden.bush(x,.84+j*.433,z,.427-.061*j,.62,.444-.06*j,j%2?0x45612a:0x53692e);
      }
      if(kind==='hedge'||kind==='border'){
        const count=Math.ceil(Math.max(w,d)/.37);
        for(let j=0;j<count;j++){
          const t=(j+.5)/count-.5;
          const u=x+(w>d?w*t:0),v=z+(w>d?0:d*t);
          garden.bush(u,.342+garden.random()*.045,v,.35,h*.71,.35,j%3?0x789445:0x608337);
          if(!(j%2))garden.shade(u,.139,v,1.45,1.52);
        }
      }
      if(kind==='courtSeat'){
        b(brick,x,.337,z,w,.414,d);
        for(const dy of [.219,.307,.395,.483])b(cap,x,dy,z,w+.006,.009,d+.006);
        b(cap,x,.557,z,w+.042,.065,d+.046);
        garden.shade(x,.138,z,w+.77,d+.95);
      }
      if(kind==='bed'){
        b(brick,x,.338,z,w,.435,d);
        b(sill,x,.573,z,w+.056,.076,d+.065);
        b(loam,x,.612,z,w-.28,.023,d-.255);
        for(let i=-2;i<=2;i++)garden.bush(x+i*.72,.87,z,.53,.43,.57,i%2?0x516931:0x48643c);
        garden.tree(x,.6,z,3.37,1.05);
      }
    }
    garden.finish();
  }


  for(const [id,label] of [
    [952148762,'APJ LECTURE THEATRE'],
    [952148763,'STUDENTS’ CENTRE'],
    [952148764,'SMART BLOCK'],
    [952148794,'TRAINING & PLACEMENT'],
    [952148766,'FASHION TECHNOLOGY'],
    [12821731,'BLOCK 4 · ECE & BT'],
    [12821732,'BLOCK 5 · COE & IT'],
    [12821733,'CONNECTING BLOCK'],
    [12824489,'BLOCK 6 · ICE & MPAE']
  ]){
    const l=indoorLayouts.get(id);
    if(!l)continue;
    const g=groupAt(l);g.name=label+' · entrance';g.userData.featureId=id;
    if(l.court){
      academicEntrance(l,g);
    }else if(id===952148764){
      // Pitched sheet-metal porch, pale wall and terracotta painted base.
      const wing=Math.min(3.0,l.half*.54);
      for(const side of [-1,1]){
        const x=side*(1.83+wing/2);
        block(g,renderPaint,x,2.35,-.045,wing,2.45,.13);
        block(g,russet,x,.618,-.048,wing,1.236,.14);
        block(g,graphite,x,.12,-.107,wing,.24,.075);
        block(g,limestone,side*1.62,1.31,-.33,.34,2.62,.62);
      }
      pavingAt(g,0,-2.28,6.2,4.56);
      const roofWidth=4.54,run=roofWidth/2,rise=.79,theta=Math.atan2(rise,run);
      for(const side of [-1,1]){
        const panel=block(g,sheet,side*run/2,3.44+rise/2,-1.22,Math.hypot(run,rise)+.03,.117,2.68);
        panel.rotation.z=-side*theta;
        for(let i=1;i<10;i++){
          const t=i/10;
          block(g,graphite,side*run*t,3.44+rise*(1-t)+.067,-1.22,.023,.023,2.71);
        }
        block(g,limestone,side*2.1,3.333,-1.25,.18,.15,2.68);
      }
      block(g,limestone,0,3.22,-2.44,4.2,.18,.183);
      block(g,graphite,0,4.26,-1.22,.18,.095,2.73);
      portalPosts(l,g,1.88,-2.32,.156,3.2,limestone);
      canopyBounds(l,2.27,2.57,3.13);
      sign(label,0,3.23,-2.55,1.88,.30,g);
    }else if(id===952148794){
      // Junoon's photograph shows blue uprights framing the ground-floor
      // elevation, a shallow canopy and a pale concrete court.
      const blueFrame=new THREE.MeshStandardMaterial({color:0x234579,roughness:.66});
      const concrete=new THREE.MeshStandardMaterial({color:0xa3a093,roughness:.89});
      pavingAt(g,0,-3.42,8.4,6.84);
      block(g,blueFrame,0,3.635,-.092,8.75,.32,.23);
      for(const x of [-4.18,-1.58,1.58,4.18]){
        block(g,blueFrame,x,1.829,-.126,.25,3.66,.26);
        block(g,blueFrame,x,.18,-.102,.30,.36,.29);
      }
      portalPosts(l,g,1.74,-1.87,.10,2.98,concrete);
      block(g,blueFrame,0,3.11,-1.02,3.76,.28,2.07);
      block(g,concrete,0,2.96,-1.04,3.64,.055,1.98);
      for(const s of [-1,1]){
        block(g,graphite,s*1.74,.157,-1.87,.127,.291,.124);
        block(g,blueFrame,s*1.74,2.82,-1.87,.144,.223,.148);
        block(g,cream,s*.848,2.912,-1.37,.716,.027,.143);
        block(g,blueFrame,s*2.835,.89,-.173,2.42,.088,.33);
        block(g,blueFrame,s*2.835,2.74,-.148,2.42,.084,.253);
      }
      block(g,blueFrame,0,3.214,-2.04,3.76,.432,.121);
      block(g,cream,0,3.441,-2.046,3.815,.034,.173);
      block(g,blueFrame,0,2.723,-.171,2.94,.282,.161);
      canopyBounds(l,1.88,2.06,2.93);
      sign(label,0,3.216,-2.109,3.53,.38,g);
    }else if(id===952148766){
      // The photographed Skill Center has projecting brick balcony bands
      // framed by tall vertical piers. Use the fitted doorway as the anchor.
      const h=H(D.features.find(f=>f.id===id)),storey=h/3;
      const width=7.4;
      for(const x of [-3.58,3.58]){
        block(g,brick,x,h/2,-.36,.63,h,.76);
        block(g,dark,x,h-.24,-.754,.67,.085,.055);
      }
      for(let i=1;i<=2;i++){
        const y=i*storey;
        block(g,brick,0,y+.23,-.47,width,.67,.95);
        block(g,graphite,0,y-.13,-.47,width,.07,.96);
        block(g,limestone,0,y+.62,-.88,width-.18,.095,.07);
      }
      pavingAt(g,0,-2.05,4.3,4.1);
      for(const s of [-1,1]){
        block(g,brick,s*1.493,1.479,-.161,.347,2.958,.359);
        block(g,graphite,s*1.493,.169,-.189,.359,.338,.374);
        block(g,limestone,s*1.485,2.814,-.214,.351,.073,.326);
      }
      block(g,graphite,0,2.736,-.196,2.673,.289,.24);
      block(g,enamel,0,3.12,-.304,3.746,.454,.123);
      canopyBounds(l,3.7,.94,storey-.14);
      sign(label,0,3.12,-.374,3.7,.403,g);
    }else if(id===952148762){
      // Blue steel portal against the brick court around the APJ entrance.
      pavingAt(g,0,-4.3,Math.min(l.half*1.8,9),8.6);
      const reveal=1.54;
      for(const side of [-1,1]){
        block(g,enamel,side*reveal,1.49,-.14,.27,2.98,.2);
        block(g,enamel,side*reveal,.21,-1.31,.29,.42,.29);
      }
      portalPosts(l,g,reveal,-1.32,.22,2.95,enamel);
      block(g,enamel,0,3.01,-.75,3.56,.27,1.62);
      block(g,limestone,0,3.13,-.78,3.65,.088,1.75);
      block(g,graphite,0,2.846,-.81,3.20,.047,1.32);
      block(g,bronze,0,2.688,-.162,2.74,.21,.149);
      for(const side of [-1,1]){
        block(g,bronze,side*reveal,.426,-1.31,.282,.049,.282);
        block(g,bronze,side*reveal,2.762,-1.32,.252,.052,.236);
        block(g,enamel,side*reveal,2.725,-.737,.17,.167,1.19);
        block(g,cream,side*.775,2.818,-.823,.57,.024,.141);
        block(g,graphite,side*1.12,3.336,-1.456,.055,.39,.068);
      }
      block(g,enamel,0,3.443,-1.513,3.29,.489,.116);
      canopyBounds(l,1.78,1.61,2.84);
      sign(label,0,3.443,-1.578,3.22,.442,g);
    }else{
      const students=id===952148763;
      const width=students?5.12:3.92,depth=students?1.24:.76;
      if(students){
        pavingAt(g,0,-3.9,4.4,7.8);
        const granite=new THREE.MeshStandardMaterial(mapped('stone',1,2,.24));
        granite.color.setHex(0x939697);
        for(const side of [-1,1]){
          block(g,granite,side*1.86,1.43,-.156,1.05,2.86,.35);
          block(g,graphite,side*1.86,.135,-.343,1.06,.27,.035);
          for(let j=1;j<=5;j++)block(g,bronze,side*1.86,.46*j,-.338,1.04,.009,.012);
        }
        const railX=-2.11;
        for(const z of [-.47,-1.72,-2.97])block(g,bronze,railX,.54,z,.048,1.08,.048);
        for(const y of [.53,1.05])block(g,bronze,railX,y,-1.72,.052,.052,2.6);
        const mid=l.world(railX,-1.72),tip=l.world(railX,-.42);
        obstacles.push([...mid,.055,tip[0]-mid[0],tip[1]-mid[1]]);
        for(const side of [-1,1]){
          block(g,limestone,side*1.57,1.42,-.13,.54,2.84,.34);
          block(g,graphite,side*1.57,.124,-.25,.56,.248,.14);
          for(let i=1;i<=5;i++)block(g,stone,side*1.572,.244+i*.483,-.304,.525,.015,.012);
          block(g,bronze,side*1.328,1.458,-.309,.048,2.53,.025);
          block(g,cream,side*.842,2.874,-.66,.624,.026,.177);
        }
        block(g,limestone,0,2.93,-.14,3.67,.24,.37);
        block(g,graphite,0,2.69,-.165,2.606,.217,.14);
        block(g,bronze,0,3.217,-1.213,width+.045,.059,.062);
        // Keep the lower line clear of the door header and the coping.
        block(g,enamel,0,3.655,-.193,width-.32,.589,.173);
        block(g,limestone,0,3.966,-.187,width-.25,.065,.251);
      }
      block(g,students?limestone:brick,0,3.079,-depth/2,width,.33,depth+.04);
      block(g,graphite,0,2.906,-depth/2,width-.12,.028,depth);
      const signZ=students?-.291:-depth-.023;
      canopyBounds(l,width/2,depth,2.89);
      sign(label,0,students?3.655:3.15,signZ,width-.41,students?.51:.38,g);
    }
    // Bake shelter into the local batches even with mobile shadows off.
    bakeDetails(g,l.court?(p,n,m)=>{
      if(m.material.isMeshBasicMaterial||m.material===headM)return 1;
      if(p.y>3.43)return n.y<-.5?.57:1;
      if(p.z<-.05){
        // The shallow parking grille has sky exposure even at its outer face.
        const side=l.court.link&&Math.abs(p.x-l.court.exitX)<3;
        const shelter=side?.28:Math.max(0,Math.min(1,(p.z+4.76)/3.2));
        return (n.y<-.5?.40:.93)*(1-.78*shelter);
      }
      if(p.z<l.court.end-.4)return n.y<-.5?.47:.55+.23*Math.min(1,Math.abs(p.z-10)/9);
      return n.y<-.5?.65:1;
    }:null,false,l.court?new THREE.Vector4(1.65,3.04,-3.4,l.court.end):new THREE.Vector4(.87,2.77,-1.6,-.25));
    // Use the same owner for each layer of the entrance in Fly inspection.
    flyOccluders.push(g);
  }


  const hostel=D.features.find(f=>f.id===12824485);
  if(hostel){
    const courts=RINGS(hostel).slice(1).map(ring=>ring.map(P));
    const group=new THREE.Group();
    group.name='Ramanujan Hostel · courtyard elevations';
    group.userData.featureId=hostel.id;S.add(group);flyOccluders.push(group);
    const frame=new THREE.MeshStandardMaterial({color:0x9d977f,roughness:.76});
    const metal=new THREE.MeshStandardMaterial({color:0x595e50,roughness:.62});
    const glass=new THREE.MeshStandardMaterial({color:0x323c38,roughness:.39,metalness:.20});
    const shadow=new THREE.MeshStandardMaterial({color:0x634d40,roughness:.93});
    const slab=new THREE.MeshStandardMaterial(mapped('stone',1,1,.16,'#d6d1c0'));
    for(const ring of courts){
      if(area(ring)<150)continue;
      const paving=new THREE.ShapeGeometry(shape([ring],p=>p));
      paving.rotateX(-Math.PI/2);paving.translate(0,.06,0);
      const {position,uv}=paving.attributes;
      for(let i=0;i<uv.count;i++)uv.setXY(i,position.getX(i)/2.6,position.getZ(i)/2.6);
      const mesh=new THREE.Mesh(paving,slab);
      mesh.receiveShadow=true;group.add(mesh);
      for(let i=1;i<ring.length;i++){
        const a=ring[i-1],b=ring[i],dx=b[0]-a[0],dy=b[1]-a[1];
        const width=Math.hypot(dx,dy);
        if(width<7)continue;
        const ux=dx/width,uy=dy/width,x0=(a[0]+b[0])/2,y0=(a[1]+b[1])/2;
        let nx=-uy,ny=ux;
        if(!inPoly(x0+nx*.3,y0+ny*.3,[ring])){nx=-nx;ny=-ny}
        const wall=new THREE.Group();
        wall.position.set(x0,0,-y0);
        wall.rotation.y=Math.atan2(uy,ux);
        group.add(wall);
        // z is directed into the courtyard by the ring winding.
        const side=nx*uy-ny*ux;
        const bayCount=Math.round(width/3.95);
        const bay=width/bayCount;
        block(wall,limestone,0,.43,.088*side,width-.22,.80,.14);
        block(wall,graphite,0,3.02,.062*side,width-.20,.135,.12);
        for(let j=0;j<bayCount;j++){
          const x=-width/2+(j+.5)*bay;
          const w=Math.min(3.16,bay-.64);
          block(wall,shadow,x,1.49,.044*side,w+.21,1.93,.07);
          block(wall,glass,x,1.49,.086*side,w,1.728,.035);
          for(let k=0;k<11;k++)block(wall,k===0||k===10?frame:metal,x+w*(k/10-.5),1.49,.143*side,.028,1.78,.039);
          for(const y of [.607,1.61,2.364])block(wall,frame,x,y,.144*side,w+.074,.035,.042);
          block(wall,limestone,x,2.478,.230*side,w+.35,.134,.48);
          block(wall,limestone,x,.577,.123*side,w+.17,.11,.23);
        }
        wall.updateMatrix();
        for(const mesh of [...wall.children]){
          mesh.applyMatrix4(wall.matrix);
          group.add(mesh);
        }
        group.remove(wall);
      }
    }
    bakeDetails(group);
  }

  const canteen=indoorLayouts.get(952148763);
  if(canteen){
    const g=groupAt(canteen);g.name='Students’ Centre · outdoor food court';
    const patioStone=new THREE.MeshStandardMaterial(mapped('stone',1,1,.25));patioStone.color.setRGB(1.45,1.38,1.25);
    const bluePlastic=new THREE.MeshStandardMaterial({color:0x1e6098,roughness:.44});
    const steel=new THREE.MeshStandardMaterial({color:0x9aa2a0,roughness:.42,metalness:.48});
    const kioskCream=new THREE.MeshStandardMaterial({color:0xf0e4c8,roughness:.8});
    const kioskGreen=new THREE.MeshStandardMaterial({color:0x1b5e3b,roughness:.68});
    const awningYellow=new THREE.MeshStandardMaterial({color:0xe5ad36,roughness:.74});
    for(const sx of [-1,1]){
      const pad=new THREE.Mesh(new THREE.BoxGeometry(3.8,.08,4.6),patioStone);
      pad.position.set(sx*4.45,.04,-4.5);pad.receiveShadow=true;g.add(pad);
    }
    for(const [tx,tz] of [[-3.7,-3.5],[-5.3,-3.5],[-3.7,-5.7],[3.7,-3.5],[5.3,-3.5],[3.7,-5.7]]){
      block(g,bluePlastic,tx,.74,tz,.95,.055,.95);
      block(g,steel,tx,.37,tz,.09,.70,.09);
      block(g,steel,tx,.03,tz,.58,.04,.58);
      for(const [cx,cz] of [[tx-.58,tz],[tx+.58,tz],[tx,tz-.58],[tx,tz+.58]]){
        block(g,bluePlastic,cx,.44,cz,.40,.045,.38);
        block(g,bluePlastic,cx+(cx===tx?0:Math.sign(cx-tx)*.18),.66,cz+(cz===tz?0:Math.sign(cz-tz)*.17),cx===tx?.38:.04,.44,cz===tz?.38:.04);
        for(const lx of [-.15,.15])for(const lz of [-.14,.14])block(g,bluePlastic,cx+lx,.22,cz+lz,.035,.44,.035);
      }
      obstacles.push([...canteen.world(tx,tz),.74]);
    }
    // Colorful outdoor snack & beverage kiosk beside left terrace edge
    const kioskWin=new THREE.MeshStandardMaterial({color:0x1b2b27,roughness:.5});
    const jarRed=new THREE.MeshStandardMaterial({color:0xc93b3f,roughness:.45});
    const jarGold=new THREE.MeshStandardMaterial({color:0xe5ad36,roughness:.45});
    block(g,kioskCream,-7.1,1.25,-4.4,1.8,2.5,2.3);
    block(g,kioskGreen,-7.1,2.62,-4.4,2.05,.24,2.55);
    block(g,kioskGreen,-7.1,.45,-4.4,1.84,.90,2.34);
    block(g,kioskWin,-6.18,1.45,-4.4,.08,.76,1.72);
    block(g,awningYellow,-6.05,2.14,-4.4,.56,.12,2.4);
    block(g,steel,-6.08,.96,-4.4,.35,.06,2.0);
    block(g,jarRed,-6.08,1.12,-4.9,.18,.26,.18);
    block(g,jarGold,-6.08,1.10,-4.5,.18,.22,.18);
    sign('CANTEEN & SNACKS',-6.02,2.62,-4.4,2.1,.28,g).rotation.y=Math.PI/2;
    obstacles.push([...canteen.world(-7.1,-4.4),1.35]);
    bakeDetails(g);
  }
}

// The Design Department brochure (P08) shows a freestanding perforated
// screen beside a pair of balconies. The map has two unlabelled outer
// rings for the relation. Use the wider, south-facing end of the long wing
// as an estimated location and leave the other ring as mapped.
function addDesignFrontage(){
 const candidates=campus.filter(([f])=>f.id===15484610);
 const main=candidates.sort(([a],[b])=>area(RINGS(b)[0])-area(RINGS(a)[0]))[0];
 if(!main)return;
 const [f,root]=main,ring=RINGS(f)[0].map(P);
 let pair=null;
 for(let j=1;j<ring.length;j++){
  const [a,b]=[ring[j-1],ring[j]],width=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(Math.abs(b[1]-a[1])>width*.42||width<9)continue;
  if(!pair||a[1]+b[1]<pair[0][1]+pair[1][1])pair=a[0]<b[0]?[a,b]:[b,a];
 }
 if(!pair)return;
 const [a,b]=pair,w=Math.hypot(b[0]-a[0],b[1]-a[1]),h=H(f),ux=(a[0]-b[0])/w,uy=(a[1]-b[1])/w;
 const cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2;
 const world=(x,z)=>[cx+x*ux+z*uy,cy+x*uy-z*ux];
 const g=new THREE.Group();g.name='Department of Design · estimated frontage';
 g.position.set(cx,0,-cy);g.rotation.y=Math.atan2(uy,ux);root.add(g);
 const mat=(color,roughness=.82)=>new THREE.MeshStandardMaterial({color,roughness});
 const terracotta=mat(0x713630),red=mat(0x93483d),cream=mat(0xccc6b7);
 const bronze=mat(0x827973,.43),dark=mat(0x292423),panel=mat(0xa47652),glass=mat(0x273537,.31);
 const make=(geo,m,x,y,z)=>{
  const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;
 };
 const block=(m,x,y,z,l,t,d)=>make(new THREE.BoxGeometry(l,t,d),m,x,y,z);
 // Match the ratios on P08 (PDF page 26, printed page 14). The facing
 // edge and dimensions remain estimates, particularly the setback.
 const shaft=.92,screenW=4.24,screenH=h-2.96;
 block(dark,shaft,h*.5,-.249,screenW+.56,h,.36);
 block(panel,-3.73,h*.5,-.235,5.82,h,.42);
 block(terracotta,-3.74,.74,-.47,5.81,1.48,.062);
 for(let i=0;i<16;i++)block(terracotta,-3.87,1.47+i*.66,-.46,5.68,.026,.055);
 for(let i=0;i<3;i++)block(terracotta,-2.71-i*1.48,h*.5,-.464,.034,h,.054);
 for(let i=0;i<3;i++){
  const y=2.13+3.39*i;
  const u=-3.95;
  block(dark,u,y+.16,-.496,1.29,1.68,.098);
  block(glass,u,y+.16,-.558,1.05,1.5,.041);
  for(const j of [-.55,0,.55])block(dark,u+j,y+.16,-.597,.035,1.59,.046);
  for(let j=-3;j<=3;j++)block(dark,u,y+.16+j*.20,-.615,1.19,.025,.045);
  block(terracotta,u,y+1.043,-.77,1.63,.115,.69);
 }
 block(terracotta,-5.83,h*.5,-.552,.076,h,.081);
 for(const side of [-1,1]){
  const x=shaft+side*(screenW/2+.276);
  block(terracotta,x,h/2,-.72,.573,h,.985);
  for(let j=0;j<10;j++)block(red,x,(j+.5)*h/10,-1.218,.546,h/10-.018,.056);
 }
 block(terracotta,shaft,.845,-.734,screenW+.04,1.69,.97);
 for(let i=0;i<4;i++)block(red,shaft+(i-1.5)*screenW/4,1.47,-1.225,screenW/4-.018,.46,.06);
 block(terracotta,shaft,h-.64,-.734,screenW+.035,1.30,.98);
 // Alpha cutouts cast a patterned shadow onto the backing across a real gap.
 const lattice=tex(128,128,ctx=>{
  ctx.fillStyle='#ddd8cd';ctx.fillRect(0,0,128,128);
  ctx.globalCompositeOperation='destination-out';
  for(const [x,y] of [[0,0],[0,128],[128,0],[128,128],[64,64]]){
   ctx.beginPath();
   for(let k=0;k<8;k++){
    const r=k%2?19:37,angle=k*Math.PI/4;
    const u=x+Math.cos(angle)*r,v=y+Math.sin(angle)*r;
    if(k===0)ctx.moveTo(u,v);else ctx.lineTo(u,v);
   }
   ctx.closePath();ctx.fill();
  }
  for(const [x,y] of [[0,64],[64,0],[128,64],[64,128]]){
   ctx.beginPath();ctx.arc(x,y,12.5,0,Math.PI*2);ctx.fill();
  }
  ctx.globalCompositeOperation='source-over';
 },{rep:[19,38]});
 const mesh=new THREE.MeshStandardMaterial({map:lattice,alphaTest:.38,side:THREE.DoubleSide,roughness:.78});
 make(new THREE.PlaneGeometry(screenW,screenH),mesh,shaft,1.68+screenH/2,-1.12).rotation.y=Math.PI;
 // Boxed sign with a return and a shadow line over the screen.
 block(dark,shaft,h-.61,-1.306,4.55,1.24,.276);
 const name=tex(1024,264,(ctx,W,Dh)=>{
  ctx.fillStyle='#144277';ctx.fillRect(0,0,W,Dh);
  ctx.fillStyle=ctx.strokeStyle='#e9ecf0';ctx.fillRect(276,15,4,232);
  ctx.lineWidth=26;ctx.beginPath();ctx.arc(130,133,86,-2.82,1.33);ctx.stroke();
  ctx.lineWidth=16;ctx.beginPath();ctx.arc(118,169,53,1.93,5.59);ctx.stroke();
  ctx.fillRect(124,46,17,180);
  ctx.font='700 71px system-ui';ctx.fillText('DEPARTMENT',343,82,636);
  ctx.font='650 52px system-ui';ctx.fillText('OF',343,139);
  ctx.fillRect(434,117,527,3);
  ctx.save();ctx.translate(338,228);ctx.scale(1.45,1);
  ctx.font='600 107px system-ui';ctx.fillText('DESIGN',0,0,440);ctx.restore();
 });
 make(new THREE.PlaneGeometry(4.55,1.22),new THREE.MeshStandardMaterial({map:name,emissiveMap:name,emissive:0xffffff,emissiveIntensity:.10}),shaft,h-.61,-1.453).rotation.y=Math.PI;
 const balconyX=4.74,width=2.32;
 for(const floor of [3.8,7.6,11.38]){
  block(cream,balconyX,floor-.17,-.959,width,.273,1.93);
  const top=floor>8?.27:.76;
  block(terracotta,balconyX,floor+(top-.41)/2,-1.88,width,top+.41,.18);
  block(terracotta,balconyX+width/2,floor+(top-.41)/2,-.97,.19,top+.41,1.968);
  for(const j of [-1,1])block(red,balconyX+j*width/4,floor+(top-.41)/2,-1.982,width/2-.021,top+.39,.035);
  for(const j of [-1,0,1])block(dark,balconyX+j*.578,floor-.312,-.88,.018,.014,1.71);
  if(floor>8)continue;
  block(dark,balconyX,floor+1.68,-.14,width,3.39,.24);
  block(glass,balconyX-.06,floor+1.64,-.29,1.66,2.56,.04);
  for(const x of [balconyX-.94,balconyX+.06,balconyX+.88])block(dark,x,floor+1.64,-.334,.079,2.58,.08);
  block(panel,balconyX+1.13,floor+1.21,-1.82,.25,.94,.29);
  for(const x of [balconyX-.98,balconyX+.98])block(bronze,x,floor+1.176,-1.826,.04,.89,.04);
  for(const rise of [.91,1.08,1.25,1.42,1.61]){
   block(bronze,balconyX,floor+rise,-1.83,width,.032,.042);
   block(bronze,balconyX+1.07,floor+rise,-.92,.034,.033,1.78);
  }
 }
 if(!indoorLayouts.has(f.id)){
  block(dark,balconyX,1.57,-.207,width,3.14,.235);
  block(glass,balconyX,1.63,-.367,1.85,2.48,.065);
  block(bronze,balconyX,1.63,-.423,.046,2.48,.04);
 }
 // Match the visible grade to the proxy used by walking and the camera.
 const start=-2.93,finish=4.55,z=-2.10,run=finish-start,rise=.606-.084,slope=rise/run;
 const granite=mat(0x987262),metal=mat(0x6c6462,.39);
 const ramp=block(granite,(start+finish)/2,.345-.072,z,Math.hypot(run,rise),.143,1.54);
 ramp.rotation.z=Math.atan(slope);
 // Solid triangular cheeks meet the paving under the ramp, including
 // when shadows are disabled. The rail tops follow the same slope.
 const cheek=new THREE.Shape();
 cheek.moveTo(start,0);cheek.lineTo(finish,0);cheek.lineTo(finish,.57);cheek.lineTo(start,.049);cheek.closePath();
 make(new THREE.ExtrudeGeometry(cheek,{depth:1.51,bevelEnabled:false}),granite,0,0,z-.755);
 for(const i of [-1,1]){
  const edge=z+i*.764;
  for(let j=0;j<=8;j++){
   const x=start+run*j/8,y=.084+rise*j/8;
   block(metal,x,y+.485,edge,.052,.99,.052);
   block(metal,x,y+.024,edge,.112,.05,.108);
  }
  for(const y of [.19,.39,.59,.79,.99])block(metal,.81,y+.345,edge,Math.hypot(run,rise),y>.94?.054:.034,.047).rotation.z=Math.atan(slope);
  obstacles.push([...world(.81,edge),.065,3.74*ux,3.74*uy]);
 }
 block(granite,5.15,.303,-1.432,1.202,.606,2.864);
 for(const x of [4.59,5.68])block(metal,x,1.095,-2.861,.047,.99,.047);
 for(const y of [.19,.39,.59,.79,.99]){
  block(metal,5.14,y+.606,-2.861,1.2,.034,.047);
  block(metal,5.704,y+.606,-1.435,.047,.034,2.863);
 }
 block(metal,5.704,1.095,-.11,.047,.99,.047);
 obstacles.push([...world(5.14,-2.861),.065,.6*ux,.6*uy],
    [...world(5.704,-1.435),.065,1.42*uy,-1.42*ux]);
 obstacles.push([...world(.92,-.793),.513,2.263*ux,2.263*uy]);
 obstacles.push([...world(-4.18,-.23),.271,2.03*ux,2.03*uy]);
 // Brick pavers with lighter transverse bands in the photograph. End
 // against the path without burying its 8 cm surface.
 const pavers=tex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#6d5a4e';ctx.fillRect(0,0,W,H);
  for(let row=0;row<20;row++)for(let j=0;j<10;j++){
   const x=51.2*j,y=25.6*row;
   const palette=j<3?['#bca594','#c6b19b','#b79f8b']:['#995e52','#af7968','#a7695b','#b17560'];
   ctx.fillStyle=palette[Math.floor(Math.abs(Math.sin(row*83.747+j*41.13)*773))%palette.length];
   ctx.fillRect(x+.8,y+.7,49.9,24.4);
   ctx.fillStyle='#f9e6d148';ctx.fillRect(x+.8,y+.7,49,.86);
  }
 },{rep:[5,2.5]});
 const forecourt=new THREE.MeshStandardMaterial({map:pavers,roughness:.96});
 const apron=block(forecourt,0,.022,-3.24,13.44,.064,6.48);
 apron.castShadow=false;
 designSlope={world,cx,cy,ux,uy,start,finish,z,slope};
 bakeDetails(g,(p,n,m)=>n.y<-.8?.53:m===apron?.66:p.z>-.44&&p.x>3.4?.57:p.z<-.9&&p.y<1.2?.65:.80,
   false,new THREE.Vector4(2.58,2.9,-2.15,-1.05));
}

// These IDs come from the labeled photographs. Shared finishes on adjacent
// wings are extrapolated from the same buildings' mapped footprints.
const photographedHostels=new Set([12824485,12824487,12824488,952148795,952398107]);
const residentialPortals=new Set(),residentialRamps=[];
function addResidentialFrontages(){
 const brick=campusClay();
 const mortar=new THREE.MeshStandardMaterial({color:0xbdb19a,roughness:.94});
 const trim=new THREE.MeshStandardMaterial({color:0x665f55,roughness:.85});
 const teal=new THREE.MeshStandardMaterial({color:0x284744,roughness:.86});
 const blue=new THREE.MeshStandardMaterial({color:0x164f80,roughness:.74});
 const steel=new THREE.MeshStandardMaterial({color:0x686c65,roughness:.55,metalness:.45});
 const drain=new THREE.MeshStandardMaterial({color:0x383634,roughness:.81});
 const shade=new THREE.MeshStandardMaterial({color:0x333833,roughness:.86});
 const glass=new THREE.MeshStandardMaterial({color:0x42565a,roughness:.47,metalness:.18});
 const pavement=new THREE.MeshStandardMaterial(mapped('stone',1,1,.21,'#c2beb2'));
 const windowFrame=new THREE.MeshStandardMaterial({color:0xaaab99,roughness:.82});
 function block(group,mat,x,y,z,w,h,d){
  const geo=new THREE.BoxGeometry(w,h,d);
  if(mat===brick||mat===pavement){
   const {position,normal,uv}=geo.attributes;
   for(let i=0;i<uv.count;i++){
    const u=Math.abs(normal.getX(i))>.5?position.getZ(i)+z:position.getX(i)+x;
    const v=Math.abs(normal.getY(i))>.5?position.getZ(i)+z:position.getY(i)+y;
    uv.setXY(i,u/1.67,v/1.67);
   }
  }
  const mesh=new THREE.Mesh(geo,mat);
  mesh.position.set(x,y,z);
  mesh.castShadow=mesh.receiveShadow=true;
  group.add(mesh);return mesh;
 }
 function namedBoard(group,title,x,y,z,width,secondLine=''){
  const height=secondLine?.69:.47;
  const map=tex(768,192,(ctx,w,h)=>{
   ctx.fillStyle='#134f88';ctx.fillRect(0,0,w,h);
   ctx.strokeStyle='#a3b6c0';ctx.lineWidth=4;ctx.strokeRect(5,5,w-10,h-10);
   ctx.fillStyle='#f8eddf';ctx.font='bold 68px system-ui';ctx.textAlign='center';
   ctx.fillText(title,w/2,secondLine?85:119,w-66);
   if(secondLine){
    ctx.font='600 49px system-ui';
    ctx.fillText(secondLine,w/2,153,w-72);
   }
  });
  block(group,steel,x,y,z,width+.06,height+.05,.07);
  const face=new THREE.Mesh(new THREE.PlaneGeometry(width,height),
   new THREE.MeshStandardMaterial({map,roughness:.74}));
  face.position.set(x,y,z-.043);face.rotation.y=Math.PI;group.add(face);
 }
 const unmeasuredResidences=new Set([12824486,12829797,952398066,952398088]);
 for(const f of D.features){
  if(!unmeasuredResidences.has(f.id))continue;
  const rings=RINGS(f).map(r=>r.map(P)),height=H(f),floor=height/FL(f);
  const group=new THREE.Group();
  group.name=(M[f.id]?.name||'Hostel')+' · estimated facade trim';
  group.userData.featureId=f.id;S.add(group);flyOccluders.push(group);
  // Keep mapped openings and footprints. The named room footage supports
  // barred glazing and pale sills. Exact exterior bays remain estimates.
  for(const ring of rings)for(let j=1;j<ring.length;j++){
   const a=ring[j-1],b=ring[j],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
   if(len<3.6)continue;
   const ux=(b[0]-a[0])/len,uy=(b[1]-a[1])/len;
   const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
   let nx=-uy,ny=ux;
   if(inPoly(mx+nx*.22,my+ny*.22,rings)){nx=-nx;ny=-ny}
   const detail=new THREE.Group();
   detail.position.set(mx,0,-my);
   detail.rotation.y=Math.atan2(uy,ux);
   const out=nx*uy-ny*ux;
   block(detail,mortar,0,height-.11,out*.048,len,.19,.15);
   for(let level=1;level<FL(f);level++)
    block(detail,trim,0,level*floor-.16,out*.029,len,.10,.08);
   if(len>7)block(detail,drain,-len*.47,height*.49,out*.085,.077,height*.96,.10);
   detail.updateMatrix();
   for(const mesh of [...detail.children]){mesh.applyMatrix4(detail.matrix);group.add(mesh)}
  }
  bakeDetails(group);
 }
 for(const f of D.features){
  if(!photographedHostels.has(f.id))continue;
  const ring=RINGS(f)[0].map(P),level=H(f)/FL(f);
  const edges=ring.slice(1).map((end,i)=>[ring[i],end]);
  const entrance=GATES.find(g=>g.t==='door'&&g.main&&edges.some(([a,b])=>distanceToSection(P(g.c),a,b)<.58));
  if(!entrance)continue;
  residentialPortals.add(entrance);
  const [cx,cy]=P(entrance.c),[dx,dy]=entrance.d;
  let nx=-dy,ny=dx;
  if(inPoly(cx+nx*.48,cy+ny*.48,[ring])){nx=-nx;ny=-ny}
  const group=new THREE.Group();
  group.position.set(cx,0,-cy);
  group.rotation.y=Math.atan2(-nx,ny);
  group.name=(M[f.id]?.name||'Hostel')+' · photographed frontage';
  group.userData.featureId=f.id;S.add(group);flyOccluders.push(group);
  const world=(x,z)=>[cx+ny*x-nx*z,cy-nx*x-ny*z];
  if(f.id===952398107){
   // The labeled Medical Centre photo shows a cream entrance, low red
   // base and a blue name board above a flat lintel.
   const warm=new THREE.MeshStandardMaterial({color:0xd1c4a8,roughness:.94});
   const base=new THREE.MeshStandardMaterial({color:0x9d5444,roughness:.9});
   for(const side of [-1,1]){
    block(group,warm,side*2.66,1.64,-.065,2.28,3.26,.16);
    block(group,base,side*2.66,.342,-.148,2.28,.681,.076);
    block(group,mortar,side*1.374,1.27,-.14,.21,2.54,.31);
   }
   if(!indoorLayouts.has(f.id)){
    block(group,glass,0,1.287,-.097,2.47,2.38,.055);
    for(const x of [-1.24,0,1.24])block(group,windowFrame,x,1.287,-.145,.049,2.4,.044);
   }
   block(group,mortar,0,2.589,-.48,3.22,.17,1.07);
   block(group,pavement,0,.063,-2.67,3.37,.126,5.31);
   namedBoard(group,'NSUT MEDICAL CENTRE',0,2.96,-.21,3.47);
   residentialRamps.push({cx,cy,nx,ny,half:1.685,deck:5.3,reach:5.3,rise:.126});
   bakeDetails(group);
   continue;
  }
  const al=f.id===952148795,bh=f.id===12824488,arya=f.id===12824487;
  const title=arya?'BOYS HOSTEL–I':bh?'BOYS HOSTEL–II':al?'ALAKNANDA HOSTEL':'RAMANUJAN HOSTEL';
  const rise=bh?.405:.145;
  const reach=bh?5.9:1.35;
  const deck=bh?1.12:.56;
  const half=bh?1.12:1.47;
  block(group,pavement,0,rise*.5,-deck/2,half*2,rise,deck+.012);
  if(bh){
   const run=reach-deck,slope=Math.atan2(rise-.066,run);
   block(group,pavement,0,(rise+.066)/2-.058,-(deck+reach)/2,half*2,.116,Math.hypot(run,rise-.066)).rotation.x=-slope;
   for(const side of [-1,1]){
    const x=side*(half-.073);
    for(const h of [.53,.91])
     block(group,steel,x,(rise+.066)/2+h,-(deck+reach)/2,.045,.047,Math.hypot(run,rise-.066)).rotation.x=-slope;
    for(let j=0;j<=5;j++){
     const fraction=j/5,z=-(deck+fraction*run);
     block(group,steel,x,rise+fraction*(.066-rise)+.46,z,.043,.92,.043);
    }
    for(const h of [.53,.91])block(group,steel,x,rise+h,-deck/2,.043,.045,deck);
    const [x0,y0]=world(x,-(reach+deck)/2);
    obstacles.push([x0,y0,.032,nx*run/2,ny*run/2]);
   }
   residentialRamps.push({cx,cy,nx,ny,half,deck,reach,rise});
  }else residentialRamps.push({cx,cy,nx,ny,half,deck:reach,reach,rise});
  const height=2.35;
  if(!indoorLayouts.has(f.id)){
  block(group,shade,0,rise+height/2,-.045,2.75,height,.065);
  for(const side of [-1,1]){
   block(group,glass,side*.553,rise+height/2,-.094,1.067,height-.16,.058);
   block(group,windowFrame,side*1.16,rise+height/2,-.13,.054,height,.057);
   block(group,steel,side*.088,rise+1.02,-.16,.036,.36,.061);
  }
  for(const y of [.025,1.12,height-.03])block(group,windowFrame,0,rise+y,-.135,2.32,.049,.052);
  }
  block(group,mortar,0,rise+height+.064,-.23,2.86,.147,.51);
  // Keep the lintel outside the sweep of both door leaves. The older
  // hostel photos show narrow rainwater pipes at the recessed corners.
  for(const side of [-1,1]){
   block(group,mortar,side*1.397,rise+1.17,-.085,.128,2.34,.218);
   block(group,trim,side*1.397,rise+.125,-.105,.158,.25,.25);
  }
  if(!al&&!arya){
   const bay=edges.find(([a,b])=>distanceToSection([cx,cy],a,b)<.2);
   if(bay)for(const [px,py] of bay){
    const x=(px-cx)*ny-(py-cy)*nx;
    if(Math.abs(x)<2||Math.abs(x)>6)continue;
    const u=x-Math.sign(x)*.17;
    block(group,drain,u,H(f)*.5,-.13,.101,H(f)-.2,.1);
    for(let j=0;j<FL(f);j++)block(group,steel,u,level*j+.67,-.145,.135,.043,.133);
   }
   namedBoard(group,title,0,bh?6.95:6.60,-.227,bh?3.12:3.42,bh?'BHASKARA HOSTEL':'');
  }
  if(arya){
   // The entrance bay has a small covered upper gallery in the photo.
   block(group,brick,0,6.60,-.43,3.90,.63,.85);
   block(group,shade,0,7.91,-.67,4.04,.104,1.46);
   for(const x of [-1.84,-.61,.61,1.84])block(group,steel,x,7.38,-1.25,.05,.94,.05);
   namedBoard(group,title,0,6.63,-.918,3.12,'ARYABHATA HOSTEL');
  }
  if(al){
   // The student newspaper identifies the new girls' DASA hostel.
   // Preserve the mapped central bay and fit only the visible frontage.
   for(let floor=1;floor<FL(f);floor++){
    const y=level*floor;
    block(group,shade,0,y+1.48,-.10,5.85,2.40,.15);
    block(group,glass,0,y+1.51,-.21,3.26,1.76,.05);
    for(const x of [-1.64,-.82,0,.82,1.64])block(group,windowFrame,x,y+1.51,-.25,.047,1.8,.049);
    for(const h of [.61,2.06,2.41])block(group,windowFrame,0,y+h,-.25,3.32,.05,.055);
    block(group,mortar,0,y+.58,-.304,3.42,.072,.25);
    block(group,trim,0,y-.04,-.64,6.10,.26,1.42);
    block(group,mortar,0,y+.99,-1.34,6.0,.047,.045);
    block(group,steel,0,y+.686,-1.34,6.0,.036,.037);
    for(let j=0;j<=15;j++)block(group,steel,(j-7.5)*.39,y+.52,-1.34,.032,.90,.038);
   }
   for(const x of [-2.94,2.94])block(group,trim,x,H(f)/2,-1.17,.23,H(f),.32);
   block(group,blue,0,H(f)+.99,-.58,6.66,.28,1.91);
   namedBoard(group,title,0,level+.17,-1.417,3.12);
  }
  bakeDetails(group);
  const exterior=new THREE.Group();
  exterior.name=group.name+' · masonry details';exterior.userData.featureId=f.id;
  S.add(exterior);flyOccluders.push(exterior);
  for(const [a,b] of edges){
   const [sx,sy]=a,[ex,ey]=b,vx=ex-sx,vy=ey-sy,len=Math.hypot(vx,vy);
   if(len<3.25)continue;
   const ux=vx/len,uy=vy/len,mx=(sx+ex)*.5,my=(sy+ey)*.5;
   let ox=-uy,oy=ux;
   if(inPoly(mx+ox*.25,my+oy*.25,[ring])){ox=-ox;oy=-oy}
   const sign=ox*uy-oy*ux;
   const wall=new THREE.Group();wall.position.set(mx,0,-my);wall.rotation.y=Math.atan2(uy,ux);
   exterior.add(wall);
   const doorHere=distanceToSection([cx,cy],a,b)<.2;
   const height=H(f);
   if(bh){
    // Split the cream plinth at every mapped door along this wall.
    const spans=GATES.filter(g=>g.t==='door'&&distanceToSection(P(g.c),a,b)<.28).map(g=>{
     const [x,y]=P(g.c),u=(x-mx)*ux+(y-my)*uy;
     const width=g.main?1.46:1;
     return [u-width,u+width];
    }).sort((a,b)=>a[0]-b[0]);
    let start=-len/2;
    for(const [end,next] of [...spans,[len/2,len/2]]){
     if(end>start+.02)block(wall,mortar,(start+end)/2,.40,sign*.032,end-start,.80,.072);
     start=Math.max(start,next);
    }
   }
   for(let floor=1;floor<=FL(f);floor++)
    block(wall,teal,0,Math.min(height-.33,floor*level-.16),sign*.028,len-.015,.155,.061);
   if(!doorHere&&len>7){
    const pipeX=-len/2+.17;
    block(wall,drain,pipeX,height/2,sign*.101,.097,height-.08,.11);
    for(let floor=0;floor<FL(f);floor++)block(wall,steel,pipeX,.66+floor*level,sign*.103,.128,.048,.144);
   }
   wall.updateMatrix();
   for(const child of [...wall.children]){child.applyMatrix4(wall.matrix);exterior.add(child)}
   exterior.remove(wall);
  }
  bakeDetails(exterior);
 }
}
function residentialHeight(x,y){
 for(const r of residentialRamps){
  const dx=x-r.cx,dy=y-r.cy;
  const along=dx*r.nx+dy*r.ny;
  if(along<0||along>r.reach||Math.abs(dx*r.ny-dy*r.nx)>r.half)continue;
  if(along<=r.deck)return r.rise;
  return .066+(r.rise-.066)*(r.reach-along)/(r.reach-r.deck);
 }
 return 0;
}


// The Main Gate planting islands and the west return are drawn from the OSM
// wall and lawns. Cladding, sign height and fence spacing follow the photo.
// North Gate field photos show separate sandstone piers and a low side sign.
function northGatePose(gate){
  const [x,y]=P(gate.c),[dx,dy]=gate.d;
  const inward=(-dy*-x+dx*-y)>0?1:-1;
  const angle=Math.atan2(dy*inward,dx*inward);
  return {x,y,angle};
}

function clearNorthGateSign(trees,gate){
  const {x,y,angle}=northGatePose(gate),ux=Math.cos(angle),uy=Math.sin(angle);
  for(const tree of trees){
    const dx=tree.x-x,dy=tree.y-y,u=dx*ux+dy*uy,v=dx*uy-dy*ux;
    // Keep the roadside cluster, moving the two foreground crowns away from the sign.
    if(u> -5&&u< -3&&v>1&&v<6){
      tree.x-=ux*3;tree.y-=uy*3;
    }
  }
}

function northGatePanel(gate){
  const {x,y,angle}=northGatePose(gate);
  const width=gate.w*.35,center=(width-gate.w)/2;
  return [x+Math.cos(angle)*center,y+Math.sin(angle)*center,.07,
    Math.cos(angle)*width/2,Math.sin(angle)*width/2];
}

function addNorthGate(gate){
  const {x,y,angle}=northGatePose(gate);
  const group=new THREE.Group();group.name='North Gate sandstone entrance';
  group.position.set(x,0,-y);group.rotation.y=angle;S.add(group);
  const sandstone=new THREE.MeshStandardMaterial({color:0xb5a388,roughness:.93});
  const joints=new THREE.MeshStandardMaterial({color:0x95866f,roughness:.94});
  const steel=new THREE.MeshStandardMaterial({color:0x8d8671,metalness:.42,roughness:.72});
  const box=(material,x,y,z,w,h,d)=>{
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
    m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;group.add(m);return m;
  };
  const post=gate.w/2+.60;
  for(const side of [-1,1]){
    const u=side*post;
    box(sandstone,u,1.56,0,1.18,3.12,1.18);
    for(const offset of [-.44,.44])box(sandstone,u+offset,3.43,0,.3,.62,1.18);
    box(sandstone,u,3.85,0,1.18,.22,1.18);
    for(let y=.44;y<3.1;y+=.44)
      box(joints,u,y,.594,1.16,.018,.012);
    for(let j=0;j<7;j++)box(joints,u+(j%2?.22:-.21),.22+.44*j,.594,.014,.43,.012);
  }
  const width=gate.w*.35,center=(width-gate.w)/2;
  for(const [cx,cz,w,angle] of [[center,0,width,0],[gate.w/2,-.83,1.65,Math.PI/2]]){
    const leaf=new THREE.Group();leaf.position.set(cx,0,cz);leaf.rotation.y=angle;group.add(leaf);
    for(let i=0;i<=8;i++){
      const bar=box(steel,0,1.14,0,i===0||i===8?.039:.015,2.08,.033);
      leaf.add(bar);bar.position.x=w*(i/8-.5);
    }
    for(let i=0;i<=8;i++){
      const bar=box(steel,0,.13+i*.253,0,w,.016,.023);
      leaf.add(bar);
    }
  }
  const yellow=new THREE.MeshStandardMaterial({color:0xe1b33d,roughness:.78});
  for(const side of [-1,1]){
    const u=-post-(side===1?1.83:4.25);
    box(yellow,u,.657,.83,2.23,.32,.05);
    for(let i=0;i<9;i++)box(steel,u-1+i*.25,.351,.83,.015,.44,.024);
    for(const dx of [-.938,.938]){
      box(steel,u+dx,.121,.83,.145,.137,.117);
      box(yellow,u+dx,.179,.83,.062,.055,.36);
    }
    for(const h of [.38,1.07])box(yellow,u,h,.83,2.32,.061,.056);
    for(const dx of [-1.1,0,1.1])box(yellow,u+dx,.57,.83,.058,1.1,.065);
    const c=Math.cos(angle),s=Math.sin(angle);
    obstacles.push([x+c*u+s*.83,y+s*u-c*.83,.055,c*1.16,s*1.16]);
    const fence=side*(post+(side>0?1.68:4.08));
    for(let j=-6;j<=6;j++)box(steel,fence+j*.158,.912,.458,.028,1.74,.028);
    obstacles.push([x+c*fence+s*.458,y+s*fence-c*.458,.043,c*.96,s*.96]);
    for(const h of [.21,1.62])box(steel,fence,h,.458,2,.039,.045);
  }
  const signX=-post-1.75;
  box(sandstone,signX,1.03,0,2.3,2.06,.47);
  const face=tex(512,256,(ctx,w,h)=>{
    ctx.fillStyle='#3c515b';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#d3d7cc';ctx.lineWidth=6;ctx.strokeRect(9,9,w-18,h-18);
    ctx.fillStyle='#f4f0db';ctx.textAlign='center';ctx.font='bold 69px Arial';
    ctx.fillText('NSUT CAMPUS',w/2,112,w-34);
    ctx.fillText('NORTH GATE',w/2,203,w-34);
  });
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(2.16,1.08),new THREE.MeshBasicMaterial({map:face}));
  sign.position.set(signX,1.68,.492);group.add(sign);
  obstacles.push(...gateFootprints(gate));
  obstacles.push([x+Math.cos(angle)*signX,y+Math.sin(angle)*signX,.25,Math.cos(angle)*1.15,Math.sin(angle)*1.15]);
  bakeDetails(group);
}

function addMainGate(gate){
  const [gx,gy]=P(gate.c),[dx,dy]=gate.d;
  const group=new THREE.Group();
  group.name='NSUT Main Gate · entrance gardens';
  group.position.set(gx,0,-gy);
  group.rotation.y=Math.atan2(-dy,-dx);
  S.add(group);
  // The local x axis points right on approach. Positive z faces the street.
  const world=(x,z)=>[gx-dx*x-dy*z,gy-dy*x+dx*z];
  const local=c=>{
    const [x,y]=P(c);
    return new THREE.Vector3(-(x-gx)*dx-(y-gy)*dy,0,-(x-gx)*dy+(y-gy)*dx);
  };
  const obstacle=(x,z,r,u=0,v=0)=>obstacles.push([...world(x,z),r,-dx*u-dy*v,-dy*u+dx*v]);
  const garden=campusGarden(group,1186138605,mobile);
  const surface=(color,roughness=.91)=>new THREE.MeshStandardMaterial({color,roughness});
  const stone=surface(0xb69783),trim=surface(0xd1b7a1),iron=surface(0x36443d,.56);
  const charcoal=surface(0x343538),ochre=surface(0xe1ad41);
  const joint=surface(0x796758),porcelain=surface(0x34383e,.37);
  const pad=new THREE.MeshStandardMaterial(mapped('stone',2,8,.28,'#bca99e'));
  pad.color.setRGB(1.75,1.61,1.50);
  const pavement=new THREE.MeshStandardMaterial(mapped('stone',11,1.4,.28,'#bca99e'));
  pavement.color.copy(pad.color);
  const block=(mat,x,y,z,w,h,d,angle=0)=>{
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
    mesh.position.set(x,y,z);mesh.rotation.y=angle;
    mesh.castShadow=mesh.receiveShadow=true;
    group.add(mesh);
  };
  // Continuous arc-length UVs keep the name and the stone courses aligned
  // across the individual map segments. The mapped wall remains the backing.
  const line=new THREE.CatmullRomCurve3(placeData.gateWall.map(local));
  const sample=(t,depth)=>{
    const p=line.getPointAt(t),v=line.getTangentAt(t);
    return [p.x-v.z*depth,p.z+v.x*depth];
  };
  function course(mat,bottom,top,front,back=front){
    const pos=[],uv=[],indices=[];
    const subdivisions=64;
    for(let i=0;i<=subdivisions;i++){
      const t=i/subdivisions;
      const [x,z]=sample(t,front),[u,v]=sample(t,back);
      pos.push(x,bottom,z,u,top,v);
      uv.push(t,0,t,1);
      const j=i*2;
      if(i)indices.push(j-2,j,j-1,j-1,j,j+1);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(indices);geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,mat);
    mesh.receiveShadow=true;
    group.add(mesh);
    return mesh;
  }
  function tiles(base,panels,rows,contrast){
    const map=tex(2048,128,(ctx,w,h)=>{
      ctx.fillStyle=base;ctx.fillRect(0,0,w,h);
      for(let i=0;i<panels;i++)for(let j=0;j<rows;j++){
        const x=i*w/panels,y=j*h/rows;
        ctx.fillStyle='rgba(10,13,17,'+(garden.random()*contrast)+')';
        ctx.fillRect(x,y,w/panels,h/rows);
        ctx.fillStyle='rgba(23,23,26,.55)';ctx.fillRect(x,y,1.7,h/rows);ctx.fillRect(x,y,w/panels,1.7);
        ctx.fillStyle='rgba(255,247,235,.32)';ctx.fillRect(x+2,y+1,1.5,h/rows);
      }
      for(let i=0;i<21000;i++){
        ctx.fillStyle=i%2?'rgba(30,26,23,.10)':'rgba(255,245,222,.10)';
        ctx.fillRect(garden.random()*w,garden.random()*h,1+garden.random()*4,1.1);
      }
    });
    return new THREE.MeshStandardMaterial({map,roughness:rows>1?.87:.58,side:THREE.DoubleSide});
  }
  const marble=tiles('#363841',29,1,.26);
  course(marble,.035,.41,.79);
  course(porcelain,.41,.41,.79,.5);
  course(tiles('#383438',64,10,.23),.41,1.08,.5);
  course(porcelain,1.08,1.08,.5,.28);
  course(marble,1.08,1.77,.28);
  course(tiles('#b08d78',12,1,.17),1.77,2.52,.26);
  course(joint,2.52,2.565,.27);
  course(trim,2.565,2.65,.305);
  course(stone,2.65,2.65,.305,-.16);
  course(stone,2.65,2.16,-.16);
  const letters=tex(2048,128,(ctx,w,h)=>{
    const text='NETAJI SUBHAS UNIVERSITY OF TECHNOLOGY';
    ctx.clearRect(0,0,w,h);
    ctx.font='800 105px "Arial Narrow", Arial, sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.shadowColor='rgba(25,17,11,.95)';ctx.shadowOffsetX=5;ctx.shadowOffsetY=8;ctx.shadowBlur=3;
    ctx.fillStyle='#45372e';ctx.fillText(text,w/2+3,h/2+2,w*.78);
    ctx.shadowColor='transparent';
    ctx.lineWidth=2;ctx.strokeStyle='#403a32';ctx.strokeText(text,w/2,h/2-3,w*.78);
    const metal=ctx.createLinearGradient(0,10,0,106);
    metal.addColorStop(0,'#ddd6c7');metal.addColorStop(.52,'#b3ada2');metal.addColorStop(1,'#776e63');
    ctx.fillStyle=metal;ctx.fillText(text,w/2,h/2-3,w*.78);
  });
  const nameplate=course(new THREE.MeshStandardMaterial({map:letters,alphaTest:.23,roughness:.56}),
    1.803,2.495,.305);
  nameplate.name='Netaji Subhas University of Technology';
  nameplate.userData.dynamic=true;

  // The 2026 footage shows a row of outlets below the inscription, with
  // runoff crossing the dark stepped tiers. Fit it to the existing wall.
  const nozzleMaterial=surface(0x46484a,.48);
  const droplets=[],jetPositions=[];
  for(let i=0;i<18;i++){
    const t=.078+i*.844/17;
    const [x,z]=sample(t,.30);
    block(nozzleMaterial,x,1.61,z,.092,.075,.094);
    const curve=Array.from({length:9},(_,j)=>{
      const u=j/8,[x,z]=sample(t,.32+.47*u);
      return new THREE.Vector3(x,1.605+.28*u-1.47*u*u,z);
    });
    for(let j=0;j<curve.length-1;j++){
      jetPositions.push(...curve[j].toArray(),...curve[j+1].toArray());
    }
    droplets.push(curve);
  }
  const jetGeo=new THREE.BufferGeometry();
  jetGeo.setAttribute('position',new THREE.Float32BufferAttribute(jetPositions,3));
  const jets=new THREE.LineSegments(jetGeo,new THREE.LineBasicMaterial({
    color:0xdbf2f6,transparent:true,opacity:.53,depthWrite:false
  }));
  jets.name='Main Gate wall fountain jets';group.add(jets);
  const film=course(new THREE.MeshStandardMaterial({
    color:0x52686d,roughness:.25,transparent:true,opacity:.38,depthWrite:false,
    side:THREE.DoubleSide
  }),.418,.418,.513,.789);
  film.name='Main Gate fountain catch ledge';film.userData.dynamic=true;
  const water=new THREE.BufferGeometry(),drops=new Float32Array(droplets.length*4*3);
  water.setAttribute('position',new THREE.BufferAttribute(drops,3).setUsage(THREE.DynamicDrawUsage));
  const spray=new THREE.Points(water,new THREE.PointsMaterial({
    color:0xcdeef2,size:.037,transparent:true,opacity:.75,depthWrite:false
  }));
  spray.name='Main Gate moving water';
  spray.frustumCulled=false;
  group.add(spray);
  function animateWater(time){
    // The gate has its own small effect. Pause updates when it is off-screen.
    if(Math.abs(C.position.x-gx)>112||Math.abs(-C.position.z-gy)>112){
      spray.visible=false;
      return;
    }
    spray.visible=true;
    for(const [i,curve] of droplets.entries()){
      for(let n=0;n<4;n++){
        const t=((time*.98+i*.071+n*.25)%1)*8,j=Math.floor(t),u=t-j;
        const a=curve[j],b=curve[j+1],k=(i*4+n)*3;
        drops[k]=a.x+(b.x-a.x)*u;
        drops[k+1]=a.y+(b.y-a.y)*u;
        drops[k+2]=a.z+(b.z-a.z)*u;
      }
    }
    water.attributes.position.needsUpdate=true;
  }
  for(let i=0;i<12;i++){
    const a=sample(i/12,.42),b=sample((i+1)/12,.42);
    obstacle((a[0]+b[0])/2,(a[1]+b[1])/2,.36,(b[0]-a[0])/2,(b[1]-a[1])/2);
  }
  // Paired stone jambs form a real cut-out at the head of each pier.
  for(const t of [0,1]){
    const [x,z]=sample(t,.10),v=line.getTangentAt(t);
    const angle=Math.atan2(-v.z,v.x),width=1.19;
    block(stone,x,1.407,z,width,2.815,1.04,angle);
    for(const s of [-1,1])block(stone,x+v.x*s*.44,3.087,z+v.z*s*.44,.31,.55,1.04,angle);
    block(trim,x,3.52,z,width,.316,1.04,angle);
    for(let j=1;j<5;j++)block(joint,x,j*.56,z,width+.008,.012,1.046,angle);
    obstacle(x,z,.61);
  }
  const soil=surface(0x6c5039);
  const petal=[0xd33857,0xec8044,0xefba31,0xdc4979,0xf1e8ca];
  for(const side of [-1,1]){
    const x=side*4.42;
    block(pad,side*3.24,.061,5.995,2.20,.094,10.94);
    block(pavement,side*9.13,.058,12.37,13.97,.10,1.81);
    for(let i=0;i<25;i++){
      block(i%2?ochre:charcoal,side*2.155,.10,.645+i*.51,.244,.202,.506);
    }
    block(ochre,side*2.155,.10,13.26,.244,.202,.244);
    for(let i=0;i<27;i++){
      block(i%2?ochre:charcoal,side*(2.53+i*.51),.10,13.26,.506,.202,.244);
    }
    // Low open panels guard the planted edges without crossing the sidewalk.
    const start=1.7,end=11.34,mid=(start+end)/2;
    for(const y of [.18,.56])block(iron,x,y,mid,.04,.039,end-start);
    for(let j=0;j<=60;j++){
      const z=start+j*(end-start)/60,r=j%10?.022:.065;
      block(iron,x,.35,z,r,.62,r);
      if(j%10===0)block(iron,x,.69,z,.083,.061,.083);
    }
    obstacle(x,mid,.06,0,(end-start)/2);
    block(soil,side*4.98,.05,6.57,.94,.055,9.08);
    for(let j=0;j<26;j++){
      const z=2.23+j*.344+.055*garden.random();
      const size=.23+.054*garden.random();
      garden.bush(side*4.90,.27,z,size,.26,size,j%2?0x47742c:0x638742);
      for(let k=0;k<3;k++)garden.bush(side*(4.79+k*.108),.424+garden.random()*.085,z+.068*(k-1),
        .087,.065,.081,petal[Math.floor(j/5)%petal.length]);
    }
    for(let j=0;j<24;j++){
      const u=side*(5.08+j*.379),z=11.13+garden.random()*.15;
      garden.rosette(u,.042,z,.53+garden.random()*.25);
      if(j%4!==0)garden.rosette(u+side*.17,.042,z-.24,.42+garden.random()*.29);
    }
    for(const [u,z,scale] of [[6.53,5.52,.89],[9.62,8.27,.78],[8.3,6.98,.64],[7.37,7.2,.72],[11.32,9.88,.88]]){
      const tint=u>9?0x385732:0x7f943d;
      garden.shrub(side*u,z,scale*.69,scale*.82,tint);
      if(u<9)garden.shrub(side*(u+.39),z-.16,scale*.49,scale*.56,0x738c3a);
      obstacle(side*u,z,.37*scale);
    }
    for(const [u,z,h,r] of [[11.67,-2,8.6,3.59],[16.22,2.45,9.8,3.8],[19.56,5.97,8.3,3.5]]){
      garden.tree(side*u,.035,z,h,r);obstacle(side*u,z,.26);
    }
    for(let j=0;j<9;j++)garden.rosette(side*(5.54+j*.41),.04,2.26,.52);
    for(let j=0;j<4;j++){
      const z=2.19+j*2.65;
      block(porcelain,side*5.65,.113,z,.28,.16,.32);
      block(trim,side*5.65,.22,z,.235,.046,.26);
    }
    // The wall ends at the guardhouses on the two sides of the driveway.
    block(stone,side*5.44,1.14,.27,4.4,2.27,.28);
    block(trim,side*5.44,2.32,.26,4.55,.13,.38);
    block(iron,side*5.52,1.525,.425,2.56,1.05,.066);
    for(let i=-3;i<=3;i++)block(trim,side*5.52+i*.40,1.525,.47,.032,1.06,.056);
    block(trim,side*5.52,.977,.44,2.73,.073,.24);
    block(trim,side*5.52,2.115,.49,2.82,.11,.45);
    block(stone,side*2.6,2.47,0,1.23,4.94,1.235);
    for(let i=1;i<8;i++)block(joint,side*2.6,i*.61,0,1.236,.016,1.241);
  }
  garden.finish();
  bakeDetails(group,(p,n)=>p.y<.25?.75:n.y<-.7?.60:1);
  return animateWater;
}

