/**
 * 环境变量操作模块
 * 使用 Windows API 和注册表实现
 */

const koffi = require('koffi');
const registry = require('./registry');

// 加载 DLL
const kernel32 = koffi.load('kernel32.dll');
const user32 = koffi.load('user32.dll');

// 定义 Windows API
const GetEnvironmentVariableW = kernel32.func('GetEnvironmentVariableW', 'uint32', ['str16', 'str16', 'uint32']);
const SetEnvironmentVariableW = kernel32.func('SetEnvironmentVariableW', 'bool', ['str16', 'str16']);

// SendMessage for broadcasting environment change
const SendMessageTimeoutW = user32.func('SendMessageTimeoutW', 'int', ['void*', 'uint32', 'void*', 'str16', 'uint32', 'uint32', 'void*']);

const HWND_BROADCAST = 0xFFFF;
const WM_SETTINGCHANGE = 0x001A;
const SMTO_ABORTIFHUNG = 0x0002;

// 注册表路径
const USER_ENV_PATH = 'HKCU\\Environment';
const SYSTEM_ENV_PATH = 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Environment';

/**
 * 获取环境变量
 * @param {string} name - 变量名
 * @param {Object} options - 选项
 * @returns {string|null}
 */
function get(name, options = {}) {
  const { user = false, system = false } = options;
  
  // 如果指定了 user 或 system，从注册表读取
  if (user) {
    return registry.read(USER_ENV_PATH, name);
  }
  
  if (system) {
    return registry.read(SYSTEM_ENV_PATH, name);
  }
  
  // 否则从当前进程环境读取
  const buffer = Buffer.alloc(32768);
  const length = GetEnvironmentVariableW(name, buffer, 16384);
  
  if (length === 0) {
    return null;
  }
  
  return buffer.toString('utf16le', 0, length * 2);
}

/**
 * 设置环境变量
 * @param {string} name - 变量名
 * @param {string} value - 值
 * @param {Object} options - 选项
 * @returns {boolean}
 */
function set(name, value, options = {}) {
  const { user = false, system = false, broadcast = true } = options;
  
  // 设置到注册表（持久化）
  if (user || system) {
    const path = user ? USER_ENV_PATH : SYSTEM_ENV_PATH;
    const success = registry.write(path, name, value, 'string');
    
    if (success && broadcast) {
      // 广播环境变量更改
      broadcastChange();
    }
    
    return success;
  }
  
  // 设置到当前进程
  return SetEnvironmentVariableW(name, value);
}

/**
 * 删除环境变量
 * @param {string} name - 变量名
 * @param {Object} options - 选项
 * @returns {boolean}
 */
function del(name, options = {}) {
  const { user = false, system = false, broadcast = true } = options;
  
  // 从注册表删除
  if (user || system) {
    const path = user ? USER_ENV_PATH : SYSTEM_ENV_PATH;
    const success = registry.deleteValue(path, name);
    
    if (success && broadcast) {
      broadcastChange();
    }
    
    return success;
  }
  
  // 从当前进程删除
  return SetEnvironmentVariableW(name, null);
}

/**
 * 追加到环境变量（用于 PATH 等）
 * @param {string} name - 变量名
 * @param {string} value - 要追加的值
 * @param {Object} options - 选项
 * @returns {boolean}
 */
function append(name, value, options = {}) {
  const { separator = ';', user = false, system = false } = options;
  
  const current = get(name, { user, system }) || '';
  const values = current.split(separator).filter(v => v);
  
  // 检查是否已存在
  if (values.includes(value)) {
    return true;
  }
  
  values.push(value);
  const newValue = values.join(separator);
  
  return set(name, newValue, { user, system });
}

/**
 * 从环境变量中移除值（用于 PATH 等）
 * @param {string} name - 变量名
 * @param {string} value - 要移除的值
 * @param {Object} options - 选项
 * @returns {boolean}
 */
function remove(name, value, options = {}) {
  const { separator = ';', user = false, system = false } = options;
  
  const current = get(name, { user, system }) || '';
  const values = current.split(separator).filter(v => v && v !== value);
  const newValue = values.join(separator);
  
  return set(name, newValue, { user, system });
}

/**
 * 检查环境变量是否存在
 * @param {string} name - 变量名
 * @param {Object} options - 选项
 * @returns {boolean}
 */
function exists(name, options = {}) {
  return get(name, options) !== null;
}

/**
 * 列出所有环境变量
 * @param {Object} options - 选项
 * @returns {Object}
 */
function list(options = {}) {
  const { user = false, system = false } = options;
  
  if (user) {
    const values = registry.listValues(USER_ENV_PATH);
    const result = {};
    values.forEach(v => {
      result[v.name] = registry.read(USER_ENV_PATH, v.name);
    });
    return result;
  }
  
  if (system) {
    const values = registry.listValues(SYSTEM_ENV_PATH);
    const result = {};
    values.forEach(v => {
      result[v.name] = registry.read(SYSTEM_ENV_PATH, v.name);
    });
    return result;
  }
  
  // 返回当前进程的环境变量
  return process.env;
}

/**
 * 广播环境变量更改
 */
function broadcastChange() {
  try {
    const resultPtr = Buffer.alloc(8);
    SendMessageTimeoutW(
      HWND_BROADCAST,
      WM_SETTINGCHANGE,
      null,
      'Environment',
      SMTO_ABORTIFHUNG,
      5000,
      resultPtr
    );
  } catch (error) {
    // 忽略广播错误
  }
}

/**
 * 展开环境变量（如 %USERPROFILE%）
 * @param {string} str - 包含环境变量的字符串
 * @returns {string}
 */
function expand(str) {
  const ExpandEnvironmentStringsW = kernel32.func('ExpandEnvironmentStringsW', 'uint32', ['str16', 'str16', 'uint32']);
  
  const buffer = Buffer.alloc(32768);
  const length = ExpandEnvironmentStringsW(str, buffer, 16384);
  
  if (length === 0) {
    return str;
  }
  
  return buffer.toString('utf16le', 0, (length - 1) * 2);
}

module.exports = {
  get,
  set,
  del,
  append,
  remove,
  exists,
  list,
  expand
};
