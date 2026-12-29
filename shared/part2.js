// Local coordinates use x across the doorway, z into the building, y up.
// Layouts are illustrative. Only the outer footprint and entrance anchor come from OSM.
const InteriorLayout = (() => {
  const profiles = {
    12824485:{name:'Ramanujan Hostel',room:'Reading room',type:'common',furnishing:'reading'},
    12824487:{name:'Aryabhata Hostel',room:'Common room',type:'common',furnishing:'lounge'},
    12824488:{name:'Bhaskara Hostel',room:'Study room',type:'common',furnishing:'reading',plinth:.285},
    952148795:{name:'Alaknanda Hostel',room:'Common room',type:'common',furnishing:'lounge'},
    952398080:{name:'Guest House',room:'Reception lounge',type:'common',furnishing:'guest'},
    952398107:{name:'Medical Centre',room:'Waiting area',type:'common',furnishing:'medical'},
    952398066:{name:'Kaveri Hostel',room:'Reading room',type:'common',furnishing:'reading',front:[54.81,298.87]},
    952398088:{name:'J. C. Bose Hostel',room:'Common room',type:'common',furnishing:'lounge',front:[-337.56,289.59]},
    15484610:{name:'Department of Design',room:'Drawing studio',type:'common',furnishing:'drawing',front:[-429.56,332.28],plinth:.486},
    12824486: {name:'Raman Hostel',room:'Corridor and mess preview',type:'residence',furnishing:'raman'},
    12829797: {name:'Saraswati Hostel',room:'Student room preview',type:'residence',furnishing:'saraswati'},
    12824490: {name:'Central Workshop',room:'Fitting hall',type:'workshop',fitFrontage:true},
    5260165: {name:'Library Block', room:'Stacks & reading hall', upperRoom:'Central Computer Centre & Digital Library', type:'library', levels:2, hasLift:true},
    12821731: {name:'Block 4', academicWing:true, room:'Electronics lab preview', upperRoom:'Microprocessor Lab preview', type:'classroom', furnishing:'electronics', upperType:'vlsi', levels:2, hasLift:true},
    12821733: {name:'Connecting Block', room:'Classroom 110', upperRoom:'Mini Auditorium', type:'classroom', upperType:'mini-auditorium', upperAisle:[.58,7.36], levels:2, hasLift:true},
    12821732: {name:'Block 5', academicWing:true, room:'Computer lab study', upperRoom:'Gym', type:'classroom', furnishing:'computer', upperType:'gym', levels:2, hasLift:true},
    12824489: {name:'Block 6', academicWing:true, room:'Process Control Lab preview', upperRoom:'Engineering Drawing & CAD preview', type:'classroom', furnishing:'robotics', levels:2, hasLift:true},
    352511730: {name:'Admin Block', room:'Visitor reception', type:'reception', hasLift:true},
    952148762: {name:'Lecture Theatre Complex', room:'Lecture hall study', type:'auditorium', hasLift:true},
    952148763: {name:'Students’ Centre', room:'Dining hall', type:'canteen'},
    952148764: {name:'Smart Class', room:'Smart Classroom S-01', upperRoom:'Interactive Seminar Hall', type:'smartclass', upperAisle:[.96,7.36], levels:2, hasLift:true},
    952148794: {name:'Training and Placement Building', room:'T&P Briefing & Reception', upperRoom:'Placement Interview Cabins', type:'tp', upperAisle:[1.16,8.6], levels:2, hasLift:true},
    952148766: {name:'Fashion Technology Block', room:'Apparel Design Studio', upperRoom:'Textile & Pattern Lab', type:'studio', upperAisle:[.86,8.18], levels:2, hasLift:true},
    989260092: {name:'Shopping Complex', room:'Stationery & Kendriya Bhandar', type:'shopping', door:{c:[77.0374235,28.6123246],d:[.9985,.054],w:3.5,t:'door',main:false,name:'Shopping Complex entrance'}}
  };
  const radius = .24;
  const floorY = .12;
  const storey = 3.45;
  const doorHalf = 1.29;
  const doorTop = 2.58;
  const roomHalf=.91,upperHalf=.96;
  const leafWidth=doorHalf-.034,hingeZ=-.24,doorSwing=1.51;
  const steps = 19;
  const clamp = (x,a,b) => Math.min(b,Math.max(a,x));

  function fit(feature, rings, gates, project, contains) {
    const profile = profiles[feature.id];
    if (!profile) return null;
    const doors = gates.filter(g=>g.t==='door' && rings[0].some(p=>{
      const q = project(g.c);
      return Math.hypot(p[0]-q[0],p[1]-q[1]) < .08;
    })).sort((a,b)=>Number(b.main)-Number(a.main));
    // Model a walkable workshop doorway on the fitted frontage. Its
    // position is approximate, so it is not added to the OSM gate data.
    if(profile.front){
      // Project the modelled doorway back onto the correct polygon edge.
      // Separate buildings can share an OSM relation and building name.
      const [x,y]=profile.front;
      for(let j=1;j<rings[0].length;j++){
        const [u,v]=rings[0][j-1],[a,b]=rings[0][j],len=Math.hypot(a-u,b-v);
        if(len<3.4)continue;
        const dx=(a-u)/len,dy=(b-v)/len,t=(x-u)*dx+(y-v)*dy;
        if(t<1.5||t>len-1.5||Math.abs((x-u)*dy-(y-v)*dx)>.12)continue;
        doors.push({local:[u+t*dx,v+t*dy],d:[dx,dy]});
      }
    }
    if(profile.fitFrontage){
      for(let j=1;j<rings[0].length;j++){
        const a=rings[0][j-1],b=rings[0][j],dx=b[0]-a[0],dy=b[1]-a[1],width=Math.hypot(dx,dy);
        if(width>=9)doors.push({local:[(a[0]+b[0])/2,(a[1]+b[1])/2],d:[dx/width,dy/width]});
      }
    }
    if (!doors.length && profile.door) doors.push(profile.door);
    const sizes = profile.type==='common'?
      [[4.5,12],[3.2,10],[3,8.9],[3,7.5],[2.72,7],[2.3,7],[1.65,10]]:[[5.5,14],[4.5,13],[3.75,11.5],[3,9],[3,7],[2.6,7]];
    if(profile.furnishing==='saraswati')sizes.push([2.23,8],[2.10,7.5]);
    if(profile.type==='auditorium')sizes.unshift([6.4,17.8],[6.2,16.4]);
    for (const gate of doors) {
      const [ox,oy] = gate.local || project(gate.c);
      const length = Math.hypot(...gate.d);
      let nx = -gate.d[1]/length, ny = gate.d[0]/length;
      if (!contains(ox+nx,oy+ny,rings)) {nx=-nx;ny=-ny}
      const world = (x,z) => [ox-ny*x+nx*z,oy+nx*x+ny*z];
      const local = (x,y) => [-(x-ox)*ny+(y-oy)*nx,(x-ox)*nx+(y-oy)*ny];
      const inside = (x,z) => contains(...world(x,z),rings);
      // Sample the footprint including courtyard holes before choosing a layout.
      for (const [half,depth] of sizes) {
        let fits = true;
        for (let x=-half-.12;x<=half+.15&&fits;x+=.23)
          for (let z=.19;z<=depth+.18;z+=.23)
            if (!inside(x,z)) {fits=false;break}
        if (!fits || inside(0,-.8) || !inside(0,.55)) continue;
        const upper = profile.levels===2 && half>=3.75;
        // Fit the same flight run to each teaching wing. These are model
        // clearances, not surveyed distances from the entrance.
        const upperRoomDepth=profile.upperType==='vlsi'?4.8:profile.furnishing==='robotics'?3.85:2.7;
        const landingDepth=1.45;
        const top=profile.academicWing?clamp(depth-upperRoomDepth-landingDepth,7.95,8.35):8.35;
        // The signed Block 5 walk reaches the stair after the entrance bay.
        // Set it back within the fitted hall pending a measured stair core.
        const stairSetback=profile.furnishing==='computer'?.72:0;
        const stair=upper?{x0:-half+.25,x1:-half+2.05,z0:profile.academicWing?top+stairSetback-5.7:2.65,z1:top+stairSetback}:null;
        if(feature.id===12821732&&stair){
          stair.x1=-2.65;
          stair.split=(stair.x0+stair.x1)/2;
          stair.turn=stair.z0+1.45;
          stair.z1=stair.turn+2.88;
        }
        const roomDepth = profile.type==='common'?depth-2.53:['canteen','workshop','residence'].includes(profile.type)?6.65:profile.type==='library'?5.18:4.55;
        const partition = profile.type==='auditorium' ? Math.max(2.55,depth*.234) : Math.max(2.45,depth-roomDepth);
        // In the two signed walks, the front doors look straight into
        // the inner court. Keep the teaching room intact in a side bay.
        const hasCourt=rings.length>1&&((feature.id===12821731||feature.id===12821732)&&half===5.5||
          feature.id===12824489&&half===4.5&&depth===13);
        const court=hasCourt?academicCourt(feature.id,half,partition,depth):null;
        const upperDoor=profile.type==='common'?0:half>4?.65:.45,roomDoor=court?(court.link?3.24:3.96):upperDoor;
        // Keep a full landing beyond the final tread before the room wall.
        const upperPartition=upper?
          (profile.academicWing?Math.max(depth-upperRoomDepth,stair.z1+landingDepth):depth-upperRoomDepth):null;
        const recreation=upper&&profile.upperType==='gym'?{
          side:1.31,front:2.75,divider:7.07,doors:[5.21,8.00],doorHalf:.81
        }:null;
        // Some upper floors have the named activity beside the stair aisle.
        // Only the two study desks are behind their rear partition.
        const upperTarget=!upper?null:recreation?[recreation.side+.57,recreation.doors[1]]:
          profile.upperAisle??[upperDoor,upperPartition+.71];
        let theatre=null;
        if(profile.type==='auditorium'){
          const rows=10,firstRow=partition+2.74,pitch=(depth-1.31-firstRow)/(rows-1);
          theatre={rows,firstRow,pitch,firstEdge:firstRow-pitch/2,aisle:half*.35,aisleHalf:.56,riser:.087};
        }
        return {...profile,id:feature.id,court,upperDoor,gate,half,depth,upper,stair,theatre,partition,upperPartition,upperTarget,recreation,roomDoor,world,local,nx,ny,angle:Math.atan2(nx,-ny)};
      }
    }
    return null;
  }

  function academicCourt(id,half,partition,depth){
    // The inner ring of Block 6 projects towards the garden. Its end
    // runs from (-1.56,21.22) to (2.50,21.12) in entrance coordinates.
    const link=id===12824489;
    const end=link?17.24:id===12821731?19.115:18.52;
    const portal=link?14.52:end, gallery=link?4.12:7;
    const lab=half+1.84,limit=lab+half,far=end+17;
    // Local boxes are shared by the scene, the pedestrian and the plan.
    const features=[];
    // 132229 00:53 and 161446 00:00. Distances remain fitted to the model.
    const back=link?44:41,turn=back-2.37,returnHalf=3.65;
    const put=(kind,x,z,w,d,h)=>features.push({kind,x,z,w,d,h});
    for(const side of [-1,1]){
      const row=side*(link?1.94:2.23);
      put('pier',row,4.05,.59,.65,3.34);
      put('seat',row,link?5.51:5.75,.58,link?2.24:2.72,.47);
      put('pier',row,link?6.97:7.43,.59,.63,3.34);
      for(const x of (link?[1.94,3.82]:[2.34,6.10]))put('pier',side*x,end-.32,.66,.69,3.52);
      if(link)put('seat',side*2.88,end-.31,1.20,.86,.49);
      else if(id===12821732)put('seat',side*1.648,end-.55,.65,1.54,.49);
      else put('seat',side*4.22,end-.31,3.08,.63,.49);
      if(link)put('hedge',side*5.56,end+.12,2.88,.61,.48);
      if(link){
        for(const dz of [2.02,6.88])put('hedge',side*2.05,end+dz,.68,1.12,.45);
      }else put('hedge',side*1.84,end+5.05,.56,8.38,id===12821732?.39:.52);
      for(const z of (link?[4.1]:[2.4,5.35,8.2]))put('topiary',side*(link?3.37:2.69),end+z,.65,.66,link?1.82:2.1);
      if(id===12821731)put('bed',side*4.12,end+10.83,4.32,2.32,.52);
      else for(const dir of [-1,1]){
        // Four detached L-shaped seats leave both returns and the axial path open.
        const dx=link?3.31:3.04;
        put('courtSeat',side*dx,end+11.3+dir*2.09,3.05,.48,.49);
        put('courtSeat',side*(dx+1.285),end+11.3+dir*1.24,.48,1.22,.49);
      }
      if(!link||side<0)put('tree',side*(link?5.87:5.35),end+(side<0?5.31:3.68),.64,.64,side<0?6.45:5.6);
      put('border',side*7.28,end+8.75,.56,17.5,.69);
      if(id===12821731)put('bed',side*4.35,end+16,4.72,1.34,.49);
      else put('topiary',side*(link?3.42:4.05),end+15.65,.68,.64,1.87);
    }
    put('tree',0,end+11.3,.68,.68,link?7.95:8.35);
    put('returnWall',0,turn,3.5,.46,3.3);
    for(const side of [-1,1])put('returnPier',side*(returnHalf+.19),turn,.38,.5,3.3);
    for(const side of [-1,1])put('border',side*4.22,far+.13,5.58,.48,.64);
    // Modelled bays within the front wing. Keep the stair and the existing
    // teaching lab in place. The transverse hall goes around the stair.
    const exitX=link?-10.58:-11.84, left=exitX-1, hallEnd=partition+2.24;
    const classes=[
      {key:'classA',letter:'A',x0:half+.15,x1:12.28,z0:2.40,z1:partition,door:[half,5.15],target:[half+.58,5.15]},
      {key:'classB',letter:'B',x0:exitX+1,x1:-half-.15,z0:2.40,z1:partition,door:[-half-1.36,partition],target:[-half-1.36,partition-.76]},
      {key:'classC',letter:'C',x0:left,x1:left+5.44,z0:hallEnd,z1:depth+(link?1.54:2.90),door:[left+4.23,hallEnd],target:[left+4.23,hallEnd+.76]}
    ];
    // Estimated door axis. The parking entrance looks directly at the lift.
    const lift=link?{x:exitX,z:10.15,landing:[exitX,9.03]}:null;
    const court={id,lift,back,turn,returnHalf,end,lab,limit,far,features,link,portal,gallery,exitX,left,hallEnd,classes};
    court.floors=[0,1].map(level=>teachingFloor(court,half,partition,level));
    for(const r of classes)r.level=0;
    classes.push(...court.floors[0].rooms);
    court.upperClasses=court.floors[1].rooms;
    // NSUT's room directory anchors the teaching use. Until a signed
    // route identifies the doors, these bays are marked as previews.
    if(id===12821732){
      for(const [letter,previewName,referenceRoom] of [['A','Cyber Security Lab','129'],['C','General Computation Lab','115']])
        Object.assign(court.upperClasses.find(r=>r.letter===letter),{previewName,referenceRoom,use:'simulation'});
    }
    if(id===12821731)
      Object.assign(classes.find(r=>r.letter==='J'),{previewName:'VLSI Design Lab',referenceRoom:'4015',use:'vlsi'});
    if(link){
      Object.assign(court.upperClasses.find(r=>r.letter==='M'),{previewName:'Machine Drawing',use:'drafting'});
      Object.assign(court.upperClasses.find(r=>r.letter==='N'),{previewName:'Simulation Lab',referenceRoom:'120',use:'simulation'});
    }
    return court;
  }

  // The two modelled storeys have about fifteen classrooms each. Each
  // corridor starts at an open end on the original stair hall. Its outline
  // follows the bends of the mapped shell without crossing the open court.
  function teachingFloor(court,half,partition,level){
    const {link,left,hallEnd}=court;
    const x=level?-half:left,z=level?8.13:partition,t=level?10.15:hallEnd;
    const outline=link?[
      [x,z],[-18.7,z],[-27,17.7],[-27,52],[33,52],[33,49.6],
      [-24,49.6],[-24,18.8],[-17.5,t],[x,t]
    ]:[
      [x,z],[-21.42,z],[-21.42,20.74],[-26,25.78],[-26,33.5],
      [-20.8,33.5],[-20.8,49.6],[-23.6,49.6],[-23.6,51.66],
      [23.3,51.66],[23.3,49.6],[-18.1,49.6],[-18.1,31.84],
      [-23.35,26.05],[-18.5,20.91],[-18.5,t],[x,t]
    ];
    const rooms=[];
    // Each room opens into the corridor. Local u runs across the desks
    // and v runs from the doorway to the chalkboard.
    function bay(letter,x0,x1,z0,z1,side){
      const [nx,nz]=side;
      const w=nx?z1-z0:x1-x0,d=nx?x1-x0:z1-z0;
      const cx=(x0+x1)/2,cz=(z0+z1)/2;
      const at=(u,v)=>[cx+u*nz+(v-d/2)*nx,cz-u*nx+(v-d/2)*nz];
      // Keep the furniture centred. Only the signed doorway shifts towards the landing.
      const offset=court.id===12821732&&level&&letter==='A'?cx+7.22:0;
      const door=at(offset,0);
      rooms.push({letter,key:(level?'upperClass':'class')+letter,level,
        x0,x1,z0,z1,offset,door,target:at(0,offset?.93:.79),nx,nz,w,d,at,
        // Smaller teaching bays use single doors. Keep the wider paired
        // doors at large classrooms, as seen in the signed Block 5 walk.
        doorHalf:court.id===12821732&&w<6.5&&!(level&&letter==='C')?.66:.86});
    }
    const front=[0,-1],rear=[0,1],west=[-1,0],east=[1,0];
    if(level){
      bay('A',left,-half-.18,2.48,z,front);
      bay('B',left,-half-.18,t,link?14.37:16.48,rear);
    }
    if(link){
      bay(level?'C':'D',-17.28,left-.22,t,18.7,rear);
      bay(level?'D':'E',-24,-17.54,19.06,25.92,east);
      bay(level?'E':'F',-24,-17.54,26.10,33.31,east);
      bay(level?'F':'G',-34.6,-27,35.41,43.29,west);
      bay(level?'G':'H',-33,-27,43.47,51.79,west);
      const letters=level?'HIJKL':'IJKL';
      const pitch=30/letters.length;
      for(let i=0;i<letters.length;i++)
        bay(letters[i],-15+pitch*i+.09,-15+pitch*(i+1)-.09,52,61.46,rear);
      bay('M',20.1,26.88,42.2,49.6,front);
      bay('N',27.06,32.8,42.2,49.6,front);
      bay('O',24.58,32.64,52,60.22,rear);
    }else{
      bay(level?'C':'D',-17.36,left-.24,1.62,z,front);
      bay(level?'D':'E',-28.88,-20.8,33.72,40.34,west);
      bay('F',-26.38,-20.8,40.52,49.44,west);
      if(level)bay('E',-18.1,-12.08,36.93,42.8,east);
      bay('G',-18.1,-10.38,level?42.98:40.6,49.42,east);
      const limits=[-19.12,-13.16,-6.58,0,6.58,13.16,19.12];
      for(let i=0;i<6;i++)
        bay('HIJKLM'[i],limits[i]+.09,limits[i+1]-.09,51.66,i===0||i===5?55.85:60.88,rear);
      bay('N',10.45,17.73,40.6,49.6,front);
      bay('O',17.91,23.12,40.6,49.6,front);
    }
    rooms.sort((a,b)=>a.letter.localeCompare(b.letter));
    return {level,outline,rooms};
  }

  function inTeachingFloor(plan,x,z){
    if(z<1.6||z>61.5)return false;
    for(const r of plan.rooms)
      if(x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1)return true;
    const p=plan.outline;
    let inside=false;
    for(let i=0,j=p.length-1;i<p.length;j=i++){
      const a=p[i],b=p[j];
      if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;
    }
    const [end,start]=p[0];
    return inside||x>=end&&x<=end+radius&&z>=start&&z<=p.at(-1)[1];
  }

  // Keep render walls, plan walls and collision tests on the same segments.
  function teachingWalls(plan,walls){
    const low=floorY+storey*plan.level,high=low+storey-.13;
    function line(a,b,lintel=false){
      const [x,z]=a,[u,v]=b;
      const len=Math.hypot(x-u,z-v);
      if(len<.001)return;
      walls.push({kind:'teaching',low:low+(lintel?2.46:0),high,
        x0:Math.min(x,u)-.07,x1:Math.max(x,u)+.07,z0:Math.min(z,v)-.07,z1:Math.max(z,v)+.07,
        a,b,len});
    }
    for(let i=1;i<plan.outline.length;i++){
      const a=plan.outline[i-1],b=plan.outline[i];
      const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
      const gaps=[];
      if(!plan.level&&a[1]===49.6&&b[1]===49.6&&a[0]*b[0]<0)
        gaps.push({along:Math.abs(a[0]),half:1.24});
      for(const {door:[x,z],doorHalf} of plan.rooms){
        const along=((x-a[0])*dx+(z-a[1])*dz)/length;
        if(along>doorHalf&&along<length-doorHalf&&Math.abs((x-a[0])*dz-(z-a[1])*dx)<.001)gaps.push({along,half:doorHalf});
      }
      const at=d=>[a[0]+dx*d/length,a[1]+dz*d/length];
      let last=a;
      for(const {along,half} of gaps.sort((a,b)=>a.along-b.along)){
        line(last,at(along-half));line(at(along-half),at(along+half),true);last=at(along+half);
      }
      line(last,b);
    }
    for(const {w,d,at} of plan.rooms){
      for(const side of [-w/2,w/2])line(at(side,0),at(side,d));
      line(at(-w/2,d),at(w/2,d));
    }
  }

  function bounds(l,level){
    if(!l.court)return [-l.half,l.half,l.depth];
    return l.court.link?[-34.8,34.8,61.65]:[-29,29,61.1];
  }

  function classroomName(room){
    if(!room.previewName)return 'Classroom '+room.letter;
    return room.previewName+' preview';
  }

  // The selector and the walking guide must agree on the room and the door.
  function roomDestinations(l) {
    const result={room:{name:l.room,level:0,target:[l.roomDoor,l.partition+.71],entry:[roomHalf-radius,.48]}};
    if(l.court){
      for(const r of l.court.classes)result[r.key]={name:classroomName(r),level:0,target:r.target,classroom:r};
      for(const r of l.court.upperClasses)result[r.key]={name:classroomName(r)+' · Upper floor',level:1,target:r.target,classroom:r};
      result.sideExit={name:'Side exit',level:0,target:[l.court.exitX,.55],arrival:'Walk out through the side exit.'};
    }
    if(l.recreation){
      const entry=[.40,l.recreation.doorHalf-radius];
      result['table-tennis']={name:'Table tennis',level:1,target:[l.recreation.side+.57,l.recreation.doors[0]],entry};
      result.upper={name:l.upperRoom,level:1,target:l.upperTarget,entry};
    }else if(l.upper){
      result.upper={name:l.upperRoom,level:1,target:l.upperTarget};
      if(!l.upperAisle)result.upper.entry=[upperHalf-radius,.48];
    }
    if(l.theatre)result['theatre-back']={name:'Back of lecture theatre',level:0,target:[l.theatre.aisle,l.depth-.61]};
    if(l.type==='sac'){
      const entry=[.67,.48];
      result['table-tennis']={name:'Table Tennis Room',level:0,target:[-2.25,2.45],entry};
      result.gym={name:'Gym',level:0,target:[-2.25,5.75],entry};
      result['music-room']={name:'Music & Cultural Room',level:0,target:[2.25,2.45],entry};
      result['club-lounge']={name:'Club & Chess Lounge',level:0,target:[2.25,5.75],entry};
    }
    result.exit={name:l.previewOnly?'Preview entrance':'Campus exit',level:0,target:[-.53,.55],entrance:true,
      arrival:l.previewOnly?'Use Exit tour to return to campus.':'Exit through the glass doors.'};
    return result;
  }

  function atDestination(destination,x,z,level){
    if(level!==destination.level)return false;
    // A classroom pin names the entire room. The door is only the route endpoint.
    const r=destination.classroom;
    // Clear the 7 cm wall face, including any roundoff at the threshold.
    if(r)return x>r.x0+.07&&x<r.x1-.07&&z>r.z0+.07&&z<r.z1-.07;
    // A doorway spans both leaves. Walking up to either one should be
    // enough, even when the entrance is the closed end of a preview.
    if(destination.entrance)return Math.abs(x)<doorHalf-radius && z<.96;
    const [u,v]=destination.target;
    // Use the clear width inside each doorway. Marked points and open
    // aisles still need a close approach to the precise chosen position.
    if(destination.entry)return Math.abs(x-u)<=destination.entry[0]&&Math.abs(z-v)<=destination.entry[1];
    return Math.hypot(x-u,z-v)<.48;
  }

  function routeSide(l,x,z,yaw,path){
    // Describe the next metre, since the destination itself may be behind a wall.
    // Ignore the small grid offset and the previous step on a cached route.
    const point=path.find(([u,v])=>(u-x)**2+(v-z)**2>=1)??path.at(-1);
    if(!point)return '';
    const dx=point[0]-x,dz=point[1]-z,distance=Math.hypot(dx,dz);
    if(distance<.5)return '';
    const [wx,wy]=l.world(x,z);
    const [u,v]=l.local(wx-Math.sin(yaw),wy+Math.cos(yaw));
    const ahead=((u-x)*dx+(v-z)*dz)/distance;
    if(ahead<-.72)return 'behind you';
    if(ahead>.46)return '';
    return (v-z)*dx>(u-x)*dz?'on your left':'on your right';
  }

  // Describe the visible flights and the walkable slope with the same geometry.
  function stairParts(layout) {
    const {stair,academicWing}=layout;
    if(!stair)return [];
    const {z0,z1}=stair;
    if(!academicWing)return [{start:z0,end:z1,base:0,rise:storey,count:steps}];
    if(stair.split)return [
      {start:z1,end:stair.turn,base:0,rise:storey/2,count:10,x0:stair.split,x1:stair.x1},
      {start:stair.turn,end:z0,base:storey/2,rise:0,count:0,x0:stair.x0,x1:stair.x1},
      {start:stair.turn,end:z1,base:storey/2,rise:storey/2,count:10,x0:stair.x0,x1:stair.split}
    ];
    const count=9,landing=.90;
    const start=z0+(z1-z0-landing)*count/steps,end=start+landing;
    const rise=storey*count/steps;
    return [
      {start:z0,end:start,base:0,rise,count},
      {start,end,base:rise,rise:0,count:0},
      {start:end,end:z1,base:rise,rise:storey-rise,count:steps-count}
    ];
  }

  function walls(layout) {
    const {half,depth,partition,upperPartition,roomDoor,upper,stair,recreation}=layout;
    const walls=[];
    function add(x0,x1,z0,z1,low,high,kind='wall') {
      walls.push({x0,x1,z0,z1,low,high,kind});
    }
    function doorway(z,centre,halfGap,low,high) {
      const a=centre-halfGap,b=centre+halfGap;
      add(-half,a,z-.11,z+.11,low,high);
      add(b,half,z-.11,z+.11,low,high);
      add(a,b,z-.11,z+.11,low+2.46,high);
    }
    const court=layout.court;
    if(court){
      const h=floorY+storey-.14;
      const wall=(a,b,c,d)=>add(a,b,c,d,floorY,h,'courtWall');
      // Hall, side teaching bay and the transverse covered gallery.
      const {classes:[a,b,c],left,exitX,hallEnd}=court;
      const lintel=(x0,x1,z0,z1)=>add(x0,x1,z0,z1,floorY+2.5,h,'courtWall');
      function passage(x0,x1,z,door){
        wall(x0,door-.89,z-.09,z+.09);
        wall(door+.89,x1,z-.09,z+.09);
        lintel(door-.89,door+.89,z-.09,z+.09);
      }
      wall(-half-.15,-half,.23,partition);
      wall(half,half+.15,.23,a.door[1]-.88);
      wall(half,half+.15,a.door[1]+.88,partition);
      lintel(half,half+.15,a.door[1]-.88,a.door[1]+.88);
      wall(half+.15,a.x1,a.z0-.14,a.z0);
      wall(a.x1,a.x1+.14,a.z0-.14,partition);
      wall(b.x0-.14,b.x0,.23,partition);
      wall(b.x0,b.x1,b.z0-.14,b.z0);
      wall(left-.14,left,.23,partition);
      lintel(left-.14,left,partition,hallEnd);
      wall(left-.14,left,hallEnd,c.z1+.14);
      wall(left,exitX-.84,.015,.24);
      wall(exitX+.84,b.x0,.015,.24);
      lintel(exitX-.84,exitX+.84,.015,.24);
      passage(b.x0,-1.8,partition,b.door[0]);
      passage(left,-1.8,hallEnd,c.door[0]);
      wall(c.x1,c.x1+.14,hallEnd,c.z1);
      wall(left,c.x1+.14,c.z1,c.z1+.14);
      lintel(-1.96,-1.8,partition,hallEnd);
      wall(-1.96,-1.8,hallEnd,depth);
      wall(1.68,1.84,partition,depth);
      wall(1.8,roomDoor-roomHalf,partition-.11,partition+.11);
      wall(roomDoor+roomHalf,Math.max(court.limit,a.x1),partition-.11,partition+.11);
      add(roomDoor-roomHalf,roomDoor+roomHalf,partition-.11,partition+.11,floorY+2.46,h,'courtWall');
      wall(court.limit,court.limit+.14,partition,depth);
      wall(1.8,court.limit,depth,depth+.16);
      wall(-7,-1.80,depth,depth+.16);
      const {link,portal,gallery}=court,begin=link?portal+.14:depth;
      if(link){
        wall(-1.56,-1.39,depth,begin);
        wall(1.39,1.56,depth,begin);
        wall(-gallery,-1.39,portal,begin);
        wall(1.39,gallery,portal,begin);
      }
      wall(-gallery-.16,-gallery,begin,court.end);
      wall(gallery,gallery+.16,begin,court.end);
      for(const {x,z,w,d,h} of court.features)add(x-w/2,x+w/2,z-d/2,z+d/2,floorY,floorY+h,'court');
      const y=floorY+storey,top=y+storey;
      add(half-.075,half+.075,.23,depth,y,top);
      const start=stair.z1+.09,finish=Math.min(upperPartition-.11,10.15);
      add(-half-.075,-half+.075,.23,start,y,top);
      add(-half-.075,-half+.075,finish,depth,y,top);
      add(-half-.075,-half+.075,start,finish,y+2.46,top);
      for(const plan of court.floors)teachingWalls(plan,walls);
      add(-half,half,depth,depth+.16,floorY+storey,floorY+2*storey);
    }else{
    add(-half-.16,-half,.0,depth,floorY,floorY+storey*(upper?2:1));
    add(half,half+.16,.0,depth,floorY,floorY+storey*(upper?2:1));
    add(-half,half,depth,depth+.16,floorY,floorY+storey*(upper?2:1));
    doorway(partition,roomDoor,roomHalf,floorY,floorY+storey-.17);
    if(layout.type==='sac'){
      const top=floorY+storey-.17;
      for(const sx of [-1,1]){
        const wx=sx*1.6;
        // Front cap at z=0.8, divider at z=4.1, and corridor walls with 1.6m doorways at z=2.45 & z=5.75
        add(sx<0?-half:wx,sx<0?wx:half,.71,.89,floorY,top);
        add(sx<0?-half:wx,sx<0?wx:half,4.01,4.19,floorY,top);
        for(const [a,b] of [[.8,1.65],[3.25,4.95],[6.55,partition]])
          add(wx-.09,wx+.09,a,b,floorY,top);
        for(const cz of [2.45,5.75])
          add(wx-.09,wx+.09,cz-.8,cz+.8,floorY+2.15,top);
      }
    }
    }
    add(-half+.04,-doorHalf,.015,.24,0,floorY+storey);
    add(doorHalf,half-.04,.015,.24,0,floorY+storey);
    add(-doorHalf,doorHalf,-.23,.24,doorTop,floorY+storey);
    if (stair) {
      // The glass entrance exists downstairs only. Keep the eye clear of
      // the upper front lining, including when looking back at the doorway.
      add(-half,half,.215,.305,floorY+storey,floorY+2*storey);
      const guard=layout.academicWing?'stairGuard':'rail';
      add(stair.x0+.03,stair.x0+.09,stair.z0,stair.z1,floorY,floorY+storey+1.08,guard);
      add(stair.x1-.07,stair.x1+.07,stair.z0,stair.z1,floorY,floorY+storey-.17,layout.academicWing?'stairGuard':'stair');
      const back=stair.split?stair.z0:stair.z1;
      add(stair.x0,stair.x1,back-.03,back+.07,floorY,floorY+storey-.08,'stair');
      add(stair.x1-.07,stair.x1+.07,stair.z0,stair.z1,floorY+storey,floorY+storey+.94,guard);
      if(stair.split){
        const {x0,x1,split,turn,z0,z1}=stair;
        add(split-.035,split+.035,turn,z1,floorY,floorY+storey+.98,guard);
        add(x0,x1,z0-.03,z0+.06,floorY+storey-.08,floorY+storey+.98,guard);
        add(x0,split,z1-.04,z1+.04,floorY,floorY+storey-.18,'stair');
      }
      const lip=stair.split?stair.z1:stair.z0;
      add(stair.split||stair.x0,stair.x1,lip-.07,lip+.07,floorY+storey,floorY+storey+.94,guard);
      doorway(upperPartition,layout.upperDoor,upperHalf,floorY+storey,floorY+2*storey-.16);
    }
    if(recreation){
      const {side,front,divider,doors,doorHalf}=recreation;
      const y=floorY+storey,top=y+storey-.16;
      let start=front;
      for(const centre of doors){
        add(side-.09,side+.09,start,centre-doorHalf,y,top);
        add(side-.09,side+.09,centre-doorHalf,centre+doorHalf,y+doorTop,top);
        start=centre+doorHalf;
      }
      add(side-.09,side+.09,start,upperPartition,y,top);
      for(const z of [front,divider])add(side,half,z-.09,z+.09,y,top);
    }
    return walls;
  }

  function altitude(layout,x,z,current) {
    const s=layout.stair;
    if (z<0) return floorY*clamp((z+1.1)/1.1,0,1);
    const t=layout.theatre;
    if(t)return floorY+t.riser*clamp(Math.floor((z-t.firstEdge+.0001)/t.pitch),0,t.rows-1);
    if (!s) return floorY;
    if(x>=s.x0 && x<s.x1 && z>=s.z0 && z<s.z1){
      if(s.split){
        const progress=clamp((s.z1-z)/(s.z1-s.turn),0,1);
        return floorY+storey*(x<s.split?1-progress/2:progress/2);
      }
      const {start,end,base,rise}=stairParts(layout).find(part=>z<part.end);
      return floorY+base+rise*(z-start)/(end-start);
    }
    if(current>floorY+storey-.30) return floorY+storey;
    return floorY;
  }

  // A long floor can have hundreds of seats. Index frozen solids once and
  // query only the nearby rows while walking or sampling candidate routes.
  const obstacleRows=new WeakMap();
  function rowAt(obstacles,z){
    if(!Object.isFrozen(obstacles)||obstacles.length<250)return obstacles;
    let rows=obstacleRows.get(obstacles);
    if(!rows){
      rows=new Map();
      for(const o of obstacles)for(let j=Math.floor(o.z0-radius);j<=Math.floor(o.z1+radius);j++){
        if(!rows.has(j))rows.set(j,[]);
        rows.get(j).push(o);
      }
      obstacleRows.set(obstacles,rows);
    }
    return rows.get(Math.floor(z))||[];
  }
  // A tangent route can move a few trillionths of a metre inward when
  // world coordinates are projected back into the room. Keep tangency
  // walkable in both coordinate systems, including along rotated walls.
  const contactRadius=radius-1e-9;
  function hits(x,z,foot,obstacles) {
    for(const o of rowAt(obstacles,z)){
      if(o.low>=foot+1.82||o.high<=foot+.25||
         x<=o.x0-radius||x>=o.x1+radius||z<=o.z0-radius||z>=o.z1+radius)continue;
      if(o.kind==='teaching'){
        const [u,v]=o.a,dx=o.b[0]-u,dz=o.b[1]-v;
        const t=clamp(((x-u)*dx+(z-v)*dz)/(o.len*o.len),0,1);
        if((x-u-dx*t)**2+(z-v-dz*t)**2<(contactRadius+.07)**2)return true;
        continue;
      }
      const dx=x-clamp(x,o.x0,o.x1),dz=z-clamp(z,o.z0,o.z1);
      if(dx*dx+dz*dz<contactRadius*contactRadius)return true;
    }
    return false;
  }

  function step(layout,x,z,current,openness,obstacles) {
    const level=+(current>=floorY+storey-.3);
    const plan=layout.court?.floors[level];
    if(plan&&inTeachingFloor(plan,x,z)){
      const y=floorY+level*storey;
      return Math.abs(y-current)>.26||hits(x,z,y,obstacles)?null:y;
    }
    if(layout.court&&!level){
      const c=layout.court;
      const [a,b,r]=c.classes;
      const inWing=(x>=c.left+radius&&x<=-1.8+radius&&(
        (x<=b.x0&&z>=-1.5&&z<layout.partition)||
        (x<=b.x1&&z>=b.z0&&z<layout.partition)||
        (z>=layout.partition&&z<=c.hallEnd)||
        (x<=r.x1&&z>=c.hallEnd&&z<=r.z1)))||
        (x>=layout.half-radius&&x<=a.x1&&z>=a.z0&&z<layout.partition);
      // A paved path across the rear garden joins the central gallery bay.
      const through=z>=c.far-radius&&z<=49.6&&Math.abs(x)<=
        (z>=c.turn-2.22+radius&&z<=c.back-radius?c.returnHalf:1.24)-radius;
      if(!inWing&&!through){
        if(z>c.far-radius||x< -7+radius||x>c.limit-radius)return null;
        if(z<layout.partition&&Math.abs(x)>layout.half-radius)return null;
        if(z>=layout.partition&&z<layout.depth&&x< -1.8+radius)return null;
        if(z>=layout.depth&&x>7-radius)return null;
        if(c.link&&z>=layout.depth&&z<c.end&&Math.abs(x)>(z<c.portal?1.39:c.gallery)-radius)return null;
      }
    }else if (Math.abs(x)>layout.half-radius || z>layout.depth-radius) return null;
    if(layout.previewOnly)openness=0;
    const sideDoor=layout.court&&Math.abs(x-layout.court.exitX)<.84-radius;
    if(z<.35 && (current>1||!sideDoor&&(Math.abs(x)>doorHalf-radius||openness<=.83)))return null;
    // The planner supplies fully open doors. For actual walking, test the
    // current angle against the same hinges as the animated entrance.
    if(current<1 && z<1.4 && openness>.01){
      const angle=openness*doorSwing,dx=-Math.cos(angle),dz=Math.sin(angle);
      const u=Math.abs(x)-doorHalf,v=z-hingeZ;
      const t=clamp(u*dx+v*dz,0,leafWidth);
      if(Math.hypot(u-dx*t,v-dz*t)<radius+.05)return null;
    }
    const foot=altitude(layout,x,z,current);
    if(Math.abs(foot-current)>.26 || hits(x,z,foot,obstacles))return null;
    return foot;
  }

  const floorGrids=new WeakMap();
  function clearOfStairs(s,x,z,level){
    return !s||x<s.x0-radius||x>s.x1+radius||z<s.z0-radius||z>s.z1+(level?0:radius);
  }
  function roomGrid(l,obstacles,level) {
    // A chair back can leave only 15–20 cm of valid centre positions.
    // Sample symmetrically so the two outer aisles get the same clearance.
    const s=l.stair,margin=radius+.03,spacing=.15;
    const [left,right,back]=bounds(l,level);
    const width=right-left-2*margin,depth=back-2*margin;
    const nx=Math.ceil(width/spacing)+1,nz=Math.ceil(depth/spacing)+1;
    const foot=floorY+storey*level,sx=width/(nx-1),sz=depth/(nz-1);
    const xs=Float64Array.from({length:nx},(_,i)=>left+margin+i*sx);
    const zs=Float64Array.from({length:nz},(_,j)=>margin+j*sz);
    const coords=i=>[xs[i%nx],zs[Math.floor(i/nx)]];
    const valid=(x,z,row)=>clearOfStairs(s,x,z,level)&&
      step(l,x,z,l.theatre?altitude(l,x,z,foot):foot,true,row)!==null;
    const cells=new Uint8Array(nx*nz),links=new Uint8Array(cells.length);
    for(let j=0;j<nz;j++){
      const z=zs[j],mid=j?zs[j-1]+sz/2:z;
      // Include obstacles at the midpoint back to the previous row.
      // step still checks height, corners and the theatre's changing floor.
      const row=obstacles.filter(o=>o.z0-radius<=z&&o.z1+radius>=mid);
      for(let k=0;k<nx;k++){
        const x=xs[k],i=j*nx+k;
        if(!valid(x,z,row))continue;
        cells[i]=1;
        // Connect each pair once, in both directions (left/right, front/back).
        if(k&&cells[i-1]&&valid(xs[k-1]+sx/2,z,row)){
          links[i-1]|=2;links[i]|=1;
        }
        if(j&&cells[i-nx]&&valid(x,mid,row)){
          links[i-nx]|=8;links[i]|=4;
        }
      }
    }
    return {nx,cells,links,coords,xs,zs};
  }

  function stairLanding(s,level){
    if(s.split)return [(s.split+(level?s.x0:s.x1))/2,s.z1+.51];
    return [(s.x0+s.x1)/2,level?s.z1+.34:s.z0-.38];
  }
  function floorRoute(l,obstacles,from,destination,level) {
    const s=l.stair;
    let target=destination.target;
    if(level!==destination.level&&s)target=stairLanding(s,level);
    // Built interiors freeze their collision arrays. Mutable callers always
    // get a fresh grid, and disposing a room releases its cached floors.
    let grid;
    if(Object.isFrozen(obstacles)){
      let floors=floorGrids.get(obstacles);
      if(!floors){floors=[];floorGrids.set(obstacles,floors)}
      grid=floors[level]??=roomGrid(l,obstacles,level);
    }else grid=roomGrid(l,obstacles,level);
    const {nx,cells,links,coords,xs,zs}=grid;
    // Most waypoints and live player positions lie on open cells. Start
    // there and stop as soon as the next ring cannot improve the result.
    function nearest([x,z]){
      const dx=xs[1]-xs[0],dz=zs[1]-zs[0];
      const col=clamp(Math.round((x-xs[0])/dx),0,nx-1);
      const row=clamp(Math.round((z-zs[0])/dz),0,zs.length-1);
      let pick=-1,best=Infinity;
      for(let ring=0;ring<Math.max(nx,zs.length);ring++){
        const consider=(j,k)=>{
          if(j<0||k<0||j>=zs.length||k>=nx)return;
          const i=j*nx+k,d=(x-xs[k])**2+(z-zs[j])**2;
          if(cells[i]&&(d<best||d===best&&i<pick)){best=d;pick=i}
        };
        for(let k=col-ring;k<=col+ring;k++){
          consider(row-ring,k);if(ring)consider(row+ring,k);
        }
        for(let j=row-ring+1;j<row+ring;j++){
          consider(j,col-ring);consider(j,col+ring);
        }
        if(best<((ring+.5)*Math.min(dx,dz))**2)break;
      }
      return pick;
    }
    const start=nearest(from),finish=nearest(target);
    if(start<0||finish<0)return [];
    // Retain one search frontier per floor. Choosing a different room
    // from the same landing can continue the previous search.
    if(grid.start!==start){
      grid.start=start;grid.head=0;grid.tail=1;
      grid.parent??=new Int32Array(cells.length);
      grid.queue??=new Int32Array(cells.length);
      grid.parent.fill(-1);grid.parent[start]=start;grid.queue[0]=start;
    }
    const {parent,queue}=grid;
    const offsets=[-1,1,-nx,nx];
    while(grid.head<grid.tail&&parent[finish]===-1){
      const i=queue[grid.head++];
      for(let d=0;d<offsets.length;d++){
        const j=i+offsets[d];
        if(!(links[i]&(1<<d))||parent[j]>=0)continue;
        parent[j]=i;queue[grid.tail++]=j;
      }
    }
    if(parent[finish]<0)return [];
    const path=[];
    for(let i=finish;i!==start;i=parent[i])path.push(coords(i));
    path.push(coords(start));
    return path.reverse();
  }

  // Collapse grid runs, then round off bends only if the entire shortcut
  // fits a walking player. Keep the original path for stepped auditoriums.
  function walkingLine(l,solids,path,level){
    if(!l.court||path.length<3)return path;
    const corners=path.filter(([x,z],i)=>i===0||i===path.length-1||
      (path[i-1][0]===x)!==(path[i+1][0]===x));
    const foot=floorY+level*storey;
    function clear([x,z],[u,v]){
      const n=Math.ceil(Math.hypot(u-x,v-z)/.04);
      for(let j=1;j<n;j++){
        const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
        if(!clearOfStairs(l.stair,a,b,level)||step(l,a,b,foot,1,solids)===null)return false;
      }
      return true;
    }
    const line=[corners[0]];
    for(let i=0;i<corners.length-1;){
      let end=i+1;
      // Exponential lookahead avoids retesting the length of a long angled hall
      // for every small zigzag in the source path.
      while(end<corners.length-1){
        const next=Math.min(corners.length-1,i+2*(end-i));
        if(!clear(corners[i],corners[next]))break;
        end=next;
      }
      line.push(corners[end]);i=end;
    }
    return line;
  }

  function roomView(layout,solids) {
    const {roomDoor,partition,depth,theatre}=layout;
    const position=theatre?[theatre.aisle,depth-.67]:[roomDoor,partition+.71];
    const [x,z]=position;
    const floor=altitude(layout,x,z,floorY);
    if(step(layout,x,z,floor,true,solids)===null)return null;
    const path=floorRoute(layout,solids,[0,.68],{level:0,target:position},0);
    const last=path.at(-1);
    if(!last||Math.hypot(last[0]-x,last[1]-z)>.35)return null;
    let target=[-layout.half*.27,depth];
    if(theatre)target=[-layout.half*.36,partition];
    // Aim through the aisle between the stacks divider and study tables.
    if(layout.type==='library')target=[2.38,depth-.76];
    if(layout.type==='canteen')target=[-2.62,depth-1.77];
    if(layout.type==='classroom'||layout.type==='smartclass')target=[-layout.half*.229,depth-.28];
    if(layout.type==='common')target=[.14,depth-.08];
    if(layout.type==='reception'||layout.type==='tp')target=[layout.type==='tp'?-.63:.05,depth];
    if(layout.type==='studio')target=[-layout.half*.31,depth-.47];
    if(layout.type==='shopping')target=[-layout.half*.38,depth-1.15];
    if(layout.type==='sac')target=[0,depth-.7];
    const aim=theatre?2.08:layout.type==='classroom'||layout.type==='smartclass'?1.38:layout.type==='library'?1.34:1.05;
    if(layout.court)target[0]+=layout.court.lab;
    return {position,target,floor,pitch:Math.atan2(aim-floor-1.65,Math.hypot(target[0]-x,target[1]-z))};
  }

  return {profiles,fit,bounds,classroomName,roomDestinations,atDestination,routeSide,roomView,walls,stairParts,stairLanding,altitude,hits,step,floorRoute,walkingLine,
    radius,floorY,storey,doorHalf,doorTop,leafWidth,hingeZ,doorSwing,steps};
})();
if (typeof module !== 'undefined') module.exports=InteriorLayout;
