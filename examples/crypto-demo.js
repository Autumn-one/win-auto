/**
 * 加密解密示例
 */

const { crypto, fs } = require('..');
const path = require('path');

console.log('=== 加密解密示例 ===\n');

// 1. 文本加密解密
console.log('1. 文本加密解密:');
const text = 'Hello, this is a secret message!';
const password = 'my-secret-password';

const encrypted = crypto.encrypt(text, password);
console.log(`  原文: ${text}`);
console.log(`  密文: ${encrypted}`);

const decrypted = crypto.decrypt(encrypted, password);
console.log(`  解密: ${decrypted}`);
console.log(`  匹配: ${text === decrypted ? '✓' : '✗'}`);
console.log();

// 2. 哈希计算
console.log('2. 哈希计算:');
const data = 'Hello World';
console.log(`  原文: ${data}`);
console.log(`  MD5:    ${crypto.md5(data)}`);
console.log(`  SHA1:   ${crypto.sha1(data)}`);
console.log(`  SHA256: ${crypto.sha256(data)}`);
console.log(`  SHA512: ${crypto.sha512(data).substring(0, 64)}...`);
console.log();

// 3. HMAC 签名
console.log('3. HMAC 签名:');
const message = 'Important message';
const secret = 'secret-key';
const signature = crypto.hmac(message, secret);
console.log(`  消息: ${message}`);
console.log(`  密钥: ${secret}`);
console.log(`  签名: ${signature}`);
console.log();

// 4. 随机字符串生成
console.log('4. 随机字符串生成:');
console.log(`  Hex (32):    ${crypto.random(32, 'hex')}`);
console.log(`  Base64 (32): ${crypto.random(32, 'base64')}`);
console.log(`  UUID:        ${crypto.uuid()}`);
console.log();

// 5. Base64 编码解码
console.log('5. Base64 编码解码:');
const original = 'Hello 世界';
const encoded = crypto.base64Encode(original);
const decoded = crypto.base64Decode(encoded);
console.log(`  原文: ${original}`);
console.log(`  编码: ${encoded}`);
console.log(`  解码: ${decoded}`);
console.log();

// 6. 文件加密解密
console.log('6. 文件加密解密:');
const testDir = path.join(__dirname, 'test_crypto');
const testFile = path.join(testDir, 'test.txt');
const encryptedFile = path.join(testDir, 'test.txt.enc');
const decryptedFile = path.join(testDir, 'test_decrypted.txt');

// 创建测试目录和文件
if (fs.exists(testDir)) {
  fs.rmdir(testDir);
}
fs.mkdir(testDir);
fs.write(testFile, 'This is a secret file content!');

console.log('  创建测试文件...');

// 加密文件
crypto.encryptFile(testFile, encryptedFile, password).then(success => {
  if (success) {
    console.log('  ✓ 文件加密成功');
    
    // 解密文件
    return crypto.decryptFile(encryptedFile, decryptedFile, password);
  }
  return false;
}).then(success => {
  if (success) {
    console.log('  ✓ 文件解密成功');
    
    // 验证内容
    const originalContent = fs.read(testFile);
    const decryptedContent = fs.read(decryptedFile);
    console.log(`  内容匹配: ${originalContent === decryptedContent ? '✓' : '✗'}`);
  }
  
  // 清理
  console.log('  清理测试文件...');
  fs.rmdir(testDir);
  console.log('  ✓ 清理完成');
});

// 7. 文件哈希
console.log('\n7. 文件哈希:');
const demoFile = __filename;
crypto.hashFile(demoFile, 'sha256').then(hash => {
  console.log(`  文件: ${path.basename(demoFile)}`);
  console.log(`  SHA256: ${hash}`);
});
