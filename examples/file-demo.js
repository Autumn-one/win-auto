/**
 * 文件操作功能演示
 */

const { file } = require('..');
const path = require('path');

async function demo() {
  console.log('=== 文件操作演示 ===\n');

  const testDir = path.join(__dirname, '../test-files');
  const testFile = path.join(testDir, 'test.txt');
  const jsonFile = path.join(testDir, 'data.json');

  try {
    // 1. 创建目录
    console.log('1. 创建测试目录...');
    await file.ensureDir(testDir);
    console.log(`   目录已创建: ${testDir}\n`);

    // 2. 写入文件
    console.log('2. 写入文本文件...');
    await file.write(testFile, 'Hello from win-auto!\n这是测试内容。');
    console.log(`   文件已创建: ${testFile}\n`);

    // 3. 读取文件
    console.log('3. 读取文件内容...');
    const content = await file.read(testFile);
    console.log(`   内容: ${content}\n`);

    // 4. 追加文件
    console.log('4. 追加内容...');
    await file.append(testFile, '\n追加的内容');
    const newContent = await file.read(testFile);
    console.log(`   新内容: ${newContent}\n`);

    // 5. 文件信息
    console.log('5. 获取文件信息...');
    const stats = await file.stat(testFile);
    console.log(`   大小: ${file.formatSize(stats.size)}`);
    console.log(`   创建时间: ${stats.created}`);
    console.log(`   修改时间: ${stats.modified}\n`);

    // 6. JSON 操作
    console.log('6. JSON 文件操作...');
    const data = {
      name: 'win-auto',
      version: '0.2.0',
      features: ['mouse', 'keyboard', 'window', 'file']
    };
    await file.writeJSON(jsonFile, data);
    console.log('   JSON 已写入');
    
    const loadedData = await file.readJSON(jsonFile);
    console.log('   JSON 已读取:', loadedData, '\n');

    // 7. 复制文件
    console.log('7. 复制文件...');
    const copyFile = path.join(testDir, 'test-copy.txt');
    await file.copy(testFile, copyFile);
    console.log(`   文件已复制到: ${copyFile}\n`);

    // 8. 列出目录
    console.log('8. 列出目录内容...');
    const files = await file.list(testDir);
    console.log('   文件列表:');
    files.forEach(f => console.log(`   - ${f}`));
    console.log();

    // 9. 搜索文件
    console.log('9. 搜索文件...');
    const found = await file.search(testDir, /\.txt$/);
    console.log('   找到的 .txt 文件:');
    found.forEach(f => console.log(`   - ${f}`));
    console.log();

    // 10. 路径操作
    console.log('10. 路径操作...');
    console.log(`   扩展名: ${file.getExtension(testFile)}`);
    console.log(`   文件名: ${file.getBasename(testFile)}`);
    console.log(`   目录名: ${file.getDirname(testFile)}`);
    console.log(`   绝对路径: ${file.resolve(testFile)}\n`);

    // 11. 清理
    console.log('11. 清理测试文件...');
    await file.remove(testFile);
    await file.remove(copyFile);
    await file.remove(jsonFile);
    await file.rmdir(testDir);
    console.log('   清理完成\n');

    console.log('演示完成！');
  } catch (error) {
    console.error('错误:', error);
    
    // 清理
    try {
      if (file.exists(testDir)) {
        await file.rmdir(testDir, true);
      }
    } catch (e) {}
  }
}

demo().catch(console.error);
