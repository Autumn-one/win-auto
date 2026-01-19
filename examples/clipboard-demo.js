/**
 * 剪贴板功能演示
 */

const { clipboard, keyboard } = require('..');
const fs = require('fs');
const path = require('path');

async function demo() {
  console.log('=== 剪贴板演示 ===\n');

  // 1. 文本操作
  console.log('1. 文本操作');
  console.log('─────────────────────────────');
  
  const original = clipboard.getText();
  console.log('原剪贴板内容:', original || '(空)');

  clipboard.setText('Hello from win-auto! 你好，世界！');
  const text = clipboard.getText();
  console.log('当前剪贴板内容:', text);
  console.log('是否有文本:', clipboard.hasText());
  console.log('内容类型:', clipboard.getType());

  // 2. 中文支持
  console.log('\n2. 中文和 Emoji 支持');
  console.log('─────────────────────────────');
  
  clipboard.setText('这是中文测试！🎉😀🚀');
  const chineseText = clipboard.getText();
  console.log('中文内容:', chineseText);

  // 3. 文件操作
  console.log('\n3. 文件操作');
  console.log('─────────────────────────────');
  
  // 创建测试文件
  const testDir = path.join(__dirname, 'test-clipboard');
  if (!fs.existsSync(testDir)) {
    fs.mkdirSync(testDir);
  }
  
  const testFile1 = path.join(testDir, 'test1.txt');
  const testFile2 = path.join(testDir, 'test2.txt');
  fs.writeFileSync(testFile1, 'Test file 1');
  fs.writeFileSync(testFile2, 'Test file 2');
  
  console.log('复制文件到剪贴板...');
  clipboard.setFiles([testFile1, testFile2]);
  
  console.log('是否有文件:', clipboard.hasFiles());
  console.log('内容类型:', clipboard.getType());
  
  const files = clipboard.getFiles();
  console.log('剪贴板中的文件:');
  if (files) {
    files.forEach(f => console.log('  -', f));
  }
  
  // 清理测试文件
  fs.unlinkSync(testFile1);
  fs.unlinkSync(testFile2);
  fs.rmdirSync(testDir);

  // 4. 图片操作
  console.log('\n4. 图片操作（BMP 格式）');
  console.log('─────────────────────────────');
  
  // 创建一个简单的 BMP 图片
  const testImage = path.join(__dirname, 'test-image.bmp');
  createSimpleBMP(testImage, 50, 50);
  
  console.log('复制图片到剪贴板...');
  clipboard.setImage(testImage);
  
  console.log('是否有图片:', clipboard.hasImage());
  console.log('内容类型:', clipboard.getType());
  
  const outputImage = path.join(__dirname, 'output-image.bmp');
  const saved = clipboard.getImage(outputImage);
  console.log('保存图片:', saved ? '成功' : '失败');
  
  // 清理
  if (fs.existsSync(testImage)) fs.unlinkSync(testImage);
  if (fs.existsSync(outputImage)) fs.unlinkSync(outputImage);

  // 5. 清空剪贴板
  console.log('\n5. 清空剪贴板');
  console.log('─────────────────────────────');
  clipboard.clear();
  console.log('内容类型:', clipboard.getType());

  // 恢复原内容
  if (original) {
    clipboard.setText(original);
    console.log('\n已恢复原剪贴板内容');
  }

  console.log('\n演示完成！');
}

// 创建简单的 BMP 图片
function createSimpleBMP(filePath, width, height) {
  const bitCount = 24;
  const rowSize = Math.floor((bitCount * width + 31) / 32) * 4;
  const pixelDataSize = rowSize * height;
  
  const fileHeader = Buffer.alloc(14);
  fileHeader.write('BM', 0);
  fileHeader.writeUInt32LE(14 + 40 + pixelDataSize, 2);
  fileHeader.writeUInt32LE(0, 6);
  fileHeader.writeUInt32LE(14 + 40, 10);
  
  const infoHeader = Buffer.alloc(40);
  infoHeader.writeUInt32LE(40, 0);
  infoHeader.writeInt32LE(width, 4);
  infoHeader.writeInt32LE(height, 8);
  infoHeader.writeUInt16LE(1, 12);
  infoHeader.writeUInt16LE(bitCount, 14);
  infoHeader.writeUInt32LE(0, 16);
  infoHeader.writeUInt32LE(pixelDataSize, 20);
  
  const pixelData = Buffer.alloc(pixelDataSize);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = y * rowSize + x * 3;
      pixelData[offset] = Math.floor(Math.random() * 256);     // B
      pixelData[offset + 1] = Math.floor(Math.random() * 256); // G
      pixelData[offset + 2] = Math.floor(Math.random() * 256); // R
    }
  }
  
  const bmpData = Buffer.concat([fileHeader, infoHeader, pixelData]);
  fs.writeFileSync(filePath, bmpData);
}

demo().catch(console.error);
