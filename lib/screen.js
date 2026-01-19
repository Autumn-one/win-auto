/**
 * 屏幕信息模块
 */

const user32 = require('./user32');

/**
 * 获取屏幕尺寸
 * @returns {{width: number, height: number}} 屏幕宽高
 */
function size() {
  const width = user32.GetSystemMetrics(user32.SM_CXSCREEN);
  const height = user32.GetSystemMetrics(user32.SM_CYSCREEN);
  return { width, height };
}

/**
 * 获取屏幕宽度
 * @returns {number} 屏幕宽度
 */
function width() {
  return user32.GetSystemMetrics(user32.SM_CXSCREEN);
}

/**
 * 获取屏幕高度
 * @returns {number} 屏幕高度
 */
function height() {
  return user32.GetSystemMetrics(user32.SM_CYSCREEN);
}

module.exports = {
  size,
  width,
  height
};
