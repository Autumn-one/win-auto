/**
 * 键盘控制模块
 */

const user32 = require('./user32');

// 虚拟键码映射表
const VK_CODES = {
  // 字母键
  'a': 0x41, 'b': 0x42, 'c': 0x43, 'd': 0x44, 'e': 0x45, 'f': 0x46,
  'g': 0x47, 'h': 0x48, 'i': 0x49, 'j': 0x4A, 'k': 0x4B, 'l': 0x4C,
  'm': 0x4D, 'n': 0x4E, 'o': 0x4F, 'p': 0x50, 'q': 0x51, 'r': 0x52,
  's': 0x53, 't': 0x54, 'u': 0x55, 'v': 0x56, 'w': 0x57, 'x': 0x58,
  'y': 0x59, 'z': 0x5A,
  
  // 数字键
  '0': 0x30, '1': 0x31, '2': 0x32, '3': 0x33, '4': 0x34,
  '5': 0x35, '6': 0x36, '7': 0x37, '8': 0x38, '9': 0x39,
  
  // 功能键
  'f1': 0x70, 'f2': 0x71, 'f3': 0x72, 'f4': 0x73, 'f5': 0x74, 'f6': 0x75,
  'f7': 0x76, 'f8': 0x77, 'f9': 0x78, 'f10': 0x79, 'f11': 0x7A, 'f12': 0x7B,
  
  // 控制键
  'enter': 0x0D, 'return': 0x0D, 'tab': 0x09, 'space': 0x20,
  'backspace': 0x08, 'delete': 0x2E, 'del': 0x2E,
  'escape': 0x1B, 'esc': 0x1B,
  
  // 修饰键
  'shift': 0x10, 'ctrl': 0x11, 'control': 0x11, 'alt': 0x12,
  'win': 0x5B, 'windows': 0x5B, 'command': 0x5B, 'cmd': 0x5B,
  
  // 方向键
  'left': 0x25, 'up': 0x26, 'right': 0x27, 'down': 0x28,
  
  // 其他键
  'home': 0x24, 'end': 0x23, 'pageup': 0x21, 'pagedown': 0x22,
  'insert': 0x2D, 'capslock': 0x14, 'numlock': 0x90, 'scrolllock': 0x91,
  'pause': 0x13, 'printscreen': 0x2C,
  
  // 小键盘
  'numpad0': 0x60, 'numpad1': 0x61, 'numpad2': 0x62, 'numpad3': 0x63,
  'numpad4': 0x64, 'numpad5': 0x65, 'numpad6': 0x66, 'numpad7': 0x67,
  'numpad8': 0x68, 'numpad9': 0x69,
  'multiply': 0x6A, 'add': 0x6B, 'subtract': 0x6D, 'decimal': 0x6E, 'divide': 0x6F
};

/**
 * 获取虚拟键码
 * @param {string} key - 键名
 * @returns {number} 虚拟键码
 */
function getVKCode(key) {
  const lowerKey = key.toLowerCase();
  if (VK_CODES[lowerKey] !== undefined) {
    return VK_CODES[lowerKey];
  }
  
  // 对于单个字符，尝试使用 VkKeyScanW
  if (key.length === 1) {
    const vk = user32.VkKeyScanW(key.charCodeAt(0));
    if (vk !== -1) {
      return vk & 0xFF;
    }
  }
  
  throw new Error(`Unknown key: ${key}`);
}

/**
 * 按下键
 * @param {string} key - 键名
 */
function down(key) {
  const vk = getVKCode(key);
  user32.keybd_event(vk, 0, 0, 0);
}

/**
 * 释放键
 * @param {string} key - 键名
 */
function up(key) {
  const vk = getVKCode(key);
  user32.keybd_event(vk, 0, user32.KEYEVENTF_KEYUP, 0);
}

/**
 * 按键（按下并释放）
 * @param {string} key - 键名
 * @param {number} delay - 按下和释放之间的延迟（毫秒），默认 50ms
 */
async function press(key, delay = 50) {
  down(key);
  if (delay > 0) {
    await new Promise(resolve => setTimeout(resolve, delay));
  }
  up(key);
}

/**
 * 组合键（热键）
 * @param {...string} keys - 键名列表，例如 hotkey('ctrl', 'c')
 */
async function hotkey(...keys) {
  if (keys.length === 0) {
    throw new Error('At least one key is required');
  }
  
  // 按下所有键
  for (const key of keys) {
    down(key);
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  
  await new Promise(resolve => setTimeout(resolve, 50));
  
  // 释放所有键（逆序）
  for (let i = keys.length - 1; i >= 0; i--) {
    up(keys[i]);
    await new Promise(resolve => setTimeout(resolve, 10));
  }
}

/**
 * 输入文本
 * @param {string} text - 要输入的文本
 * @param {number} interval - 每个字符之间的间隔（毫秒），默认 50ms
 */
async function type(text, interval = 50) {
  for (const char of text) {
    // 对于特殊字符，可能需要 Shift
    const vk = user32.VkKeyScanW(char.charCodeAt(0));
    if (vk === -1) {
      console.warn(`Cannot type character: ${char}`);
      continue;
    }
    
    const needShift = (vk & 0x100) !== 0;
    const keyCode = vk & 0xFF;
    
    if (needShift) {
      down('shift');
      await new Promise(resolve => setTimeout(resolve, 10));
    }
    
    user32.keybd_event(keyCode, 0, 0, 0);
    await new Promise(resolve => setTimeout(resolve, 10));
    user32.keybd_event(keyCode, 0, user32.KEYEVENTF_KEYUP, 0);
    
    if (needShift) {
      await new Promise(resolve => setTimeout(resolve, 10));
      up('shift');
    }
    
    if (interval > 0) {
      await new Promise(resolve => setTimeout(resolve, interval));
    }
  }
}

/**
 * 快速输入文本（无延迟）
 * @param {string} text - 要输入的文本
 */
async function write(text) {
  return type(text, 0);
}

/**
 * 使用剪贴板输入文本（支持中文）
 * @param {string} text - 要输入的文本
 */
async function typeWithClipboard(text) {
  const clipboard = require('./clipboard');
  
  // 保存原剪贴板内容
  const originalText = clipboard.getText();
  
  try {
    // 写入新文本到剪贴板
    clipboard.setText(text);
    await new Promise(resolve => setTimeout(resolve, 50));
    
    // 粘贴
    await hotkey('ctrl', 'v');
    await new Promise(resolve => setTimeout(resolve, 100));
  } finally {
    // 恢复原剪贴板内容
    if (originalText) {
      setTimeout(() => {
        clipboard.setText(originalText);
      }, 200);
    }
  }
}

/**
 * 智能输入文本（自动选择最佳方式）
 * 对于纯英文数字使用键盘输入，对于包含中文使用剪贴板
 * @param {string} text - 要输入的文本
 * @param {number} interval - 字符间隔（仅键盘输入时有效）
 */
async function typeAuto(text, interval = 50) {
  // 检查是否包含非 ASCII 字符
  const hasNonAscii = /[^\x00-\x7F]/.test(text);
  
  if (hasNonAscii) {
    // 使用剪贴板输入
    return typeWithClipboard(text);
  } else {
    // 使用键盘输入
    return type(text, interval);
  }
}

module.exports = {
  down,
  up,
  press,
  hotkey,
  type,
  write,
  typeWithClipboard,
  typeAuto,
  VK_CODES
};
