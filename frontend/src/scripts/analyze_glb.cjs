const fs = require('fs');
const path = require('path');

const glbPath = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(__dirname, '../../public/models/tesla_cybertruck_optimized.glb');

const buffer = fs.readFileSync(glbPath);

// GLB header: magic (4) + version (4) + length (4) = 12
// Chunk 0: json_len (4) + json_type (4) + json_data
const jsonChunkLength = buffer.readUInt32LE(12);
const jsonBuffer = buffer.subarray(20, 20 + jsonChunkLength);

let gltf;
try {
  gltf = JSON.parse(jsonBuffer.toString('utf8'));
} catch (e) {
  console.log('NOTE: GLB may be Draco-compressed. JSON chunk is still readable.');
  gltf = JSON.parse(jsonBuffer.toString('utf8'));
}

let totalTriangles = 0;
let totalVertices = 0;

if (gltf.meshes) {
  gltf.meshes.forEach((mesh) => {
    mesh.primitives.forEach((primitive) => {
      if (primitive.indices !== undefined && gltf.accessors && gltf.accessors[primitive.indices]) {
        totalTriangles += gltf.accessors[primitive.indices].count / 3;
      }
      if (primitive.attributes && primitive.attributes.POSITION !== undefined && gltf.accessors && gltf.accessors[primitive.attributes.POSITION]) {
        totalVertices += gltf.accessors[primitive.attributes.POSITION].count;
      }
    });
  });
}

const extensions = gltf.extensionsUsed || [];

console.log('=== GLB ANALYSIS: ' + path.basename(glbPath) + ' ===');
console.log('File Size:', (buffer.length / (1024 * 1024)).toFixed(2), 'MB');
console.log('Total Triangles:', Math.round(totalTriangles).toLocaleString());
console.log('Total Vertices:', Math.round(totalVertices).toLocaleString());
console.log('Nodes Count:', gltf.nodes ? gltf.nodes.length : 0);
console.log('Meshes Count:', gltf.meshes ? gltf.meshes.length : 0);
console.log('Materials Count:', gltf.materials ? gltf.materials.length : 0);
console.log('Textures Count:', gltf.textures ? gltf.textures.length : 0);
console.log('Images Count:', gltf.images ? gltf.images.length : 0);
console.log('Animations Count:', gltf.animations ? gltf.animations.length : 0);
console.log('Extensions Used:', extensions.length ? extensions.join(', ') : 'none');
