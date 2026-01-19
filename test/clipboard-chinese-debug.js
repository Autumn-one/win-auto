const clipboard = require('../lib/clipboard');

console.log('=== 中文剪贴板调试 ===\n');

const testText = '你好，世界！';
console.log('测试文本:', testText);
console.log('文本长度:', testText.length);

// 转换为 UTF-16LE buffer
const buffer = Buffer.from(testText + '\0', 'utf16le');
console.log('Buffer 长度:', buffer.length);
console.log('Buffer 内容:', buffer.toString('hex'));

// 测试写入
console.log('\n写入剪贴板...');
const writeResult = clipboard.setText(testText);
console.log('写入结果:', writeResult);

// 等待一下
setTimeout(() => {
  console.log('\n读取剪贴板...');
  const readResult = clipboard.getText();
  console.log('读取结果:', readResult);
  console.log('读取结果类型:', typeof readResult);
  console.log('读取结果长度:', readResult ? readResult.length : 0);
  
  if (readResult) {
    const readBuffer = Buffer.from(readResult, 'utf16le');
    console.log('读取 Buffer:', readBuffer.toString('hex'));
  }
  
  console.log('\n匹配:', readResult === testText);
}, 100);
