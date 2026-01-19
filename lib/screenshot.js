/**
 * 屏幕截图模块
 * 支持全屏、区域、窗口截图
 */

const koffi = require('koffi');
const fs = require('fs');
const path = require('path');

// 加载 DLL
const user32 = koffi.load('user32.dll');
const gdi32 = koffi.load('gdi32.dll');

// 定义常量
const SRCCOPY = 0x00CC0020;
const DIB_RGB_COLORS = 0;
const BI_RGB = 0;

// 定义结构体
const BITMAPINFOHEADER = koffi.struct('BITMAPINFOHEADER', {
  biSize: 'uint32',
  biWidth: 'int32',
  biHeight: 'int32',
  biPlanes: 'uint16',
  biBitCount: 'uint16',
  biCompression: 'uint32',
  biSizeImage: 'uint32',
  biXPelsPerMeter: 'int32',
  biYPelsPerMeter: 'int32',
  biClrUsed: 'uint32',
  biClrImportant: 'uint32'
});

const BITMAPINFO = koffi.struct('BITMAPINFO', {
  bmiHeader: BITMAPINFOHEADER,
  bmiColors: koffi.array('uint32', 1)
});

// Windows API
const GetDC = user32.func('GetDC', 'void*', ['void*']);
const ReleaseDC = user32.func('ReleaseDC', 'int', ['void*', 'void*']);
const CreateCompatibleDC = gdi32.func('CreateCompatibleDC', 'void*', ['void*']);
const CreateCompatibleBitmap = gdi32.func('CreateCompatibleBitmap', 'void*', ['void*', 'int', 'int']);
const SelectObject = gdi32.func('SelectObject', 'void*', ['void*', 'void*']);
const BitBlt = gdi32.func('BitBlt', 'bool', ['void*', 'int', 'int', 'int', 'int', 'void*', 'int', 'int', 'uint32']);
const GetDIBits = gdi32.func('GetDIBits', 'int', ['void*', 'void*', 'uint', 'uint', 'void*', BITMAPINFO, 'uint']);
const DeleteObject = gdi32.func('DeleteObject', 'bool', ['void*']);
const DeleteDC = gdi32.func('DeleteDC', 'bool', ['void*']);
const GetSystemMetrics = user32.func('GetSystemMetrics', 'int', ['int']);

const SM_CXSCREEN = 0;
const SM_CYSCREEN = 1;

/**
 * 截取屏幕区域
 * @param {number} x - 起始 X 坐标
 * @param {number} y - 起始 Y 坐标
 * @param {number} width - 宽度
 * @param {number} height - 高度
 * @returns {Buffer|null} 图像数据 (RGBA 格式)
 */
function captureRegion(x, y, width, height) {
  const screenDC = GetDC(null);
  if (!screenDC) return null;

  const memDC = CreateCompatibleDC(screenDC);
  if (!memDC) {
    ReleaseDC(null, screenDC);
    return null;
  }

  const bitmap = CreateCompatibleBitmap(screenDC, width, height);
  if (!bitmap) {
    DeleteDC(memDC);
    ReleaseDC(null, screenDC);
    return null;
  }

  const oldBitmap = SelectObject(memDC, bitmap);
  
  // 复制屏幕内容到内存 DC
  BitBlt(memDC, 0, 0, width, height, screenDC, x, y, SRCCOPY);

  // 准备 BITMAPINFO
  const bi = {
    bmiHeader: {
      biSize: 40,
      biWidth: width,
      biHeight: -height, // 负值表示从上到下
      biPlanes: 1,
      biBitCount: 32,
      biCompression: BI_RGB,
      biSizeImage: 0,
      biXPelsPerMeter: 0,
      biYPelsPerMeter: 0,
      biClrUsed: 0,
      biClrImportant: 0
    },
    bmiColors: [0]
  };

  // 计算图像大小
  const imageSize = width * height * 4;
  const buffer = Buffer.alloc(imageSize);

  // 获取位图数据
  const result = GetDIBits(memDC, bitmap, 0, height, buffer, bi, DIB_RGB_COLORS);

  // 清理资源
  SelectObject(memDC, oldBitmap);
  DeleteObject(bitmap);
  DeleteDC(memDC);
  ReleaseDC(null, screenDC);

  if (result === 0) {
    return null;
  }

  // 转换 BGRA 到 RGBA
  for (let i = 0; i < buffer.length; i += 4) {
    const b = buffer[i];
    const r = buffer[i + 2];
    buffer[i] = r;
    buffer[i + 2] = b;
  }

  return buffer;
}

