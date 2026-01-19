/**
 * 实用工具模块
 * 包含颜色拾取、延迟、等待等工具函数
 */

const koffi = require('koffi');
const user32Module = require('./user32');

// 加载 DLL
const user32 = koffi.load('user32.dll');
const gdi32 = koffi.load('gdi32.dll');

// Windows API
const GetDC = user32.func('GetDC', 'void*', ['void*']);
const ReleaseDC = user32.func('ReleaseDC', 'int', ['void*', 'void*']);
const GetPixel = gdi32.func('GetPixel', 'uint32', ['void*', 'int', 'int']);
const GetCursorPos = user32.func('GetCursorPos', 'bool', [koffi.out(koffi.pointer(user32Module.POINT))]);

/**
 * 延迟函数
 * @param {number} ms - 延迟毫秒数
 * @returns {Promise<void>}
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 获取指定位置的像素颜色
 * @param {number} x - X 坐标
 * @param {number} y - Y 坐标
 * @returns {Object|null} { r, g, b, hex }
 */
function getPixelColor(x, y) {
  const dc = GetDC(null);
  if (!dc) return null;

  try {
    const color = GetPixel(dc, x, y);
    
    // 解析颜色值 (BGR 格式)
    const r = color & 0xFF;
    const g = (color >> 8) & 0xFF;
    const b = (color >> 16) & 0xFF;

    const hex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;

    return { r, g, b, hex };
  } finally {
    ReleaseDC(null, dc);
  }
}

/**
 * 获取鼠标当前位置的颜色
 * @returns {Object|null} { r, g, b, hex }
 */
function getColorAtCursor() {
  const pos = { x: 0, y: 0 };
  if (!GetCursorPos(pos)) {
    return null;
  }
  return getPixelColor(pos.x, pos.y);
}

/**
 * 比较两个颜色是否相似
 * @param {Object} color1 - 颜色1 { r, g, b }
 * @param {Object} color2 - 颜色2 { r, g, b }
 * @param {number} tolerance - 容差 (0-255)
 * @returns {boolean}
 */
function colorMatch(color1, color2, tolerance = 10) {
  return Math.abs(color1.r - color2.r) <= tolerance &&
         Math.abs(color1.g - color2.g) <= tolerance &&
         Math.abs(color1.b - color2.b) <= tolerance;
}

/**
 * 等待指定位置出现指定颜色
 * @param {number} x - X 坐标
 * @param {number} y - Y 坐标
 * @param {Object} color - 目标颜色 { r, g, b }
 * @param {Object} options - 选项 { timeout, interval, tolerance }
 * @returns {Promise<boolean>}
 */
async function waitForColor(x, y, color, options = {}) {
  const timeout = options.timeout || 10000;
  const interval = options.interval || 100;
  const tolerance = options.tolerance || 10;

  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    const currentColor = getPixelColor(x, y);
    if (currentColor && colorMatch(currentColor, color, tolerance)) {
      return true;
    }
    await sleep(interval);
  }

  return false;
}

/**
 * 等待条件满足
 * @param {Function} condition - 条件函数，返回 true 表示满足
 * @param {Object} options - 选项 { timeout, interval }
 * @returns {Promise<boolean>}
 */
async function waitFor(condition, options = {}) {
  const timeout = options.timeout || 10000;
  const interval = options.interval || 100;

  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    if (await condition()) {
      return true;
    }
    await sleep(interval);
  }

  return false;
}

/**
 * 重试执行函数
 * @param {Function} fn - 要执行的函数
 * @param {Object} options - 选项 { retries, delay }
 * @returns {Promise<any>}
 */
async function retry(fn, options = {}) {
  const retries = options.retries || 3;
  const delay = options.delay || 1000;

  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === retries - 1) {
        throw error;
      }
      await sleep(delay);
    }
  }
}

/**
 * 生成随机延迟
 * @param {number} min - 最小延迟（毫秒）
 * @param {number} max - 最大延迟（毫秒）
 * @returns {Promise<void>}
 */
async function randomSleep(min, max) {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  return sleep(delay);
}

/**
 * 计算两点之间的距离
 * @param {Object} point1 - 点1 { x, y }
 * @param {Object} point2 - 点2 { x, y }
 * @returns {number}
 */
function distance(point1, point2) {
  const dx = point2.x - point1.x;
  const dy = point2.y - point1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * 检查点是否在矩形内
 * @param {Object} point - 点 { x, y }
 * @param {Object} rect - 矩形 { x, y, width, height }
 * @returns {boolean}
 */
function pointInRect(point, rect) {
  return point.x >= rect.x &&
         point.x <= rect.x + rect.width &&
         point.y >= rect.y &&
         point.y <= rect.y + rect.height;
}

/**
 * 生成随机坐标（在指定范围内）
 * @param {Object} rect - 范围 { x, y, width, height }
 * @returns {Object} { x, y }
 */
function randomPoint(rect) {
  return {
    x: rect.x + Math.floor(Math.random() * rect.width),
    y: rect.y + Math.floor(Math.random() * rect.height)
  };
}

/**
 * 颜色转换：十六进制转 RGB
 * @param {string} hex - 十六进制颜色 (#RRGGBB)
 * @returns {Object} { r, g, b }
 */
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

/**
 * 颜色转换：RGB 转十六进制
 * @param {number} r - 红色 (0-255)
 * @param {number} g - 绿色 (0-255)
 * @param {number} b - 蓝色 (0-255)
 * @returns {string}
 */
function rgbToHex(r, g, b) {
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

module.exports = {
  sleep,
  getPixelColor,
  getColorAtCursor,
  colorMatch,
  waitForColor,
  waitFor,
  retry,
  randomSleep,
  distance,
  pointInRect,
  randomPoint,
  hexToRgb,
  rgbToHex
};
