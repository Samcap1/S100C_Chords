import { writeFileSync } from 'fs';
import { deflateSync } from 'zlib';

function crc32(buf) {
  let crc = -1;
  for (let i = 0; i < buf.length; i++) {
    crc = crc ^ buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ -1) >>> 0;
}

function createPNG(width, height) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  
  // IHDR
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8;
  ihdrData[9] = 2;
  ihdrData[10] = 0;
  ihdrData[11] = 0;
  ihdrData[12] = 0;
  
  const ihdr = Buffer.alloc(25);
  ihdr.writeUInt32BE(13, 0);
  ihdr.write('IHDR', 4);
  ihdrData.copy(ihdr, 8);
  ihdr.writeUInt32BE(crc32(ihdr.slice(4, 21)), 21);
  
  // IDAT - создаём градиент с кругами (имитация иконки)
  const rawData = Buffer.alloc(height * (width * 3 + 1));
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = width * 0.15;
  
  for (let y = 0; y < height; y++) {
    const rowOffset = y * (width * 3 + 1);
    rawData[rowOffset] = 0;
    
    for (let x = 0; x < width; x++) {
      const offset = rowOffset + 1 + x * 3;
      
      // Градиент от #007AFF до #5856D6
      const t = (x + y) / (width + height);
      let r = Math.round(0 + t * 88);
      let g = Math.round(122 - t * 36);
      let b = Math.round(255 - t * 41);
      
      // Добавляем белые круги (точки аккордов)
      const dots = [
        { x: width * 0.35, y: height * 0.4 },
        { x: width * 0.65, y: height * 0.55 },
        { x: width * 0.35, y: height * 0.7 },
        { x: width * 0.65, y: height * 0.4 }
      ];
      
      for (const dot of dots) {
        const dist = Math.sqrt((x - dot.x) ** 2 + (y - dot.y) ** 2);
        if (dist < radius) {
          r = 255;
          g = 255;
          b = 255;
          break;
        }
      }
      
      rawData[offset] = r;
      rawData[offset + 1] = g;
      rawData[offset + 2] = b;
    }
  }
  
  const compressed = deflateSync(rawData);
  const idat = Buffer.alloc(compressed.length + 12);
  idat.writeUInt32BE(compressed.length, 0);
  idat.write('IDAT', 4);
  compressed.copy(idat, 8);
  idat.writeUInt32BE(crc32(Buffer.concat([Buffer.from('IDAT'), compressed])), compressed.length + 8);
  
  // IEND
  const iend = Buffer.from([0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130]);
  
  return Buffer.concat([signature, ihdr, idat, iend]);
}

console.log('Генерация иконок...');
writeFileSync('public/icon-192.png', createPNG(192, 192));
console.log('✓ icon-192.png создан');
writeFileSync('public/icon-512.png', createPNG(512, 512));
console.log('✓ icon-512.png создан');
