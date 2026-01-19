/**
 * 剪贴板操作模块
 * 使用 Windows API (user32.dll, kernel32.dll, shell32.dll, gdiplus.dll) 直接实现
 */

const koffi = require('koffi');
const fs = require('fs');
const path = require('path');

// 加载 DLL
const user32 = koffi.load('user32.dll');
const kernel32 = koffi.load('kernel32.dll');
const shell32 = koffi.load('shell32.dll');
const ole32 = koffi.load('ole32.dll');

// 剪贴板格式
const CF_TEXT = 1;
const CF_BITMAP = 2;
const CF_UNICODETEXT = 13;
const CF_HDROP = 15;  // 文件列表格式
const CF_DIB = 8;     // 设备无关位图

// 全局内存标志
const GMEM_MOVEABLE = 0x0002;
const GMEM_ZEROINIT = 0x0040;
const GHND = GMEM_MOVEABLE | GMEM_ZEROINIT;

// 定义 Windows API
const OpenClipboard = user32.func('OpenClipboard', 'bool', ['void*']);
const CloseClipboard = user32.func('CloseClipboard', 'bool', []);
const EmptyClipboard = user32.func('EmptyClipboard', 'bool', []);
const SetClipboardData = user32.func('SetClipboardData', 'void*', ['uint', 'void*']);
const GetClipboardData = user32.func('GetClipboardData', 'void*', ['uint']);
const IsClipboardFormatAvailable = user32.func('IsClipboardFormatAvailable', 'bool', ['uint']);

const GlobalAlloc = kernel32.func('GlobalAlloc', 'void*', ['uint', 'size_t']);
const GlobalLock = kernel32.func('GlobalLock', 'void*', ['void*']);
const GlobalUnlock = kernel32.func('GlobalUnlock', 'bool', ['void*']);
const GlobalSize = kernel32.func('GlobalSize', 'size_t', ['void*']);
const GlobalFree = kernel32.func('GlobalFree', 'void*', ['void*']);

// RtlMoveMemory for copying memory
const RtlMoveMemory = kernel32.func('RtlMoveMemory', 'void', ['void*', 'void*', 'size_t']);

// DragQueryFileW for reading file list
const DragQueryFileW = shell32.func('DragQueryFileW', 'uint', ['void*', 'uint', 'str16', 'uint']);

// DROPFILES 结构体定义
const DROPFILES = koffi.struct('DROPFILES', {
  pFiles: 'uint32',      // 文件列表的偏移量
  pt_x: 'int32',         // 鼠标位置 X
  pt_y: 'int32',         // 鼠标位置 Y
  fNC: 'int32',          // 是否在非客户区
  fWide: 'int32'         // 是否使用 Unicode (1 = Unicode, 0 = ANSI)
});

/**
 * 读取剪贴板文本
 * @returns {string|null} 剪贴板文本，失败返回 null
 */
function getText() {
  // 尝试多次打开剪贴板（可能被其他程序占用）
  let retries = 3;
  while (retries > 0) {
    if (OpenClipboard(null)) {
      break;
    }
    retries--;
    if (retries > 0) {
      // 等待 10ms 后重试
      const start = Date.now();
      while (Date.now() - start < 10) {}
    }
  }
  
  if (retries === 0) {
    return null;
  }

  try {
    // 优先尝试 Unicode 文本
    if (IsClipboardFormatAvailable(CF_UNICODETEXT)) {
      const hData = GetClipboardData(CF_UNICODETEXT);
      if (!hData) {
        return null;
      }

      const pData = GlobalLock(hData);
      if (!pData) {
        return null;
      }

      try {
        // 读取 Unicode 字符串
        const size = GlobalSize(hData);
        
        // 创建 buffer 并从内存复制
        const buffer = Buffer.alloc(size);
        RtlMoveMemory(buffer, pData, size);
        
        // 转换为字符串，移除 null 终止符
        const text = buffer.toString('utf16le').replace(/\0.*$/, '');
        return text;
      } finally {
        GlobalUnlock(hData);
      }
    }

    return null;
  } finally {
    CloseClipboard();
  }
}

/**
 * 写入文本到剪贴板
 * @param {string} text - 要写入的文本
 * @returns {boolean} 是否成功
 */
