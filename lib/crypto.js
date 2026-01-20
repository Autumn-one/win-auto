/**
 * 加密解密模块
 * 使用 Node.js 内置 crypto 模块
 */

const crypto = require('crypto');
const fs = require('fs');

// 默认算法
const DEFAULT_ALGORITHM = 'aes-256-cbc';
const DEFAULT_HASH = 'sha256';

/**
 * 生成密钥（从密码派生）
 * @param {string} password - 密码
 * @param {string} salt - 盐值
 * @returns {Buffer}
 */
function deriveKey(password, salt = 'win-auto-salt') {
  return crypto.pbkdf2Sync(password, salt, 100000, 32, 'sha256');
}

/**
 * 加密文本
 * @param {string} text - 明文
 * @param {string} password - 密码
 * @returns {string} 密文（Base64）
 */
function encrypt(text, password) {
  const key = deriveKey(password);
  const iv = crypto.randomBytes(16);
  
  const cipher = crypto.createCipheriv(DEFAULT_ALGORITHM, key, iv);
  let encrypted = cipher.update(text, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  
  // 将 IV 和密文组合
  return iv.toString('base64') + ':' + encrypted;
}

/**
 * 解密文本
 * @param {string} encryptedText - 密文（Base64）
 * @param {string} password - 密码
 * @returns {string|null} 明文
 */
function decrypt(encryptedText, password) {
  try {
    const parts = encryptedText.split(':');
    if (parts.length !== 2) {
      return null;
    }
    
    const iv = Buffer.from(parts[0], 'base64');
    const encrypted = parts[1];
    const key = deriveKey(password);
    
    const decipher = crypto.createDecipheriv(DEFAULT_ALGORITHM, key, iv);
    let decrypted = decipher.update(encrypted, 'base64', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    return null;
  }
}

/**
 * 加密文件
 * @param {string} inputPath - 输入文件路径
 * @param {string} outputPath - 输出文件路径
 * @param {string} password - 密码
 * @returns {boolean}
 */
function encryptFile(inputPath, outputPath, password) {
  try {
    const key = deriveKey(password);
    const iv = crypto.randomBytes(16);
    
    const cipher = crypto.createCipheriv(DEFAULT_ALGORITHM, key, iv);
    const input = fs.createReadStream(inputPath);
    const output = fs.createWriteStream(outputPath);
    
    // 先写入 IV
    output.write(iv);
    
    return new Promise((resolve) => {
      input.pipe(cipher).pipe(output);
      output.on('finish', () => resolve(true));
      output.on('error', () => resolve(false));
    });
  } catch (error) {
    return false;
  }
}

/**
 * 解密文件
 * @param {string} inputPath - 输入文件路径
 * @param {string} outputPath - 输出文件路径
 * @param {string} password - 密码
 * @returns {boolean}
 */
function decryptFile(inputPath, outputPath, password) {
  try {
    const key = deriveKey(password);
    
    // 读取 IV
    const fd = fs.openSync(inputPath, 'r');
    const iv = Buffer.alloc(16);
    fs.readSync(fd, iv, 0, 16, 0);
    fs.closeSync(fd);
    
    const decipher = crypto.createDecipheriv(DEFAULT_ALGORITHM, key, iv);
    const input = fs.createReadStream(inputPath, { start: 16 });
    const output = fs.createWriteStream(outputPath);
    
    return new Promise((resolve) => {
      input.pipe(decipher).pipe(output);
      output.on('finish', () => resolve(true));
      output.on('error', () => resolve(false));
    });
  } catch (error) {
    return false;
  }
}

/**
 * 计算哈希值
 * @param {string} text - 文本
 * @param {string} algorithm - 算法（md5, sha1, sha256, sha512）
 * @returns {string}
 */
function hash(text, algorithm = DEFAULT_HASH) {
  return crypto.createHash(algorithm).update(text).digest('hex');
}

/**
 * 计算文件哈希值
 * @param {string} filePath - 文件路径
 * @param {string} algorithm - 算法
 * @returns {Promise<string>}
 */
function hashFile(filePath, algorithm = DEFAULT_HASH) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash(algorithm);
    const stream = fs.createReadStream(filePath);
    
    stream.on('data', (data) => hash.update(data));
    stream.on('end', () => resolve(hash.digest('hex')));
    stream.on('error', reject);
  });
}

/**
 * 生成随机字符串
 * @param {number} length - 长度
 * @param {string} encoding - 编码（hex, base64）
 * @returns {string}
 */
function random(length = 32, encoding = 'hex') {
  const bytes = Math.ceil(length / 2);
  const buffer = crypto.randomBytes(bytes);
  
  if (encoding === 'base64') {
    return buffer.toString('base64').substring(0, length);
  }
  
  return buffer.toString('hex').substring(0, length);
}

/**
 * 生成 UUID
 * @returns {string}
 */
function uuid() {
  return crypto.randomUUID();
}

/**
 * HMAC 签名
 * @param {string} text - 文本
 * @param {string} secret - 密钥
 * @param {string} algorithm - 算法
 * @returns {string}
 */
function hmac(text, secret, algorithm = DEFAULT_HASH) {
  return crypto.createHmac(algorithm, secret).update(text).digest('hex');
}

/**
 * Base64 编码
 * @param {string} text - 文本
 * @returns {string}
 */
function base64Encode(text) {
  return Buffer.from(text, 'utf8').toString('base64');
}

/**
 * Base64 解码
 * @param {string} encoded - Base64 文本
 * @returns {string}
 */
function base64Decode(encoded) {
  return Buffer.from(encoded, 'base64').toString('utf8');
}

/**
 * MD5 哈希（快捷方法）
 * @param {string} text - 文本
 * @returns {string}
 */
function md5(text) {
  return hash(text, 'md5');
}

/**
 * SHA1 哈希（快捷方法）
 * @param {string} text - 文本
 * @returns {string}
 */
function sha1(text) {
  return hash(text, 'sha1');
}

/**
 * SHA256 哈希（快捷方法）
 * @param {string} text - 文本
 * @returns {string}
 */
function sha256(text) {
  return hash(text, 'sha256');
}

/**
 * SHA512 哈希（快捷方法）
 * @param {string} text - 文本
 * @returns {string}
 */
function sha512(text) {
  return hash(text, 'sha512');
}

/**
 * 比较两个哈希值（防止时序攻击）
 * @param {string} a - 哈希值 A
 * @param {string} b - 哈希值 B
 * @returns {boolean}
 */
function compareHash(a, b) {
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

module.exports = {
  encrypt,
  decrypt,
  encryptFile,
  decryptFile,
  hash,
  hashFile,
  random,
  uuid,
  hmac,
  base64Encode,
  base64Decode,
  md5,
  sha1,
  sha256,
  sha512,
  compareHash
};
