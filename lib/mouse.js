/**
 * 鼠标控制模块
 */

const user32 = require('./user32');

/**
 * 获取当前鼠标位置
 * @returns {{x: number, y: number}} 鼠标坐标
 */
function position() {
  const point = {};
  const result = user32.GetCursorPos(point);
  if (!result) {
    throw new Error('Failed to get cursor position');
  }
  return { x: point.x, y: point.y };
}

/**
 * 移动鼠标到指定位置
 * @param {number} x - X 坐标
 * @param {number} y - Y 坐标
 */
function move(x, y) {
  const result = user32.SetCursorPos(Math.round(x), Math.round(y));
  if (!result) {
    throw new Error(`Failed to move cursor to (${x}, ${y})`);
  }
}

/**
 * 平滑移动鼠标
 * @param {number} x - 目标 X 坐标
 * @param {number} y - 目标 Y 坐标
 * @param {number} duration - 移动时长（毫秒），默认 500ms
 */
async function moveTo(x, y, duration = 500) {
  const start = position();
  const startTime = Date.now();
  const endTime = startTime + duration;
  
  return new Promise((resolve) => {
    const interval = setInterval(() => {
      const now = Date.now();
      if (now >= endTime) {
        clearInterval(interval);
        move(x, y);
        resolve();
        return;
      }
      
      const progress = (now - startTime) / duration;
      const currentX = start.x + (x - start.x) * progress;
      const currentY = start.y + (y - start.y) * progress;
      move(currentX, currentY);
    }, 10);
  });
}

/**
 * 鼠标点击
 * @param {string} button - 按钮类型: 'left', 'right', 'middle'
 * @param {number} x - X 坐标（可选）
 * @param {number} y - Y 坐标（可选）
 */
function click(button = 'left', x = null, y = null) {
  if (x !== null && y !== null) {
    move(x, y);
  }
  
  let downFlag, upFlag;
  switch (button.toLowerCase()) {
    case 'left':
      downFlag = user32.MOUSEEVENTF_LEFTDOWN;
      upFlag = user32.MOUSEEVENTF_LEFTUP;
      break;
    case 'right':
      downFlag = user32.MOUSEEVENTF_RIGHTDOWN;
      upFlag = user32.MOUSEEVENTF_RIGHTUP;
      break;
    case 'middle':
      downFlag = user32.MOUSEEVENTF_MIDDLEDOWN;
      upFlag = user32.MOUSEEVENTF_MIDDLEUP;
      break;
    default:
      throw new Error(`Unknown button: ${button}`);
  }
  
  user32.mouse_event(downFlag, 0, 0, 0, 0);
  user32.mouse_event(upFlag, 0, 0, 0, 0);
}

/**
 * 鼠标双击
 * @param {string} button - 按钮类型: 'left', 'right', 'middle'
 * @param {number} x - X 坐标（可选）
 * @param {number} y - Y 坐标（可选）
 */
function doubleClick(button = 'left', x = null, y = null) {
  click(button, x, y);
  setTimeout(() => click(button), 50);
}

/**
 * 鼠标按下
 * @param {string} button - 按钮类型: 'left', 'right', 'middle'
 */
function down(button = 'left') {
  let downFlag;
  switch (button.toLowerCase()) {
    case 'left':
      downFlag = user32.MOUSEEVENTF_LEFTDOWN;
      break;
    case 'right':
      downFlag = user32.MOUSEEVENTF_RIGHTDOWN;
      break;
    case 'middle':
      downFlag = user32.MOUSEEVENTF_MIDDLEDOWN;
      break;
    default:
      throw new Error(`Unknown button: ${button}`);
  }
  
  user32.mouse_event(downFlag, 0, 0, 0, 0);
}

/**
 * 鼠标释放
 * @param {string} button - 按钮类型: 'left', 'right', 'middle'
 */
function up(button = 'left') {
  let upFlag;
  switch (button.toLowerCase()) {
    case 'left':
      upFlag = user32.MOUSEEVENTF_LEFTUP;
      break;
    case 'right':
      upFlag = user32.MOUSEEVENTF_RIGHTUP;
      break;
    case 'middle':
      upFlag = user32.MOUSEEVENTF_MIDDLEUP;
      break;
    default:
      throw new Error(`Unknown button: ${button}`);
  }
  
  user32.mouse_event(upFlag, 0, 0, 0, 0);
}

/**
 * 鼠标拖拽
 * @param {number} x - 目标 X 坐标
 * @param {number} y - 目标 Y 坐标
 * @param {string} button - 按钮类型: 'left', 'right', 'middle'
 * @param {number} duration - 拖拽时长（毫秒），默认 500ms
 */
async function drag(x, y, button = 'left', duration = 500) {
  down(button);
  await moveTo(x, y, duration);
  up(button);
}

/**
 * 鼠标滚轮滚动
 * @param {number} clicks - 滚动量，正数向上，负数向下
 */
function scroll(clicks) {
  const WHEEL_DELTA = 120;
  user32.mouse_event(user32.MOUSEEVENTF_WHEEL, 0, 0, clicks * WHEEL_DELTA, 0);
}

module.exports = {
  position,
  move,
  moveTo,
  click,
  doubleClick,
  down,
  up,
  drag,
  scroll
};