function setText(text) {
  if (typeof text !== 'string') {
    throw new TypeError('text must be a string');
  }

  // 尝试多次打开剪贴板（可能被其他程序占用）
  let retries = 3;
  while (retries > 0) {
    if (OpenClipboard(null)) {
      break;
    }
    retries--;
    if (retries > 0) {
      // 等待 10ms 后重试
      const start = Date.now();
      while (Date.now() - start < 10) {}
    }
  }
  
  if (retries === 0) {
    return false;
  }

  try {
    if (!EmptyClipboard()) {
      return false;
    }

    // 转换为 UTF-16LE Buffer (包含 null 终止符)
    const buffer = Buffer.from(text + '\0', 'utf16le');
    const byteLength = buffer.length;
    
    // 分配全局内存
    const hMem = GlobalAlloc(GHND, byteLength);
    if (!hMem) {
      return false;
    }

    // 锁定内存并复制文本
    const pMem = GlobalLock(hMem);
    if (!pMem) {
      GlobalFree(hMem);
      return false;
    }

    try {
      // 将 buffer 复制到全局内存
      RtlMoveMemory(pMem, buffer, byteLength);
    } finally {
      GlobalUnlock(hMem);
    }

    // 设置剪贴板数据
    const result = SetClipboardData(CF_UNICODETEXT, hMem);
    if (!result) {
      GlobalFree(hMem);
      return false;
    }
    
    // 注意：成功后不要释放 hMem，剪贴板会接管所有权
    return true;
  } finally {
    CloseClipboard();
  }
}

/**
 * 清空剪贴板
 * @returns {boolean} 是否成功
 */
function clear() {
  if (!OpenClipboard(null)) {
    return false;
  }

  try {
    return EmptyClipboard();
  } finally {
    CloseClipboard();
  }
}

/**
 * 检查剪贴板是否有文本
 * @returns {boolean}
 */
function hasText() {
  return IsClipboardFormatAvailable(CF_UNICODETEXT) || 
         IsClipboardFormatAvailable(CF_TEXT);
}

/**
 * 检查剪贴板是否有文件
 * @returns {boolean}
 */
function hasFiles() {
  return IsClipboardFormatAvailable(CF_HDROP);
}

/**
 * 获取剪贴板内容类型
 * @returns {string} 'text', 'files', 'image', 'empty'
 */
function getType() {
  if (hasFiles()) {
    return 'files';
  }
  if (hasImage()) {
    return 'image';
  }
  if (hasText()) {
    return 'text';
  }
  return 'empty';
}

/**
 * 检查剪贴板是否有图片
 * @returns {boolean}
 */
function hasImage() {
  return IsClipboardFormatAvailable(CF_DIB) || 
         IsClipboardFormatAvailable(CF_BITMAP);
}

// ========== 文件操作（使用 Windows API）==========

/**
 * 复制文件到剪贴板
 * @param {string|string[]} filePaths - 文件路径或路径数组
 * @returns {boolean}
 */
function setFiles(filePaths) {
  try {
    const paths = Array.isArray(filePaths) ? filePaths : [filePaths];
    
    // 验证所有文件是否存在并转换为绝对路径
    const absolutePaths = [];
    for (const filePath of paths) {
      const absPath = path.resolve(filePath);
      if (!fs.existsSync(absPath)) {
        throw new Error(`File not found: ${absPath}`);
      }
      absolutePaths.push(absPath);
    }

    // 尝试打开剪贴板
    let retries = 3;
    while (retries > 0) {
      if (OpenClipboard(null)) {
        break;
      }
      retries--;
      if (retries > 0) {
        const start = Date.now();
        while (Date.now() - start < 10) {}
      }
    }
    
    if (retries === 0) {
      return false;
    }

    try {
      if (!EmptyClipboard()) {
        return false;
      }

      // 构建文件列表字符串（每个路径以 null 结尾，最后双 null 结尾）
      let fileListStr = '';
      for (const filePath of absolutePaths) {
        fileListStr += filePath + '\0';
      }
      fileListStr += '\0'; // 双 null 结尾

      // 转换为 UTF-16LE buffer
      const fileListBuffer = Buffer.from(fileListStr, 'utf16le');
      
      // 计算需要的内存大小：DROPFILES 结构 + 文件列表
      const dropFilesSize = 20; // sizeof(DROPFILES)
      const totalSize = dropFilesSize + fileListBuffer.length;

      // 分配全局内存
      const hMem = GlobalAlloc(GHND, totalSize);
      if (!hMem) {
        return false;
      }

      const pMem = GlobalLock(hMem);
      if (!pMem) {
        GlobalFree(hMem);
        return false;
      }

      try {
        // 创建 DROPFILES 结构
        const dropFiles = Buffer.alloc(dropFilesSize);
        dropFiles.writeUInt32LE(dropFilesSize, 0);  // pFiles: 文件列表偏移
        dropFiles.writeInt32LE(0, 4);               // pt.x
        dropFiles.writeInt32LE(0, 8);               // pt.y
        dropFiles.writeInt32LE(0, 12);              // fNC
        dropFiles.writeInt32LE(1, 16);              // fWide: 1 = Unicode

        // 合并 DROPFILES 和文件列表
        const fullData = Buffer.concat([dropFiles, fileListBuffer]);
        
        // 复制完整数据到全局内存
        RtlMoveMemory(pMem, fullData, fullData.length);
      } finally {
        GlobalUnlock(hMem);
      }

      // 设置剪贴板数据
      const result = SetClipboardData(CF_HDROP, hMem);
      if (!result) {
        GlobalFree(hMem);
        return false;
      }

      return true;
    } finally {
      CloseClipboard();
    }
  } catch (error) {
    console.error('Failed to set clipboard files:', error.message);
    return false;
  }
}

