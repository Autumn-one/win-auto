/**
 * 注册表操作模块
 * 使用 Windows API (advapi32.dll) 实现
 */

const koffi = require('koffi');

// 加载 DLL
const advapi32 = koffi.load('advapi32.dll');

// 注册表根键
const HKEY_CLASSES_ROOT = 0x80000000;
const HKEY_CURRENT_USER = 0x80000001;
const HKEY_LOCAL_MACHINE = 0x80000002;
const HKEY_USERS = 0x80000003;
const HKEY_CURRENT_CONFIG = 0x80000005;

// 访问权限
const KEY_READ = 0x20019;
const KEY_WRITE = 0x20006;
const KEY_ALL_ACCESS = 0xF003F;

// 数据类型
const REG_SZ = 1;           // 字符串
const REG_EXPAND_SZ = 2;    // 可扩展字符串
const REG_BINARY = 3;       // 二进制
const REG_DWORD = 4;        // 32位数字
const REG_QWORD = 11;       // 64位数字

// 定义 Windows API
const RegOpenKeyExW = advapi32.func('RegOpenKeyExW', 'int32', ['void*', 'str16', 'uint32', 'uint32', 'void**']);
const RegCloseKey = advapi32.func('RegCloseKey', 'int32', ['void*']);
const RegQueryValueExW = advapi32.func('RegQueryValueExW', 'int32', ['void*', 'str16', 'void*', 'uint32*', 'void*', 'uint32*']);
const RegSetValueExW = advapi32.func('RegSetValueExW', 'int32', ['void*', 'str16', 'uint32', 'uint32', 'void*', 'uint32']);
const RegDeleteValueW = advapi32.func('RegDeleteValueW', 'int32', ['void*', 'str16']);
const RegCreateKeyExW = advapi32.func('RegCreateKeyExW', 'int32', ['void*', 'str16', 'uint32', 'void*', 'uint32', 'uint32', 'void*', 'void**', 'uint32*']);
const RegDeleteKeyW = advapi32.func('RegDeleteKeyW', 'int32', ['void*', 'str16']);
const RegEnumValueW = advapi32.func('RegEnumValueW', 'int32', ['void*', 'uint32', 'str16', 'uint32*', 'void*', 'uint32*', 'void*', 'uint32*']);

const ERROR_SUCCESS = 0;

// 根键映射
const ROOT_KEYS = {
  'HKEY_CLASSES_ROOT': HKEY_CLASSES_ROOT,
  'HKCR': HKEY_CLASSES_ROOT,
  'HKEY_CURRENT_USER': HKEY_CURRENT_USER,
  'HKCU': HKEY_CURRENT_USER,
  'HKEY_LOCAL_MACHINE': HKEY_LOCAL_MACHINE,
  'HKLM': HKEY_LOCAL_MACHINE,
  'HKEY_USERS': HKEY_USERS,
  'HKU': HKEY_USERS,
  'HKEY_CURRENT_CONFIG': HKEY_CURRENT_CONFIG,
  'HKCC': HKEY_CURRENT_CONFIG
};

/**
 * 解析注册表路径
 * @param {string} path - 注册表路径，如 "HKCU\\Software\\MyApp"
 * @returns {Object} { rootKey, subKey }
 */
function parsePath(path) {
  const parts = path.split('\\');
  const rootKeyName = parts[0];
  const subKey = parts.slice(1).join('\\');
  
  const rootKey = ROOT_KEYS[rootKeyName];
  if (!rootKey) {
    throw new Error(`Invalid root key: ${rootKeyName}`);
  }
  
  return { rootKey, subKey };
}

/**
 * 读取注册表值
 * @param {string} path - 注册表路径
 * @param {string} name - 值名称
 * @returns {any} 值
 */
function read(path, name) {
  const { rootKey, subKey } = parsePath(path);
  const hKeyPtr = Buffer.alloc(8);
  
  // 打开键
  let result = RegOpenKeyExW(rootKey, subKey, 0, KEY_READ, hKeyPtr);
  if (result !== ERROR_SUCCESS) {
    return null;
  }
  
  const hKey = hKeyPtr.readBigUInt64LE(0);
  
  try {
    // 查询值大小和类型
    const typePtr = Buffer.alloc(4);
    const sizePtr = Buffer.alloc(4);
    
    result = RegQueryValueExW(hKey, name, null, typePtr, null, sizePtr);
    if (result !== ERROR_SUCCESS) {
      return null;
    }
    
    const type = typePtr.readUInt32LE(0);
    const size = sizePtr.readUInt32LE(0);
    
    // 读取值
    const dataBuffer = Buffer.alloc(size);
    result = RegQueryValueExW(hKey, name, null, typePtr, dataBuffer, sizePtr);
    if (result !== ERROR_SUCCESS) {
      return null;
    }
    
    // 根据类型解析数据
    switch (type) {
      case REG_SZ:
      case REG_EXPAND_SZ:
        return dataBuffer.toString('utf16le').replace(/\0.*$/, '');
      case REG_DWORD:
        return dataBuffer.readUInt32LE(0);
      case REG_QWORD:
        return Number(dataBuffer.readBigUInt64LE(0));
      case REG_BINARY:
        return dataBuffer.slice(0, size);
      default:
        return dataBuffer.slice(0, size);
    }
  } finally {
    RegCloseKey(hKey);
  }
}

