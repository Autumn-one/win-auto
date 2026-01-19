/**
 * 电源管理模块
 * 使用 Windows API 实现
 */

const koffi = require('koffi');

// 加载 DLL
const user32 = koffi.load('user32.dll');
const powrprof = koffi.load('powrprof.dll');
const kernel32 = koffi.load('kernel32.dll');

// 定义 Windows API
const ExitWindowsEx = user32.func('ExitWindowsEx', 'bool', ['uint32', 'uint32']);
const LockWorkStation = user32.func('LockWorkStation', 'bool', []);
const SetSuspendState = powrprof.func('SetSuspendState', 'bool', ['bool', 'bool', 'bool']);
const SetThreadExecutionState = kernel32.func('SetThreadExecutionState', 'uint32', ['uint32']);

// 常量
const EWX_LOGOFF = 0;
const EWX_SHUTDOWN = 0x00000001;
const EWX_REBOOT = 0x00000002;
const EWX_FORCE = 0x00000004;
const EWX_POWEROFF = 0x00000008;

const ES_CONTINUOUS = 0x80000000;
const ES_SYSTEM_REQUIRED = 0x00000001;
const ES_DISPLAY_REQUIRED = 0x00000002;

/**
 * 关机
 * @param {boolean} force - 是否强制关机
 * @returns {boolean}
 */
function shutdown(force = false) {
  const flags = EWX_SHUTDOWN | EWX_POWEROFF | (force ? EWX_FORCE : 0);
  return ExitWindowsEx(flags, 0);
}

/**
 * 重启
 * @param {boolean} force - 是否强制重启
 * @returns {boolean}
 */
function restart(force = false) {
  const flags = EWX_REBOOT | (force ? EWX_FORCE : 0);
  return ExitWindowsEx(flags, 0);
}

/**
 * 注销
 * @param {boolean} force - 是否强制注销
 * @returns {boolean}
 */
function logoff(force = false) {
  const flags = EWX_LOGOFF | (force ? EWX_FORCE : 0);
  return ExitWindowsEx(flags, 0);
}

/**
 * 锁定工作站
 * @returns {boolean}
 */
function lock() {
  return LockWorkStation();
}

/**
 * 睡眠
 * @param {boolean} hibernate - 是否休眠（false 为睡眠）
 * @param {boolean} force - 是否强制
 * @returns {boolean}
 */
function sleep(hibernate = false, force = false) {
  return SetSuspendState(hibernate, force, false);
}

/**
 * 休眠
 * @param {boolean} force - 是否强制
 * @returns {boolean}
 */
function hibernate(force = false) {
  return sleep(true, force);
}

/**
 * 阻止系统休眠
 * @param {Object} options - 选项
 * @returns {number} 之前的状态（用于恢复）
 */
function preventSleep(options = {}) {
  const { display = true } = options;
  
  let flags = ES_CONTINUOUS | ES_SYSTEM_REQUIRED;
  if (display) {
    flags |= ES_DISPLAY_REQUIRED;
  }
  
  return SetThreadExecutionState(flags);
}

/**
 * 允许系统休眠（恢复正常）
 * @returns {number}
 */
function allowSleep() {
  return SetThreadExecutionState(ES_CONTINUOUS);
}

module.exports = {
  shutdown,
  restart,
  logoff,
  lock,
  sleep,
  hibernate,
  preventSleep,
  allowSleep
};
