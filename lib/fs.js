/**
 * 极简文件系统操作模块
 * 提供直观、链式的文件和目录操作 API
 */

const fs = require('fs');
const path = require('path');

// ========== 文件操作 ==========

/**
 * 读取文件
 * @param {string} p - 文件路径
 * @returns {string} 文件内容
 */
function read(p) {
  return fs.readFileSync(p, 'utf8');
}

/**
 * 写入文件（覆盖）
 * @param {string} p - 文件路径
 * @param {string} content - 内容
 */
function write(p, content) {
  const dir = path.dirname(p);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(p, content, 'utf8');
}

/**
 * 追加文件
 * @param {string} p - 文件路径
 * @param {string} content - 内容
 */
function append(p, content) {
  fs.appendFileSync(p, content, 'utf8');
}

/**
 * 删除文件
 * @param {string} p - 文件路径
 */
function del(p) {
  if (fs.existsSync(p)) {
    fs.unlinkSync(p);
  }
}

/**
 * 复制文件
 * @param {string} src - 源路径
 * @param {string} dest - 目标路径
 */
function copy(src, dest) {
  const dir = path.dirname(dest);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.copyFileSync(src, dest);
}

/**
 * 移动文件
 * @param {string} src - 源路径
 * @param {string} dest - 目标路径
 */
function move(src, dest) {
  copy(src, dest);
  del(src);
}

/**
 * 检查路径是否存在
 * @param {string} p - 路径
 * @returns {boolean}
 */
function exists(p) {
  return fs.existsSync(p);
}

// ========== JSON 操作 ==========

/**
 * 读取 JSON 文件
 * @param {string} p - 文件路径
 * @returns {Object}
 */
function json(p) {
  return JSON.parse(read(p));
}

/**
 * 写入 JSON 文件
 * @param {string} p - 文件路径
 * @param {Object} data - 数据
 * @param {boolean} pretty - 是否格式化（默认 true）
 */
function saveJson(p, data, pretty = true) {
  const content = pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data);
  write(p, content);
}

// ========== 目录操作 ==========

/**
 * 列出目录内容
 * @param {string} p - 目录路径
 * @returns {string[]} 文件名数组
 */
function ls(p) {
  if (!exists(p)) return [];
  return fs.readdirSync(p);
}

/**
 * 列出目录内容（完整路径）
 * @param {string} p - 目录路径
 * @returns {string[]} 完整路径数组
 */
function lsPath(p) {
  return ls(p).map(name => path.join(p, name));
}

/**
 * 列出目录内容（带详细信息）
 * @param {string} p - 目录路径
 * @returns {Object[]} 文件信息数组
 */
function lsInfo(p) {
  return ls(p).map(name => {
    const fullPath = path.join(p, name);
    const stats = fs.statSync(fullPath);
    return {
      name,
      path: fullPath,
      size: stats.size,
      isFile: stats.isFile(),
      isDir: stats.isDirectory(),
      modified: stats.mtime,
      created: stats.birthtime
    };
  });
}

/**
 * 递归列出所有文件
 * @param {string} p - 目录路径
 * @param {Object} options - 选项
 * @returns {string[]} 文件路径数组
 */
function tree(p, options = {}) {
  const results = [];
  const { dirs = false, filter = null } = options;
  
  function walk(dir) {
    const items = ls(dir);
    
    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stats = fs.statSync(fullPath);
      
      if (stats.isDirectory()) {
        if (dirs) results.push(fullPath);
        walk(fullPath);
      } else {
        if (!filter || filter(fullPath)) {
          results.push(fullPath);
        }
      }
    }
  }
  
  if (exists(p)) walk(p);
  return results;
}

/**
 * 创建目录
 * @param {string} p - 目录路径
 */
function mkdir(p) {
  if (!exists(p)) {
    fs.mkdirSync(p, { recursive: true });
  }
}

/**
 * 删除目录（递归）
 * @param {string} p - 目录路径
 */
function rmdir(p) {
  if (exists(p)) {
    fs.rmSync(p, { recursive: true, force: true });
  }
}

// ========== 路径操作 ==========

/**
 * 获取文件信息
 * @param {string} p - 路径
 * @returns {Object}
 */
function info(p) {
  if (!exists(p)) return null;
  
  const stats = fs.statSync(p);
  return {
    path: p,
    name: path.basename(p),
    ext: path.extname(p),
    dir: path.dirname(p),
    size: stats.size,
    isFile: stats.isFile(),
    isDir: stats.isDirectory(),
    modified: stats.mtime,
    created: stats.birthtime
  };
}

/**
 * 检查是否为文件
 * @param {string} p - 路径
 * @returns {boolean}
 */