/**
 * 获取剪贴板中的文件列表
 * @returns {string[]|null}
 */
function getFiles() {
  // 尝试打开剪贴板
  let retries = 3;
  while (retries > 0) {
    if (OpenClipboard(null)) {
      break;
    }
    retries--;
    if (retries > 0) {
      const start = Date.now();
      while (Date.now() - start < 10) {}
    }
  }
  
  if (retries === 0) {
    return null;
  }

  try {
    if (!IsClipboardFormatAvailable(CF_HDROP)) {
      return null;
    }

    const hDrop = GetClipboardData(CF_HDROP);
    if (!hDrop) {
      return null;
    }

    // 获取文件数量（传入 0xFFFFFFFF）
    const fileCount = DragQueryFileW(hDrop, 0xFFFFFFFF, null, 0);
    if (fileCount === 0) {
      return null;
    }

    const files = [];
    for (let i = 0; i < fileCount; i++) {
      // 获取文件路径长度
      const length = DragQueryFileW(hDrop, i, null, 0);
      if (length === 0) {
        continue;
      }

      // 获取文件路径
      const buffer = Buffer.alloc((length + 1) * 2); // Unicode 字符
      DragQueryFileW(hDrop, i, buffer, length + 1);
      
      const filePath = buffer.toString('utf16le').replace(/\0.*$/, '');
      if (filePath) {
        files.push(filePath);
      }
    }

    return files.length > 0 ? files : null;
  } catch (error) {
    console.error('Failed to get clipboard files:', error.message);
    return null;
  } finally {
    CloseClipboard();
  }
}

// ========== 图片操作（使用 Windows API + GDI）==========

// 加载 GDI32
const gdi32 = koffi.load('gdi32.dll');

// GDI 函数
const CreateCompatibleDC = gdi32.func('CreateCompatibleDC', 'void*', ['void*']);
const DeleteDC = gdi32.func('DeleteDC', 'bool', ['void*']);
const DeleteObject = gdi32.func('DeleteObject', 'bool', ['void*']);
const SelectObject = gdi32.func('SelectObject', 'void*', ['void*', 'void*']);
const GetDIBits = gdi32.func('GetDIBits', 'int', ['void*', 'void*', 'uint', 'uint', 'void*', 'void*', 'uint']);
const CreateDIBSection = gdi32.func('CreateDIBSection', 'void*', ['void*', 'void*', 'uint', 'void*', 'void*', 'uint']);

