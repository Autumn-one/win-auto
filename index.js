/**
 * win-auto - Simple Windows automation library for Node.js
 * 
 * @example
 * const { mouse, keyboard, window, screen, listener } = require('win-auto');
 * 
 * // 鼠标操作
 * mouse.move(100, 200);
 * mouse.click('left');
 * 
 * // 键盘操作
 * await keyboard.type('Hello World');
 * await keyboard.hotkey('ctrl', 'c');
 * 
 * // 窗口操作
 * const win = window.find('记事本');
 * if (win) {
 *   win.activate();
 *   win.resize(800, 600);
 * }
 * 
 * // 屏幕信息
 * const { width, height } = screen.size();
 * 
 * // 事件监听
 * listener.keyboard.on((event) => {
 *   console.log('键盘事件:', event);
 *   if (event.key === 'escape') {
 *     return false; // 阻止 ESC 键
 *   }
 * });
 * 
 * listener.mouse.on((event) => {
 *   console.log('鼠标事件:', event);
 * });
 */

const mouse = require('./lib/mouse');
const keyboard = require('./lib/keyboard');
const window = require('./lib/window');
const screen = require('./lib/screen');
const listener = require('./lib/hook');
const clipboard = require('./lib/clipboard');
const screenshot = require('./lib/screenshot');
const process = require('./lib/process');
const system = require('./lib/system');
const utils = require('./lib/utils');
const recorder = require('./lib/recorder');
const webview = require('./lib/webview');
const notification = require('./lib/notification');
const file = require('./lib/file');
const audio = require('./lib/audio');
const fs = require('./lib/fs');
const registry = require('./lib/registry');
const env = require('./lib/env');
const power = require('./lib/power');
const shortcut = require('./lib/shortcut');
const cli = require('./lib/cli');
const service = require('./lib/service');
const scheduler = require('./lib/scheduler');
const zip = require('./lib/zip');
const crypto = require('./lib/crypto');
const printer = require('./lib/printer');
const monitor = require('./lib/monitor');
const clipboardHistory = require('./lib/clipboardHistory');

module.exports = {
  mouse,
  keyboard,
  window,
  screen,
  listener,
  clipboard,
  screenshot,
  process,
  system,
  utils,
  recorder,
  webview,
  notification,
  file,
  audio,
  fs,
  registry,
  env,
  power,
  shortcut,
  cli,
  service,
  scheduler,
  zip,
  crypto,
  printer,
  monitor,
  clipboardHistory
};