function isFile(p) {
  return exists(p) && fs.statSync(p).isFile();
}

/**
 * 检查是否为目录
 * @param {string} p - 路径
 * @returns {boolean}
 */
function isDir(p) {
  return exists(p) && fs.statSync(p).isDirectory();
}

/**
 * 获取文件大小
 * @param {string} p - 文件路径
 * @returns {number} 字节数
 */
function size(p) {
  return exists(p) ? fs.statSync(p).size : 0;
}

/**
 * 格式化文件大小
 * @param {number} bytes - 字节数
 * @returns {string} 格式化后的大小
 */
function formatSize(bytes) {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let size = bytes;
  let i = 0;
  
  while (size >= 1024 && i < units.length - 1) {
    size /= 1024;
    i++;
  }
  
  return `${size.toFixed(2)} ${units[i]}`;
}

// ========== 搜索和过滤 ==========

/**
 * 搜索文件
 * @param {string} p - 目录路径
 * @param {string|RegExp} pattern - 搜索模式
 * @returns {string[]} 匹配的文件路径
 */
function find(p, pattern) {
  const regex = typeof pattern === 'string' ? new RegExp(pattern) : pattern;
  return tree(p, {
    filter: (file) => regex.test(path.basename(file))
  });
}

/**
 * 按扩展名过滤
 * @param {string} p - 目录路径
 * @param {string} ext - 扩展名（如 '.js' 或 'js'）
 * @returns {string[]} 匹配的文件路径
 */
function findByExt(p, ext) {
  const extension = ext.startsWith('.') ? ext : `.${ext}`;
  return tree(p, {
    filter: (file) => path.extname(file) === extension
  });
}

// ========== 路径工具 ==========

/**
 * 连接路径
 * @param {...string} paths - 路径片段
 * @returns {string}
 */
function join(...paths) {
  return path.join(...paths);
}

/**
 * 解析为绝对路径
 * @param {string} p - 路径
 * @returns {string}
 */
function abs(p) {
  return path.resolve(p);
}

/**
 * 获取文件名
 * @param {string} p - 路径
 * @param {boolean} withExt - 是否包含扩展名（默认 true）
 * @returns {string}
 */
function name(p, withExt = true) {
  return withExt ? path.basename(p) : path.basename(p, path.extname(p));
}

/**
 * 获取扩展名
 * @param {string} p - 路径
 * @returns {string}
 */
function ext(p) {
  return path.extname(p);
}

/**
 * 获取目录路径
 * @param {string} p - 路径
 * @returns {string}
 */
function dir(p) {
  return path.dirname(p);
}

// ========== 链式 API ==========

/**
 * 创建文件操作链
 * @param {string} p - 路径
 * @returns {Object} 链式 API
 */
function $(p) {
  return {
    // 读写
    read: () => read(p),
    write: (content) => { write(p, content); return $(p); },
    append: (content) => { append(p, content); return $(p); },
    del: () => { del(p); return $(p); },
    
    // 复制移动
    copy: (dest) => { copy(p, dest); return $(dest); },
    move: (dest) => { move(p, dest); return $(dest); },
    
    // JSON
    json: () => json(p),
    saveJson: (data, pretty) => { saveJson(p, data, pretty); return $(p); },
    
    // 目录
    ls: () => ls(p),
    lsPath: () => lsPath(p),
    lsInfo: () => lsInfo(p),
    tree: (options) => tree(p, options),
    mkdir: () => { mkdir(p); return $(p); },
    rmdir: () => { rmdir(p); return $(p); },
    
    // 信息
    exists: () => exists(p),
    info: () => info(p),
    isFile: () => isFile(p),
    isDir: () => isDir(p),
    size: () => size(p),
    formatSize: () => formatSize(size(p)),
    
    // 搜索
    find: (pattern) => find(p, pattern),
    findByExt: (extension) => findByExt(p, extension),
    
    // 路径
    name: (withExt) => name(p, withExt),
    ext: () => ext(p),
    dir: () => dir(p),
    abs: () => abs(p),
    join: (...paths) => $(join(p, ...paths)),
    
    // 获取原始路径
    path: p
  };
}

module.exports = {
  // 文件操作
  read,
  write,
  append,
  del,
  copy,
  move,
  exists,
  
  // JSON
  json,
  saveJson,
  
  // 目录
  ls,
  lsPath,
  lsInfo,
  tree,
  mkdir,
  rmdir,
  
  // 信息
  info,
  isFile,
  isDir,
  size,
  formatSize,
  
  // 搜索
  find,
  findByExt,
  
  // 路径
  join,
  abs,
  name,
  ext,
  dir,
  
  // 链式 API
  $
};
