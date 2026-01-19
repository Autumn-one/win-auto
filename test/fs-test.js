/**
 * 极简文件系统 API 测试
 */

const { fs } = require('..');
const path = require('path');

function test() {
  console.log('=== 极简文件系统 API 测试 ===\n');

  const testDir = 'test/fs-test-temp';
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`✅ ${message}`);
      passed++;
    } else {
      console.log(`❌ ${message}`);
      failed++;
    }
  }

  try {
    // 清理旧测试目录
    if (fs.exists(testDir)) {
      fs.rmdir(testDir);
    }

    // 1. 基础文件操作
    console.log('1. 基础文件操作');
    fs.write(`${testDir}/test.txt`, 'Hello');
    assert(fs.exists(`${testDir}/test.txt`), '写入文件');
    assert(fs.read(`${testDir}/test.txt`) === 'Hello', '读取文件');
    
    fs.append(`${testDir}/test.txt`, ' World');
    assert(fs.read(`${testDir}/test.txt`) === 'Hello World', '追加文件');
    
    fs.copy(`${testDir}/test.txt`, `${testDir}/copy.txt`);
    assert(fs.exists(`${testDir}/copy.txt`), '复制文件');
    
    fs.move(`${testDir}/copy.txt`, `${testDir}/moved.txt`);
    assert(fs.exists(`${testDir}/moved.txt`) && !fs.exists(`${testDir}/copy.txt`), '移动文件');
    
    fs.del(`${testDir}/moved.txt`);
    assert(!fs.exists(`${testDir}/moved.txt`), '删除文件');

    // 2. JSON 操作
    console.log('\n2. JSON 操作');
    const data = { name: 'test', value: 123 };
    fs.saveJson(`${testDir}/data.json`, data);
    const loaded = fs.json(`${testDir}/data.json`);
    assert(loaded.name === 'test' && loaded.value === 123, 'JSON 读写');

    // 3. 目录操作
    console.log('\n3. 目录操作');
    fs.mkdir(`${testDir}/subdir`);
    assert(fs.isDir(`${testDir}/subdir`), '创建目录');
    
    const files = fs.ls(testDir);
    assert(files.length >= 2, '列出目录');
    
    const info = fs.lsInfo(testDir);
    assert(info.length >= 2 && info[0].name, '目录详情');

    // 4. 链式 API
    console.log('\n4. 链式 API');
    fs.$(`${testDir}/chain.txt`)
      .write('Line 1\n')
      .append('Line 2\n');
    assert(fs.$(`${testDir}/chain.txt`).read().includes('Line 2'), '链式写入');
    
    const chainInfo = fs.$(`${testDir}/chain.txt`).info();
    assert(chainInfo && chainInfo.isFile, '链式信息');

    // 5. 文件信息
    console.log('\n5. 文件信息');
    assert(fs.isFile(`${testDir}/test.txt`), 'isFile');
    assert(fs.isDir(testDir), 'isDir');
    assert(fs.size(`${testDir}/test.txt`) > 0, 'size');
    
    const fileInfo = fs.info(`${testDir}/test.txt`);
    assert(fileInfo && fileInfo.name === 'test.txt', 'info');

    // 6. 搜索
    console.log('\n6. 搜索');
    const txtFiles = fs.findByExt(testDir, '.txt');
    assert(txtFiles.length >= 2, '按扩展名搜索');
    
    const testFiles = fs.find(testDir, /test/);
    assert(testFiles.length >= 1, '按模式搜索');

    // 7. 路径操作
    console.log('\n7. 路径操作');
    const p = `${testDir}/test.txt`;
    assert(fs.name(p) === 'test.txt', 'name');
    assert(fs.ext(p) === '.txt', 'ext');
    assert(fs.dir(p) === testDir, 'dir');
    assert(fs.abs(p).includes('test'), 'abs');

    // 8. 文件树
    console.log('\n8. 文件树');
    const tree = fs.tree(testDir);
    assert(tree.length >= 3, 'tree');

    // 9. 格式化大小
    console.log('\n9. 格式化');
    assert(fs.formatSize(1024) === '1.00 KB', 'formatSize KB');
    assert(fs.formatSize(1048576) === '1.00 MB', 'formatSize MB');

    // 清理
    console.log('\n清理测试目录...');
    fs.rmdir(testDir);
    assert(!fs.exists(testDir), '清理完成');

    console.log(`\n测试完成: ${passed}/${passed + failed} 通过`);
    return failed === 0;

  } catch (error) {
    console.error('\n测试失败:', error.message);
    console.error(error.stack);
    return false;
  }
}

const success = test();
process.exit(success ? 0 : 1);
