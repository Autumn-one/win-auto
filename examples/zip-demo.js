/**
 * 压缩解压示例
 */

const { zip, fs } = require('..');
const path = require('path');

console.log('=== 压缩解压示例 ===\n');

// 创建测试文件和文件夹
const testDir = path.join(__dirname, 'test_zip');
const testFile1 = path.join(testDir, 'file1.txt');
const testFile2 = path.join(testDir, 'file2.txt');
const zipFile = path.join(testDir, 'test.zip');
const extractDir = path.join(testDir, 'extracted');

// 清理并创建测试目录
if (fs.exists(testDir)) {
  fs.rmdir(testDir);
}
fs.mkdir(testDir);

// 创建测试文件
fs.write(testFile1, 'Hello from file 1!');
fs.write(testFile2, 'Hello from file 2!');

console.log('1. 创建测试文件:');
console.log(`  ✓ ${testFile1}`);
console.log(`  ✓ ${testFile2}`);
console.log();

// 2. 压缩文件
console.log('2. 压缩文件:');
const compressed = zip.compress([testFile1, testFile2], zipFile);
if (compressed) {
  console.log(`  ✓ 压缩成功: ${zipFile}`);
  console.log(`  文件大小: ${fs.formatSize(fs.size(zipFile))}`);
} else {
  console.log('  ✗ 压缩失败');
}
console.log();

// 3. 检查是否为 ZIP 文件
console.log('3. 检查文件类型:');
console.log(`  是否为 ZIP: ${zip.isZip(zipFile)}`);
console.log();

// 4. 列出 ZIP 内容
console.log('4. 列出 ZIP 内容:');
const entries = zip.list(zipFile);
if (entries) {
  entries.forEach(entry => {
    console.log(`  - ${entry.name}`);
    console.log(`    原始大小: ${entry.size} 字节`);
    console.log(`    压缩大小: ${entry.compressedSize} 字节`);
  });
} else {
  console.log('  无法读取 ZIP 内容');
}
console.log();

// 5. 解压文件
console.log('5. 解压文件:');
const extracted = zip.extract(zipFile, extractDir);
if (extracted) {
  console.log(`  ✓ 解压成功: ${extractDir}`);
  console.log('  解压的文件:');
  const files = fs.ls(extractDir);
  files.forEach(f => {
    console.log(`    - ${f}`);
  });
} else {
  console.log('  ✗ 解压失败');
}
console.log();

// 6. 验证解压的文件
console.log('6. 验证解压的文件:');
const extractedFile1 = path.join(extractDir, 'file1.txt');
if (fs.exists(extractedFile1)) {
  const content = fs.read(extractedFile1);
  console.log(`  ${path.basename(extractedFile1)}: ${content}`);
}
console.log();

// 清理测试文件
console.log('7. 清理测试文件...');
fs.rmdir(testDir);
console.log('  ✓ 清理完成');
