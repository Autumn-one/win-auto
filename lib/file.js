/**
 * 文件操作模块
 * 提供便捷的文件和目录操作
 */

const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

const readFileAsync = promisify(fs.readFile);
const writeFileAsync = promisify(fs.writeFile);
const appendFileAsync = promisify(fs.appendFile);
const unlinkAsync = promisify(fs.unlink);
const readdirAsync = promisify(fs.readdir);
const statAsync = promisify(fs.stat);
const mkdirAsync = promisify(fs.mkdir);
const rmdirAsync = promisify(fs.rmdir);

/**
 * 读取文件
 * @param {string} filePath - 文件路径
 * @param {string} encoding - 编码，默认 utf8
 * @returns {Promise<string>}
 */
async function read(filePath, encoding = 'utf8') {
  return readFileAsync(filePath, encoding);
}

/**
 * 写入文件
 * @param {string} filePath - 文件路径
 * @param {string} content - 内容
 * @param {string} encoding - 编码，默认 utf8
 */
async function write(filePath, content, encoding = 'utf8') {
  // 确保目录存在
  const dir = path.dirname(filePath);
  await ensureDir(dir);
  
  return writeFileAsync(filePath, content, encoding);
}

/**
 * 追加文件
 * @param {string} filePath - 文件路径
 * @param {string} content - 内容
 * @param {string} encoding - 编码，默认 utf8
 */
async function append(filePath, content, encoding = 'utf8') {
  return appendFileAsync(filePath, content, encoding);
}

/**
 * 删除文件
 * @param {string} filePath - 文件路径
 */
async function remove(filePath) {
  return unlinkAsync(filePath);
}

/**
 * 检查文件是否存在
 * @param {string} filePath - 文件路径
 * @returns {boolean}
 */
function exists(filePath) {
  return fs.existsSync(filePath);
}

/**
 * 复制文件
 * @param {string} src - 源文件
 * @param {string} dest - 目标文件
 */
async function copy(src, dest) {
  // 确保目标目录存在
  const dir = path.dirname(dest);
  await ensureDir(dir);
  
  return new Promise((resolve, reject) => {
    const readStream = fs.createReadStream(src);
    const writeStream = fs.createWriteStream(dest);
    
    readStream.on('error', reject);
    writeStream.on('error', reject);
    writeStream.on('finish', resolve);
    
    readStream.pipe(writeStream);
  });
}

/**
 * 移动文件
 * @param {string} src - 源文件
 * @param {string} dest - 目标文件
 */
async function move(src, dest) {
  await copy(src, dest);
  await remove(src);
}

/**
 * 获取文件信息
 * @param {string} filePath - 文件路径
 */
async function stat(filePath) {
  const stats = await statAsync(filePath);
  return {
    size: stats.size,
    created: stats.birthtime,
    modified: stats.mtime,
    accessed: stats.atime,
    isFile: stats.isFile(),
    isDirectory: stats.isDirectory()
  };
}

/**
 * 读取 JSON 文件
 * @param {string} filePath - 文件路径
 */
async function readJSON(filePath) {
  const content = await read(filePath);
  return JSON.parse(content);
}

/**
 * 写入 JSON 文件
 * @param {string} filePath - 文件路径
 * @param {Object} data - 数据
 * @param {boolean} pretty - 是否格式化，默认 true
 */
async function writeJSON(filePath, data, pretty = true) {
  const content = pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data);
  return write(filePath, content);
}

/**
 * 列出目录内容
 * @param {string} dirPath - 目录路径
 * @param {Object} options - 选项
 */
async function list(dirPath, options = {}) {
  const files = await readdirAsync(dirPath);
  
  if (options.fullPath) {
    return files.map(file => path.join(dirPath, file));
  }
  
  if (options.withStats) {
    const results = [];
    for (const file of files) {
      const filePath = path.join(dirPath, file);
      const stats = await stat(filePath);
      results.push({
        name: file,
        path: filePath,
        ...stats
      });
    }
    return results;
  }
  
  return files;
}

/**
 * 递归列出目录内容
 * @param {string} dirPath - 目录路径
 * @param {Object} options - 选项
 */
async function listRecursive(dirPath, options = {}) {
  const results = [];
  
  async function walk(dir) {
    const files = await readdirAsync(dir);
    
    for (const file of files) {
      const filePath = path.join(dir, file);
      const stats = await statAsync(filePath);
      
      if (stats.isDirectory()) {
        if (options.includeDirs) {
          results.push(filePath);
        }
        await walk(filePath);
      } else {
        results.push(filePath);
      }
    }
  }
  
  await walk(dirPath);
  return results;
}

/**
 * 创建目录
 * @param {string} dirPath - 目录路径
 * @param {boolean} recursive - 是否递归创建，默认 true
 */
async function mkdir(dirPath, recursive = true) {
  return mkdirAsync(dirPath, { recursive });
}

/**
 * 确保目录存在
 * @param {string} dirPath - 目录路径
 */
async function ensureDir(dirPath) {
  if (!exists(dirPath)) {
    await mkdir(dirPath, true);
  }
}

/**
 * 删除目录
 * @param {string} dirPath - 目录路径
 * @param {boolean} recursive - 是否递归删除，默认 false
 */
async function rmdir(dirPath, recursive = false) {
  if (recursive) {
    // Node.js 14.14.0+ 支持 recursive 选项
    return rmdirAsync(dirPath, { recursive: true });
  }
  return rmdirAsync(dirPath);
}

/**
 * 获取文件扩展名
 * @param {string} filePath - 文件路径
 */
function getExtension(filePath) {
  return path.extname(filePath);
}

/**
 * 获取文件名（不含扩展名）
 * @param {string} filePath - 文件路径
 */
function getBasename(filePath) {
  return path.basename(filePath, path.extname(filePath));
}

/**
 * 获取目录名
 * @param {string} filePath - 文件路径
 */
function getDirname(filePath) {
  return path.dirname(filePath);
}

/**
 * 连接路径
 * @param {...string} paths - 路径片段
 */
function join(...paths) {
  return path.join(...paths);
}

/**
 * 解析路径
 * @param {string} filePath - 文件路径
 */
function resolve(filePath) {
  return path.resolve(filePath);
}

/**
 * 获取文件大小（格式化）
 * @param {number} bytes - 字节数
 */
function formatSize(bytes) {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let size = bytes;
  let unitIndex = 0;
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  
  return `${size.toFixed(2)} ${units[unitIndex]}`;
}

/**
 * 搜索文件
 * @param {string} dirPath - 目录路径
 * @param {string|RegExp} pattern - 搜索模式
 */
async function search(dirPath, pattern) {
  const files = await listRecursive(dirPath);
  const regex = typeof pattern === 'string' ? new RegExp(pattern) : pattern;
  
  return files.filter(file => regex.test(path.basename(file)));
}

module.exports = {
  read,
  write,
  append,
  remove,
  exists,
  copy,
  move,
  stat,
  readJSON,
  writeJSON,
  list,
  listRecursive,
  mkdir,
  ensureDir,
  rmdir,
  getExtension,
  getBasename,
  getDirname,
  join,
  resolve,
  formatSize,
  search
};