/**
 * 全屏截图
 * @returns {Object|null} { width, height, data: Buffer }
 */
function captureScreen() {
  const width = GetSystemMetrics(SM_CXSCREEN);
  const height = GetSystemMetrics(SM_CYSCREEN);
  
  const data = captureRegion(0, 0, width, height);
  if (!data) return null;

  return { width, height, data };
}

/**
 * 保存截图为 BMP 文件
 * @param {Buffer} imageData - 图像数据
 * @param {number} width - 宽度
 * @param {number} height - 高度
 * @param {string} filename - 文件名
 */
function saveBMP(imageData, width, height, filename) {
  const fileHeaderSize = 14;
  const infoHeaderSize = 40;
  const imageSize = width * height * 4;
  const fileSize = fileHeaderSize + infoHeaderSize + imageSize;

  const buffer = Buffer.alloc(fileSize);
  let offset = 0;

  // BMP 文件头
  buffer.write('BM', offset); offset += 2;
  buffer.writeUInt32LE(fileSize, offset); offset += 4;
  buffer.writeUInt32LE(0, offset); offset += 4; // 保留字段
  buffer.writeUInt32LE(fileHeaderSize + infoHeaderSize, offset); offset += 4;

  // BMP 信息头
  buffer.writeUInt32LE(infoHeaderSize, offset); offset += 4;
  buffer.writeInt32LE(width, offset); offset += 4;
  buffer.writeInt32LE(height, offset); offset += 4;
  buffer.writeUInt16LE(1, offset); offset += 2; // planes
  buffer.writeUInt16LE(32, offset); offset += 2; // bit count
  buffer.writeUInt32LE(BI_RGB, offset); offset += 4;
  buffer.writeUInt32LE(imageSize, offset); offset += 4;
  buffer.writeInt32LE(0, offset); offset += 4; // X pixels per meter
  buffer.writeInt32LE(0, offset); offset += 4; // Y pixels per meter
  buffer.writeUInt32LE(0, offset); offset += 4; // colors used
  buffer.writeUInt32LE(0, offset); offset += 4; // important colors

  // 图像数据
  imageData.copy(buffer, offset);

  fs.writeFileSync(filename, buffer);
}

/**
 * 保存截图为 PNG 文件（需要 sharp 库）
 * @param {Buffer} imageData - 图像数据
 * @param {number} width - 宽度
 * @param {number} height - 高度
 * @param {string} filename - 文件名
 */
async function savePNG(imageData, width, height, filename) {
  try {
    const sharp = require('sharp');
    await sharp(imageData, {
      raw: {
        width,
        height,
        channels: 4
      }
    })
    .png()
    .toFile(filename);
  } catch (error) {
    // 如果没有 sharp，回退到 BMP
    console.warn('sharp not installed, saving as BMP instead');
    saveBMP(imageData, width, height, filename.replace(/\.png$/i, '.bmp'));
  }
}

/**
 * 截图并保存
 * @param {string} filename - 文件名
 * @param {Object} options - 选项 { x, y, width, height }
 */
async function capture(filename, options = {}) {
  let imageData, width, height;

  if (options.x !== undefined && options.y !== undefined && 
      options.width !== undefined && options.height !== undefined) {
    // 区域截图
    width = options.width;
    height = options.height;
    imageData = captureRegion(options.x, options.y, width, height);
  } else {
    // 全屏截图
    const screen = captureScreen();
    if (!screen) return false;
    width = screen.width;
    height = screen.height;
    imageData = screen.data;
  }

  if (!imageData) return false;

  const ext = path.extname(filename).toLowerCase();
  if (ext === '.png') {
    await savePNG(imageData, width, height, filename);
  } else {
    saveBMP(imageData, width, height, filename);
  }

  return true;
}

module.exports = {
  captureScreen,
  captureRegion,
  capture,
  saveBMP,
  savePNG
};
