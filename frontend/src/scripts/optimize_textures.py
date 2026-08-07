import struct
import json
import io
import os
from PIL import Image

input_path = os.path.join(os.path.dirname(__file__), '../../public/models/tesla_cybertruck_optimized.glb')
output_path = os.path.join(os.path.dirname(__file__), '../../public/models/tesla_cybertruck_optimized.glb')

with open(input_path, 'rb') as f:
    data = f.read()

magic, version, length = struct.unpack('<4sII', data[:12])
if magic != b'glTF':
    print("Not a valid GLB file")
    exit(1)

json_len, json_type = struct.unpack('<II', data[12:20])
json_bytes = data[20:20+json_len]
gltf = json.loads(json_bytes.decode('utf-8'))

bin_offset = 20 + json_len
bin_len, bin_type = struct.unpack('<II', data[bin_offset:bin_offset+8])
bin_buffer = bytearray(data[bin_offset+8:bin_offset+8+bin_len])

images = gltf.get('images', [])
buffer_views = gltf.get('bufferViews', [])

print(f"Found {len(images)} images in GLB.")

new_bin = bytearray()
offset_map = {}

# Rebuild BIN buffer with compressed textures
new_buffer_views = []
current_offset = 0

# Copy all non-image buffer views first or process sequentially
# Store old byteLength and new byteOffset
for bv_idx, bv in enumerate(buffer_views):
    old_offset = bv['byteOffset']
    old_length = bv['byteLength']
    chunk = bin_buffer[old_offset:old_offset+old_length]

    # Check if this buffer view belongs to an image
    is_img = False
    for img_idx, img in enumerate(images):
        if img.get('bufferView') == bv_idx:
            is_img = True
            try:
                im = Image.open(io.BytesIO(chunk))
                orig_format = im.format or 'PNG'
                w, h = im.size
                
                # Resize if larger than 1024x1024
                max_size = 1024
                if w > max_size or h > max_size:
                    im.thumbnail((max_size, max_size), Image.Resampling.LANCZOS)
                
                out_io = io.BytesIO()
                if im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info):
                    im.save(out_io, format='PNG', optimize=True)
                    img['mimeType'] = 'image/png'
                else:
                    im.convert('RGB').save(out_io, format='JPEG', quality=82, optimize=True)
                    img['mimeType'] = 'image/jpeg'
                
                compressed_bytes = out_io.getvalue()
                print(f"Compressed Image #{img_idx}: {w}x{h} ({len(chunk)} bytes) -> {im.size[0]}x{im.size[1]} ({len(compressed_bytes)} bytes)")
                chunk = compressed_bytes
            except Exception as e:
                print(f"Error processing image #{img_idx}: {e}")
            break

    # Align chunk to 4-byte boundary
    pad = (4 - (len(chunk) % 4)) % 4
    padded_chunk = chunk + b'\x00' * pad

    bv['byteOffset'] = len(new_bin)
    bv['byteLength'] = len(chunk)
    new_bin.extend(padded_chunk)

# Re-encode JSON
new_json_bytes = json.dumps(gltf, separators=(',', ':')).encode('utf-8')
pad_json = (4 - (len(new_json_bytes) % 4)) % 4
new_json_bytes += b' ' * pad_json

new_json_len = len(new_json_bytes)
new_bin_len = len(new_bin)
total_len = 12 + 8 + new_json_len + 8 + new_bin_len

header = struct.pack('<4sII', b'glTF', 2, total_len)
json_chunk_hdr = struct.pack('<II', new_json_len, 0x4E4F534A)
bin_chunk_hdr = struct.pack('<II', new_bin_len, 0x00414E49)

final_glb = header + json_chunk_hdr + new_json_bytes + bin_chunk_hdr + new_bin

with open(output_path, 'wb') as f:
    f.write(final_glb)

print(f"\nFinal Optimized GLB written to {output_path}")
print(f"Original GLB Size: {len(data) / (1024*1024):.2f} MB")
print(f"Optimized GLB Size: {len(final_glb) / (1024*1024):.2f} MB")