// BITMAPINFOHEADER 结构（用于剪贴板）
const BITMAPINFOHEADER_CLIP = koffi.struct('BITMAPINFOHEADER_CLIP', {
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

const BI_RGB = 0;
const DIB_RGB_COLORS = 0;

/**
 * 复制图片到剪贴板（从 BMP 文件）
 * @param {string} imagePath - 图片文件路径（仅支持 BMP）
 * @returns {boolean}
 */
function setImage(imagePath) {
  try {
    const absPath = path.resolve(imagePath);
    if (!fs.existsSync(absPath)) {
      throw new Error(`Image file not found: ${absPath}`);
    }

    // 读取 BMP 文件
    const bmpData = fs.readFileSync(absPath);
    
    // 验证 BMP 文件头
    if (bmpData[0] !== 0x42 || bmpData[1] !== 0x4D) { // 'BM'
      throw new Error('Only BMP format is supported');
    }

    // 读取 BMP 文件头信息
    const fileHeaderSize = 14;
    const dibHeaderOffset = fileHeaderSize;
    const dibHeaderSize = bmpData.readUInt32LE(dibHeaderOffset);
    const pixelDataOffset = bmpData.readUInt32LE(10);

    // DIB 数据 = BITMAPINFOHEADER + 调色板（如果有）+ 像素数据
    const dibSize = bmpData.length - fileHeaderSize;
    const dibData = bmpData.slice(fileHeaderSize);

    // 尝试打开剪贴板
    let retries = 3;
    while (retries > 0) {
      if (OpenClipboard(null)) {
        break;
      }
      retries--;
      if (retries > 0) {
        const start = Date.now();
        while (Date.now() - start < 10) {}
      }
    }
    
    if (retries === 0) {
      return false;
    }

    try {
      if (!EmptyClipboard()) {
        return false;
      }

      // 分配全局内存
      const hMem = GlobalAlloc(GHND, dibSize);
      if (!hMem) {
        return false;
      }

      const pMem = GlobalLock(hMem);
      if (!pMem) {
        GlobalFree(hMem);
        return false;
      }

      try {
        // 复制 DIB 数据到全局内存
        RtlMoveMemory(pMem, dibData, dibSize);
      } finally {
        GlobalUnlock(hMem);
      }

      // 设置剪贴板数据
      const result = SetClipboardData(CF_DIB, hMem);
      if (!result) {
        GlobalFree(hMem);
        return false;
      }

      return true;
    } finally {
      CloseClipboard();
    }
  } catch (error) {
    console.error('Failed to set clipboard image:', error.message);
    return false;
  }
}

/**
 * 获取剪贴板中的图片（保存为 BMP 文件）
 * @param {string} outputPath - 输出文件路径
 * @returns {boolean}
 */
function getImage(outputPath) {
  // 尝试打开剪贴板
  let retries = 3;
  while (retries > 0) {
    if (OpenClipboard(null)) {
      break;
    }
    retries--;
    if (retries > 0) {
      const start = Date.now();
      while (Date.now() - start < 10) {}
    }
  }
  
  if (retries === 0) {
    return false;
  }

  try {
    if (!IsClipboardFormatAvailable(CF_DIB)) {
      return false;
    }

    const hDib = GetClipboardData(CF_DIB);
    if (!hDib) {
      return false;
    }

    const pDib = GlobalLock(hDib);
    if (!pDib) {
      return false;
    }

    try {
      const dibSize = GlobalSize(hDib);
      
      // 读取 DIB 数据
      const dibData = Buffer.alloc(dibSize);
      RtlMoveMemory(dibData, pDib, dibSize);

      // 读取 BITMAPINFOHEADER
      const headerSize = dibData.readUInt32LE(0);
      const width = dibData.readInt32LE(4);
      const height = Math.abs(dibData.readInt32LE(8));
      const bitCount = dibData.readUInt16LE(14);

      // 计算像素数据大小
      const rowSize = Math.floor((bitCount * width + 31) / 32) * 4;
      const pixelDataSize = rowSize * height;

      // 构建 BMP 文件头
      const fileHeaderSize = 14;
      const fileSize = fileHeaderSize + dibSize;
      const fileHeader = Buffer.alloc(fileHeaderSize);
      
      fileHeader.write('BM', 0);                          // 签名
      fileHeader.writeUInt32LE(fileSize, 2);              // 文件大小
      fileHeader.writeUInt32LE(0, 6);                     // 保留
      fileHeader.writeUInt32LE(fileHeaderSize + headerSize, 10); // 像素数据偏移

      // 写入 BMP 文件
      const bmpData = Buffer.concat([fileHeader, dibData]);
      fs.writeFileSync(outputPath, bmpData);

      return true;
    } finally {
      GlobalUnlock(hDib);
    }
  } catch (error) {
    console.error('Failed to get clipboard image:', error.message);
    return false;
  } finally {
    CloseClipboard();
  }
}

module.exports = {
  // 文本操作（Windows API）
  getText,
  setText,
  hasText,
  
  // 文件操作（Windows API）
  setFiles,
  getFiles,
  hasFiles,
  
  // 图片操作（Windows API）
  setImage,
  getImage,
  hasImage,
  
  // 通用操作
  clear,
  getType
};
