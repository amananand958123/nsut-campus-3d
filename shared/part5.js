function addWalkwayDetails() {
  const frames=[], iron=[], channels=[], leaves=[];
  let state=18421;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  for(const [line,width] of paths) {
    if(!isPromenade(line))continue;
    along(line,9.6,(x,y,ux,uy)=>{
      if(Math.hypot(x-6.78,y+104.85)<11)return;
      const side=random()>.5?1:-1, rim=width/2;
      const cx=x-uy*side*(rim-.30),cy=y+ux*side*(rim-.30);
      const angle=Math.atan2(uy,ux);
      frames.push([cx,.091,-cy,.74,.029,.36,angle]);
      iron.push([cx,.108,-cy,.652,.011,.269,angle]);
      for(let i=-5;i<=5;i++) {
        const offset=i*.052;
        channels.push([cx+ux*offset,.115,-cy-uy*offset,.020,.008,.221,angle]);
      }
    });
    along(line,.95,(x,y,ux,uy)=>{
      if(Math.hypot(x-6.78,y+104.85)<10 || random()<.29)return;
      const side=random()>.5?1:-1;
      for(let i=0;i<4;i++){
        const edge=side*(width/2-.05-random()*.42);
        const along=(random()-.5)*.76;
        const len=.027+random()*.059, short=len*(.28+random()*.22);
        leaves.push([x+along*ux-edge*uy,.092+random()*.006,
          -(y+along*uy+edge*ux),len,short,random()*Math.PI*2,random()]);
      }
    });
  }
  instBoxes(frames,new THREE.MeshStandardMaterial({color:0x7d7667,roughness:.97}),false);
  instBoxes(iron,new THREE.MeshStandardMaterial({color:0x61645d,roughness:.63,metalness:.38}),false);
  instBoxes(channels,new THREE.MeshStandardMaterial({color:0x2b2e29,roughness:.85}),false);
  const blade=new THREE.BufferGeometry();
  blade.setAttribute('position',new THREE.Float32BufferAttribute([
    -.54,0,0, -.23,0,-.46, .21,.005,-.35, .52,.005,0, .19,.008,.28, -.26,0,.34, -.06,.05,0
  ],3));
  blade.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);
  blade.computeVertexNormals();
  const litter=new THREE.InstancedMesh(blade,new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:1}),leaves.length);
  const pose=new THREE.Object3D(), shade=new THREE.Color();
  leaves.forEach(([x,y,z,len,width,angle,variation],i)=>{
    pose.position.set(x,y,z);
    pose.rotation.y=angle;
    pose.scale.set(len,Math.max(len,width),width);
    pose.updateMatrix();
    litter.setMatrixAt(i,pose.matrix);
    shade.setHSL(.075+.089*variation,.36+.22*variation,.21+.16*variation);
    litter.setColorAt(i,shade);
  });
  litter.receiveShadow=true;
  S.add(litter);
}
