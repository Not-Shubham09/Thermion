const fs = require('fs');
const path = require('path');

const glbPath = path.join(__dirname, '../../public/models/tesla_cybertruck.glb');
const buffer = fs.readFileSync(glbPath);

// GLB header: magic (4 bytes), version (4 bytes), length (4 bytes)
const magic = buffer.toString('utf8', 0, 4);
if (magic !== 'glTF') {
  console.error('Invalid GLB file magic:', magic);
  process.exit(1);
}

const jsonChunkLength = buffer.readUInt32LE(12);
const jsonChunkType = buffer.readUInt32LE(16);
const jsonBuffer = buffer.subarray(20, 20 + jsonChunkLength);
const gltf = JSON.parse(jsonBuffer.toString('utf8'));

console.log('=== GLTF METADATA ===');
console.log('Asset:', gltf.asset);
console.log('Nodes Count:', gltf.nodes ? gltf.nodes.length : 0);
console.log('Meshes Count:', gltf.meshes ? gltf.meshes.length : 0);
console.log('Materials Count:', gltf.materials ? gltf.materials.length : 0);

console.log('\n=== DISCOVERED NODES & MESH NAMES ===');
if (gltf.nodes) {
  gltf.nodes.forEach((node, index) => {
    const meshName = node.mesh !== undefined && gltf.meshes[node.mesh] ? gltf.meshes[node.mesh].name : '';
    console.log(`Node #${index}: "${node.name || 'Unnamed'}" (Mesh: "${meshName}")`);
  });
}
