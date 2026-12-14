const bundle=self.webpackChunk_1js_web_previewer.at(-1)[1];
export const T={};
bundle[24467]({},T,{r(){},d(target,map){for(const [key,get] of Object.entries(map))Object.defineProperty(target,key,{get})}});
export async function model(folder){
 const base='assets/'+folder+'/',g=await (await fetch(base+'scene.gltf')).json(),bin=await (await fetch(base+g.buffers[0].uri)).arrayBuffer();
 const types={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array};
 function attr(i){const a=g.accessors[i],v=g.bufferViews[a.bufferView],C=types[a.componentType],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],offset=(a.byteOffset||0)+(v.byteOffset||0);
 if(v.byteStride&&v.byteStride!==n*C.BYTES_PER_ELEMENT){const data=new C(a.count*n);for(let k=0;k<a.count;k++)data.set(new C(bin,offset+k*v.byteStride,n),k*n);return new T.BufferAttribute(data,n)}
 return new T.BufferAttribute(new C(bin,offset,a.count*n),n)}
 const loader=new T.TextureLoader();
 const mats=g.materials.map(m=>{const p=m.pbrMetallicRoughness||{},c=p.baseColorFactor||[1,1,1,1],mat=new T.MeshStandardMaterial({color:new T.Color(...c.slice(0,3)),roughness:.76,metalness:.08,side:T.DoubleSide,transparent:m.alphaMode==='BLEND',opacity:c[3]});if(p.baseColorTexture){const tx=loader.load(base+g.images[g.textures[p.baseColorTexture.index].source].uri);tx.flipY=false;tx.colorSpace=T.SRGBColorSpace;mat.map=tx}return mat});
 function node(i){const n=g.nodes[i],o=new T.Group();o.name=n.name||'';if(n.matrix)o.applyMatrix4(new T.Matrix4().fromArray(n.matrix));else{if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale)}
 if(n.mesh!=null)for(const p of g.meshes[n.mesh].primitives){const geo=new T.BufferGeometry();for(const [k,key] of Object.entries({POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv'}))if(p.attributes[k]!=null)geo.setAttribute(key,attr(p.attributes[k]));if(p.indices!=null)geo.setIndex(attr(p.indices));if(!geo.attributes.normal)geo.computeVertexNormals();const mesh=new T.Mesh(geo,mats[p.material]);mesh.castShadow=mesh.receiveShadow=true;o.add(mesh)}
 for(const ch of n.children||[])o.add(node(ch));return o}
 const group=new T.Group();for(const i of g.scenes[g.scene||0].nodes)group.add(node(i));return group
}