/**
 * 写入注册表值
 * @param {string} path - 注册表路径
 * @param {string} name - 值名称
 * @param {any} value - 值
 * @param {string} type - 类型：'string', 'dword', 'qword', 'binary'
 * @returns {boolean} 是否成功
 */
function write(path, name, value, type = 'string') {
  const { rootKey, subKey } = parsePath(path);
  const hKeyPtr = Buffer.alloc(8);
  const dispositionPtr = Buffer.alloc(4);
  
  // 创建或打开键
  let result = RegCreateKeyExW(rootKey, subKey, 0, null, 0, KEY_WRITE, null, hKeyPtr, dispositionPtr);
  if (result !== ERROR_SUCCESS) {
    return false;
  }
  
  const hKey = hKeyPtr.readBigUInt64LE(0);
  
  try {
    let dataBuffer;
    let regType;
    
    // 根据类型准备数据
    switch (type.toLowerCase()) {
      case 'string':
        regType = REG_SZ;
        dataBuffer = Buffer.from(value + '\0', 'utf16le');
        break;
      case 'dword':
        regType = REG_DWORD;
        dataBuffer = Buffer.alloc(4);
        dataBuffer.writeUInt32LE(Number(value), 0);
        break;
      case 'qword':
        regType = REG_QWORD;
        dataBuffer = Buffer.alloc(8);
        dataBuffer.writeBigUInt64LE(BigInt(value), 0);
        break;
      case 'binary':
        regType = REG_BINARY;
        dataBuffer = Buffer.isBuffer(value) ? value : Buffer.from(value);
        break;
      default:
        throw new Error(`Unknown type: ${type}`);
    }
    
    result = RegSetValueExW(hKey, name, 0, regType, dataBuffer, dataBuffer.length);
    return result === ERROR_SUCCESS;
  } finally {
    RegCloseKey(hKey);
  }
}

/**
 * 删除注册表值
 * @param {string} path - 注册表路径
 * @param {string} name - 值名称
 * @returns {boolean} 是否成功
 */
function deleteValue(path, name) {
  const { rootKey, subKey } = parsePath(path);
  const hKeyPtr = Buffer.alloc(8);
  
  let result = RegOpenKeyExW(rootKey, subKey, 0, KEY_WRITE, hKeyPtr);
  if (result !== ERROR_SUCCESS) {
    return false;
  }
  
  const hKey = hKeyPtr.readBigUInt64LE(0);
  
  try {
    result = RegDeleteValueW(hKey, name);
    return result === ERROR_SUCCESS;
  } finally {
    RegCloseKey(hKey);
  }
}

/**
 * 删除注册表键
 * @param {string} path - 注册表路径
 * @returns {boolean} 是否成功
 */
function deleteKey(path) {
  const { rootKey, subKey } = parsePath(path);
  const result = RegDeleteKeyW(rootKey, subKey);
  return result === ERROR_SUCCESS;
}

/**
 * 检查键是否存在
 * @param {string} path - 注册表路径
 * @returns {boolean}
 */
function exists(path) {
  const { rootKey, subKey } = parsePath(path);
  const hKeyPtr = Buffer.alloc(8);
  
  const result = RegOpenKeyExW(rootKey, subKey, 0, KEY_READ, hKeyPtr);
  if (result === ERROR_SUCCESS) {
    const hKey = hKeyPtr.readBigUInt64LE(0);
    RegCloseKey(hKey);
    return true;
  }
  
  return false;
}

/**
 * 列出键下的所有值
 * @param {string} path - 注册表路径
 * @returns {Object[]} 值列表
 */
function listValues(path) {
  const { rootKey, subKey } = parsePath(path);
  const hKeyPtr = Buffer.alloc(8);
  
  let result = RegOpenKeyExW(rootKey, subKey, 0, KEY_READ, hKeyPtr);
  if (result !== ERROR_SUCCESS) {
    return [];
  }
  
  const hKey = hKeyPtr.readBigUInt64LE(0);
  const values = [];
  
  try {
    let index = 0;
    while (true) {
      const nameBuffer = Buffer.alloc(512);
      const nameLenPtr = Buffer.alloc(4);
      nameLenPtr.writeUInt32LE(256, 0);
      
      const typePtr = Buffer.alloc(4);
      const sizePtr = Buffer.alloc(4);
      
      result = RegEnumValueW(hKey, index, nameBuffer, nameLenPtr, null, typePtr, null, sizePtr);
      
      if (result !== ERROR_SUCCESS) {
        break;
      }
      
      const nameLen = nameLenPtr.readUInt32LE(0);
      const name = nameBuffer.toString('utf16le', 0, nameLen * 2);
      const type = typePtr.readUInt32LE(0);
      
      values.push({
        name,
        type: getTypeName(type)
      });
      
      index++;
    }
  } finally {
    RegCloseKey(hKey);
  }
  
  return values;
}

/**
 * 获取类型名称
 */
function getTypeName(type) {
  switch (type) {
    case REG_SZ: return 'string';
    case REG_EXPAND_SZ: return 'expand_string';
    case REG_BINARY: return 'binary';
    case REG_DWORD: return 'dword';
    case REG_QWORD: return 'qword';
    default: return 'unknown';
  }
}

module.exports = {
  read,
  write,
  deleteValue,
  deleteKey,
  exists,
  listValues,
  
  // 常量
  HKEY_CLASSES_ROOT,
  HKEY_CURRENT_USER,
  HKEY_LOCAL_MACHINE,
  HKEY_USERS,
  HKEY_CURRENT_CONFIG
};
