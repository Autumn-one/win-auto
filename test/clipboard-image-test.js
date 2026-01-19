/**
 * 剪贴板图片测试
 */

const { clipboard } = require('..');
const fs = require('fs');
const path = require('path');

// 创建一个简单的 BMP 文件（10x10 红色图片）
function createTestBMP(filePath) {
  const width = 10;
  const height = 10;
  const bitCount = 24; // 24-bit RGB
  
  // 计算行大小（必须是 4 的倍数）
  const rowSize = Math.floor((bitCount * width + 31) / 32) * 4;
  const pixelDataSize = rowSize * height;
  
  // BMP 文件头（14 字节）
  const fileHeader = Buffer.alloc(14);
  fileHeader.write('BM', 0);                                    // 签名
  fileHeader.writeUInt32LE(14 + 40 + pixelDataSize, 2);        // 文件大小
  fileHeader.writeUInt32LE(0, 6);                              // 保留
  fileHeader.writeUInt32LE(14 + 40, 10);                       // 像素数据偏移
  
  // BITMAPINFOHEADER（40 字节）
  const infoHeader = Buffer.alloc(40);
  infoHeader.writeUInt32LE(40, 0);                             // 头大小
  infoHeader.writeInt32LE(width, 4);                           // 宽度
  infoHeader.writeInt32LE(height, 8);                          // 高度
  infoHeader.writeUInt16LE(1, 12);                             // 平面数
  infoHeader.writeUInt16LE(bitCount, 14);                      // 位深度
  infoHeader.writeUInt32LE(0, 16);                             // 压缩方式（BI_RGB）
  infoHeader.writeUInt32LE(pixelDataSize, 20);                 // 图像大小
  infoHeader.writeInt32LE(0, 24);                              // X 分辨率
  infoHeader.writeInt32LE(0, 28);                              // Y 分辨率
  infoHeader.writeUInt32LE(0, 32);                             // 颜色数
  infoHeader.writeUInt32LE(0, 36);                             // 重要颜色数
  
  // 像素数据（红色：BGR = 0x0000FF）
  const pixelData = Buffer.alloc(pixelDataSize);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = y * rowSize + x * 3;
      pixelData[offset] = 0;      // B
      pixelData[offset + 1] = 0;  // G
      pixelData[offset + 2] = 255; // R
    }
  }
  
  // 合并所有部分
  const bmpData = Buffer.concat([fileHeader, infoHeader, pixelData]);
  fs.writeFileSync(filePath, bmpData);
}

async function test() {
  console.log('=== 剪贴板图片测试 ===\n');

  const testImagePath = path.join(__dirname, 'test-image.bmp');
  const outputImagePath = path.join(__dirname, 'output-image.bmp');

  try {
    // 创建测试图片
    console.log('1. 创建测试 BMP 图片...');
    createTestBMP(testImagePath);
    console.log(`   ✅ 已创建: ${testImagePath}\n`);

    // 复制图片到剪贴板
    console.log('2. 复制图片到剪贴板...');
    const setResult = clipboard.setImage(testImagePath);
    console.log(`   ${setResult ? '✅' : '❌'} 复制结果: ${setResult}\n`);

    if (setResult) {
      // 等待一下
      await new Promise(resolve => setTimeout(resolve, 100));

      // 检查剪贴板类型
      console.log('3. 检查剪贴板内容类型...');
      const hasImg = clipboard.hasImage();
      const type = clipboard.getType();
      console.log(`   ${hasImg ? '✅' : '❌'} 有图片: ${hasImg}`);
      console.log(`   内容类型: ${type}\n`);

      // 读取图片
      console.log('4. 从剪贴板读取图片...');
      const getResult = clipboard.getImage(outputImagePath);
      console.log(`   ${getResult ? '✅' : '❌'} 读取结果: ${getResult}`);

      if (getResult && fs.existsSync(outputImagePath)) {
        const stats = fs.statSync(outputImagePath);
        console.log(`   ✅ 输出文件大小: ${stats.size} 字节\n`);
      }
    }

    // 清理
    console.log('5. 清理测试文件...');
    if (fs.existsSync(testImagePath)) {
      fs.unlinkSync(testImagePath);
      console.log('   ✅ 已删除测试图片');
    }
    if (fs.existsSync(outputImagePath)) {
      fs.unlinkSync(outputImagePath);
      console.log('   ✅ 已删除输出图片');
    }

    console.log('\n测试完成！');
  } catch (error) {
    console.error('错误:', error);
  }
}

test();
