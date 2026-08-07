const fs = require('fs');
const path = require('path');

const glbPath = path.join(__dirname, '../../public/models/tesla_cybertruck_optimized.glb');
const fileStats = fs.statSync(glbPath);

console.log('=== GLB DECODER TEST ===');
console.log('Path:', glbPath);
console.log('Size:', (fileStats.size / (1024 * 1024)).toFixed(2) + ' MB');

const buffer = fs.readFileSync(glbPath);
const magic = buffer.toString('utf8', 0, 4);
const version = buffer.readUInt32LE(4);
const length = buffer.readUInt32LE(8);
const jsonChunkLength = buffer.readUInt32LE(12);
const jsonChunkType = buffer.readUInt32LE(16);

console.log('Header Magic:', magic);
console.log('Version:', version);
console.log('Length:', length, '(Matches file:', length === fileStats.size + ')');
console.log('JSON Chunk Type:', jsonChunkType === 0x4E474C4A ? 'JSON (0x4E474C4A)' : jsonChunkType);

const jsonString = buffer.toString('utf8', 20, 20 + jsonChunkLength);
const gltf = JSON.parse(jsonString);

console.log('Extensions Used:', gltf.extensionsUsed || []);
console.log('Extensions Required:', gltf.extensionsRequired || []);
console.log('Mesh Count:', gltf.meshes ? gltf.meshes.length : 0);
console.log('Material Count:', gltf.materials ? gltf.materials.length : 0);
