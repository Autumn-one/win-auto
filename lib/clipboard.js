/**
 * 剪贴板操作模块
 * 支持文本的读取和写入
 */

const koffi = require('koffi');
const user32 = require('./user32');

// 加载 kernel32.dll
const kernel32 = koffi.load('kernel32.dll');

// 剪贴板格式
const CF_TEXT = 1;
const CF_UNICODETEXT = 13;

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

// 字符串操作
const lstrcpyW = kernel32.func('lstrcpyW', 'void*', ['void*', 'str16']);
const lstrlenW = kernel32.func('lstrlenW', 'int', ['str16']);

/**
 * 读取剪贴板文本
 * @returns {string|null} 剪贴板文本，失败返回 null
 */
function getText() {
  if (!OpenClipboard(null)) {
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
        const buffer = Buffer.alloc(size);
        koffi.decode(pData, buffer, 0, 'str16');
        
        // 转换为 JavaScript 字符串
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

  if (!OpenClipboard(null)) {
    return false;
  }

  try {
    if (!EmptyClipboard()) {
      return false;
    }

    // 计算需要的内存大小（Unicode 字符 + null terminator）
    const byteLength = Buffer.byteLength(text, 'utf16le') + 2;
    
    // 分配全局内存
    const hMem = GlobalAlloc(GHND, byteLength);
    if (!hMem) {
      return false;
    }

    // 锁定内存并复制文本
    const pMem = GlobalLock(hMem);
    if (!pMem) {
      return false;
    }

    try {
      lstrcpyW(pMem, text);
    } finally {
      GlobalUnlock(hMem);
    }

    // 设置剪贴板数据
    const result = SetClipboardData(CF_UNICODETEXT, hMem);
    return result !== null;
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

module.exports = {
  getText,
  setText,
  clear,
  hasText
};
