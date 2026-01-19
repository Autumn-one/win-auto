/**
 * 窗口管理模块
 */

const koffi = require('koffi');
const user32 = require('./user32');

/**
 * 窗口类
 */
class Window {
  constructor(hwnd) {
    this.hwnd = hwnd;
  }
  
  /**
   * 获取窗口标题
   * @returns {string} 窗口标题
   */
  getTitle() {
    const length = user32.GetWindowTextLengthW(this.hwnd);
    if (length === 0) return '';
    
    const buffer = Buffer.alloc((length + 1) * 2);
    user32.GetWindowTextW(this.hwnd, buffer, length + 1);
    return buffer.toString('utf16le').replace(/\0/g, '');
  }
  
  /**
   * 获取窗口位置和大小
   * @returns {{x: number, y: number, width: number, height: number}}
   */
  getRect() {
    const rect = {};
    const result = user32.GetWindowRect(this.hwnd, rect);
    if (!result) {
      throw new Error('Failed to get window rect');
    }
    return {
      x: rect.left,
      y: rect.top,
      width: rect.right - rect.left,
      height: rect.bottom - rect.top
    };
  }
  
  /**
   * 激活窗口（置于前台）
   */
  activate() {
    const result = user32.SetForegroundWindow(this.hwnd);
    if (!result) {
      throw new Error('Failed to activate window');
    }
  }
  
  /**
   * 移动窗口
   * @param {number} x - X 坐标
   * @param {number} y - Y 坐标
   */
  move(x, y) {
    const rect = this.getRect();
    const result = user32.MoveWindow(this.hwnd, x, y, rect.width, rect.height, true);
    if (!result) {
      throw new Error('Failed to move window');
    }
  }
  
  /**
   * 调整窗口大小
   * @param {number} width - 宽度
   * @param {number} height - 高度
   */
  resize(width, height) {
    const rect = this.getRect();
    const result = user32.MoveWindow(this.hwnd, rect.x, rect.y, width, height, true);
    if (!result) {
      throw new Error('Failed to resize window');
    }
  }
  
  /**
   * 移动并调整窗口大小
   * @param {number} x - X 坐标
   * @param {number} y - Y 坐标
   * @param {number} width - 宽度
   * @param {number} height - 高度
   */
  setRect(x, y, width, height) {
    const result = user32.MoveWindow(this.hwnd, x, y, width, height, true);
    if (!result) {
      throw new Error('Failed to set window rect');
    }
  }
  
  /**
   * 最大化窗口
   */
  maximize() {
    user32.ShowWindow(this.hwnd, user32.SW_MAXIMIZE);
  }
  
  /**
   * 最小化窗口
   */
  minimize() {
    user32.ShowWindow(this.hwnd, user32.SW_MINIMIZE);
  }
  
  /**
   * 恢复窗口
   */
  restore() {
    user32.ShowWindow(this.hwnd, user32.SW_RESTORE);
  }
  
  /**
   * 隐藏窗口
   */
  hide() {
    user32.ShowWindow(this.hwnd, user32.SW_HIDE);
  }
  
  /**
   * 显示窗口
   */
  show() {
    user32.ShowWindow(this.hwnd, user32.SW_SHOW);
  }
  
  /**
   * 判断窗口是否可见
   * @returns {boolean}
   */
  isVisible() {
    return user32.IsWindowVisible(this.hwnd);
  }
}

/**
 * 查找窗口
 * @param {string} title - 窗口标题（支持部分匹配）
 * @returns {Window|null} 窗口对象，未找到返回 null
 */
function find(title) {
  const windows = getAll();
  const lowerTitle = title.toLowerCase();
  
  for (const win of windows) {
    const winTitle = win.getTitle();
    if (winTitle.toLowerCase().includes(lowerTitle)) {
      return win;
    }
  }
  
  return null;
}

/**
 * 获取所有窗口
 * @returns {Window[]} 窗口数组
 */
function getAll() {
  const windows = [];
  
  // 创建回调函数
  const callback = (hwnd, lParam) => {
    if (user32.IsWindowVisible(hwnd)) {
      const length = user32.GetWindowTextLengthW(hwnd);
      if (length > 0) {
        windows.push(new Window(hwnd));
      }
    }
    return true;
  };
  
  // 注册回调
  const enumProc = koffi.register(callback, koffi.pointer(user32.EnumWindowsCallback));
  
  try {
    user32.EnumWindows(enumProc, 0);
  } finally {
    koffi.unregister(enumProc);
  }
  
  return windows;
}

/**
 * 获取当前活动窗口
 * @returns {Window|null} 窗口对象
 */
function getActive() {
  const hwnd = user32.GetForegroundWindow();
  if (!hwnd) return null;
  return new Window(hwnd);
}

module.exports = {
  Window,
  find,
  getAll,
  getActive
};
