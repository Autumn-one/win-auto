/**
 * 剪贴板完整功能测试
 */

const { clipboard, file } = require('..');
const path = require('path');
const fs = require('fs');

async function test() {
  console.log('=== 剪贴板完整功能测试 ===\n');

  try {
    // 1. 文本测试
    console.log('1. 文本操作测试');
    console.log('─'.repeat(40));
    
    await clipboard.setText('测试文本');
    const text = await clipboard.getText();
    console.log(`✅ 文本读写: ${text === '测试文本' ? '通过' : '失败'}`);
    
    const hasTextResult = await clipboard.hasText();
    console.log(`✅ 检测文本: ${hasTextResult ? '通过' : '失败'}`);
    
    const type1 = await clipboard.getType();
    console.log(`✅ 内容类型: ${type1} (期望: text)\n`);

    // 2. 文件测试
    console.log('2. 文件操作测试');
    console.log('─'.repeat(40));
    
    // 创建测试文件
    const testDir = path.join(__dirname, '../test-clipboard');
    await file.ensureDir(testDir);
    
    const testFile1 = path.join(testDir, 'test1.txt');
    const testFile2 = path.join(testDir, 'test2.txt');
    await file.write(testFile1, 'Test file 1');
    await file.write(testFile2, 'Test file 2');
    
    console.log(`创建测试文件: ${testFile1}`);
    console.log(`创建测试文件: ${testFile2}`);
    
    // 复制单个文件
    console.log('\n复制单个文件到剪贴板...');
    const result1 = await clipboard.setFiles(testFile1);
    console.log(`✅ 复制单文件: ${result1 ? '成功' : '失败'}`);
    
    // 等待一下
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const files1 = await clipboard.getFiles();
    console.log(`✅ 读取文件列表: ${files1 ? files1.length + ' 个文件' : '失败'}`);
    if (files1) {
      files1.forEach(f => console.log(`   - ${f}`));
    }
    
    const hasFilesResult = await clipboard.hasFiles();
    console.log(`✅ 检测文件: ${hasFilesResult ? '通过' : '失败'}`);
    
    const type2 = await clipboard.getType();
    console.log(`✅ 内容类型: ${type2} (期望: files)`);
    
    // 复制多个文件
    console.log('\n复制多个文件到剪贴板...');
    const result2 = await clipboard.setFiles([testFile1, testFile2]);
    console.log(`✅ 复制多文件: ${result2 ? '成功' : '失败'}`);
    
    const files2 = await clipboard.getFiles();
    console.log(`✅ 读取文件列表: ${files2 ? files2.length + ' 个文件' : '失败'}`);
    if (files2) {
      files2.forEach(f => console.log(`   - ${f}`));
    }
    
    // 3. 清理
    console.log('\n3. 清理测试');
    console.log('─'.repeat(40));
    
    await clipboard.clear();
    const typeAfterClear = await clipboard.getType();
    console.log(`✅ 清空剪贴板: ${typeAfterClear === 'empty' ? '成功' : '失败'}`);
    
    // 删除测试文件
    await file.remove(testFile1);
    await file.remove(testFile2);
    await file.rmdir(testDir);
    console.log('✅ 测试文件已删除');
    
    console.log('\n所有测试完成！');
    
  } catch (error) {
    console.error('错误:', error);
    console.error('堆栈:', error.stack);
  }
}

test();
