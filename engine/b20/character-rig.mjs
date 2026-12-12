// B20 experimental renderer foundation. PixiJS 8, no combat or save mutations.
// All texture coordinates are authored per asset, never inferred from an icon.
// Textures must be preloaded; a closed helmet needs an opaque face-covering asset.
export function createCharacterRig(PIXI) {
  const { Container, Sprite } = PIXI;
  const root = new Container();
  const slots = new Map();
  function layer(parent, name) {
    const node = new Container();
    node.label = name;
    parent.addChild(node);
    slots.set(name,node);
    return node;
  }
  layer(root,'back');
  layer(root,'legs');
  layer(root,'feet');
  layer(root,'torso');
  layer(root,'leftHand');
  const shoulder=layer(root,'rightShoulder');
  layer(shoulder,'upperArm');
  const elbow=layer(shoulder,'rightElbow');
  layer(elbow,'forearm');
  const wrist=layer(elbow,'rightWrist');
  layer(wrist,'palmRear');
  const socket=layer(wrist,'weaponSocket');
  layer(socket,'weapon');
  layer(wrist,'fingersFront');
  layer(root,'head');
  layer(root,'helmet');
  layer(root,'accessory');
  function setSlot(name, asset) {
    const node=slots.get(name);
    if (!node) throw new Error('Unknown slot '+name);
    const old=node.removeChildren();
    old.forEach(x=>x.destroy({texture:false,textureSource:false}));
    if (!asset) return;
    if (!asset.texture) throw new Error('Preloaded texture required: '+name);
    const s=new Sprite(asset.texture);
    s.pivot.set(...(asset.pivot||[0,0]));
    s.position.set(...(asset.position||[0,0]));
    s.rotation=asset.rotation||0;
    s.scale.set(...(asset.scale||[1,1]));
    node.addChild(s);
  }
  function setPose(p) {
    for(const [name,joint] of [['rightShoulder',p.shoulder],['rightElbow',p.elbow],['rightWrist',p.wrist]]) {
      if(!joint) continue;
      const n=slots.get(name);
      n.position.set(joint.x,joint.y);
      n.rotation=joint.angle||0;
    }
  }
  function setGrip(weapon, hand, pose) {
    if(!weapon || !hand || !Array.isArray(weapon.grip) || !hand.rear || !hand.front) throw new Error('Weapon grip point and matching rear/front hand art required');
    // Hand art uses the wrist's local coordinates. Socket origin is inside palm.
    setSlot('palmRear',hand.rear);
    setSlot('fingersFront',hand.front);
    socket.position.set(...hand.socket);
    socket.rotation=hand.angle||0;
    setSlot('weapon',{texture:weapon.texture,pivot:weapon.grip,scale:weapon.scale||[1,1],rotation:weapon.rotation||0});
    if(pose) setPose(pose);
  }
  function clearGrip(){for(const n of ['weapon','palmRear','fingersFront'])setSlot(n,null);}
  function setHelmet(asset,{closed=false}={}) {
    setSlot('helmet',asset);
    slots.get('head').visible=!(asset&&closed);
  }
  return {root,setSlot,setPose,setGrip,clearGrip,setHelmet,destroy(){root.destroy({children:true,texture:false,textureSource:false});}};
}
