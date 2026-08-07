const fs = require('fs');
const path = require('path');

const glbPath = path.join(__dirname, '../../public/models/tesla_cybertruck.glb');
const buffer = fs.readFileSync(glbPath);

const jsonChunkLength = buffer.readUInt32LE(12);
const jsonBuffer = buffer.subarray(20, 20 + jsonChunkLength);
const gltf = JSON.parse(jsonBuffer.toString('utf8'));

let totalTriangles = 0;
let totalVertices = 0;

if (gltf.meshes) {
  gltf.meshes.forEach((mesh) => {
    mesh.primitives.forEach((primitive) => {
      if (primitive.indices !== undefined && gltf.accessors[primitive.indices]) {
        const count = gltf.accessors[primitive.indices].count;
        totalTriangles += count / 3;
      }
      if (primitive.attributes.POSITION !== undefined && gltf.accessors[primitive.attributes.POSITION]) {
        const count = gltf.accessors[primitive.attributes.POSITION].count;
        totalVertices += count;
      }
    });
  });
}

console.log('=== ORIGINAL GLB ANALYSIS ===');
console.log('File Size:', (buffer.length / (1024 * 1024)).toFixed(2), 'MB');
console.log('Total Triangles:', Math.round(totalTriangles).toLocaleString());
console.log('Total Vertices:', Math.round(totalVertices).toLocaleString());
console.log('Nodes Count:', gltf.nodes ? gltf.nodes.length : 0);
console.log('Meshes Count:', gltf.meshes ? gltf.meshes.length : 0);
console.log('Materials Count:', gltf.materials ? gltf.materials.length : 0);
console.log('Textures Count:', gltf.textures ? gltf.textures.length : 0);
console.log('Images Count:', gltf.images ? gltf.images.length : 0);
console.log('Animations Count:', gltf.animations ? gltf.animations.length : 0);
