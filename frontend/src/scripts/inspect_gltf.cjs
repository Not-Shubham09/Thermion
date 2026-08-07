const fs = require('fs');
const path = require('path');

const gltfPath = path.join(__dirname, '../../public/models/tesla_model3/scene.gltf');
const gltfData = JSON.parse(fs.readFileSync(gltfPath, 'utf8'));

console.log('=== TESLA MODEL 3 GLTF INSPECTION ===');
console.log('Asset Generator:', gltfData.asset.generator);
console.log('Asset Version:', gltfData.asset.version);
console.log('Nodes Count:', gltfData.nodes.length);
console.log('Meshes Count:', gltfData.meshes.length);
console.log('Materials Count:', gltfData.materials.length);
console.log('Accessors Count:', gltfData.accessors.length);

let totalMeshPrimitives = 0;
gltfData.meshes.forEach(m => {
  totalMeshPrimitives += m.primitives.length;
});
console.log('Total Mesh Primitives:', totalMeshPrimitives);

// Inspect materials
const matNames = gltfData.materials.map(m => m.name || 'unnamed');
console.log('Sample Materials (First 10):', matNames.slice(0, 10));
