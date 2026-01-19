/**
 * 极简文件系统 API 演示
 */

const { fs } = require('..');

console.log('=== 极简文件系统 API 演示 ===\n');

// 1. 基础文件操作
console.log('1. 基础文件操作');
console.log('─────────────────────────────');

// 写入文件
fs.write('test/demo.txt', 'Hello, win-auto!');
console.log('✅ 写入文件: test/demo.txt');

// 读取文件
const content = fs.read('test/demo.txt');
console.log('✅ 读取内容:', content);

// 追加内容
fs.append('test/demo.txt', '\n追加的内容');
console.log('✅ 追加内容');

// 复制文件
fs.copy('test/demo.txt', 'test/demo-copy.txt');
console.log('✅ 复制文件: test/demo-copy.txt');

// 2. JSON 操作
console.log('\n2. JSON 操作');
console.log('─────────────────────────────');

const data = {
  name: 'win-auto',
  version: '0.3.0',
  features: ['clipboard', 'keyboard', 'mouse']
};

fs.saveJson('test/config.json', data);
console.log('✅ 保存 JSON');

const loaded = fs.json('test/config.json');
console.log('✅ 读取 JSON:', loaded.name);

// 3. 目录操作
console.log('\n3. 目录操作');
console.log('─────────────────────────────');

// 创建目录
fs.mkdir('test/subdir');
console.log('✅ 创建目录: test/subdir');

// 列出目录
const files = fs.ls('test');
console.log('✅ 目录内容:', files.join(', '));

// 列出详细信息
const info = fs.lsInfo('test');
console.log('✅ 文件详情:');
info.forEach(item => {
  console.log(`   ${item.isFile ? '📄' : '📁'} ${item.name} (${fs.formatSize(item.size)})`);
});

// 4. 链式 API
console.log('\n4. 链式 API');
console.log('─────────────────────────────');

// 创建文件并链式操作
fs.$('test/chain.txt')
  .write('第一行\n')
  .append('第二行\n')
  .append('第三行\n');

const chainContent = fs.$('test/chain.txt').read();
console.log('✅ 链式写入:', chainContent.split('\n').length - 1, '行');

// 链式 JSON 操作
fs.$('test/data.json')
  .saveJson({ count: 100, items: ['a', 'b', 'c'] });

const jsonData = fs.$('test/data.json').json();
console.log('✅ 链式 JSON:', jsonData.count, 'items');

// 5. 文件信息
console.log('\n5. 文件信息');
console.log('─────────────────────────────');

const fileInfo = fs.info('test/demo.txt');
console.log('✅ 文件信息:');
console.log('   名称:', fileInfo.name);
console.log('   大小:', fs.formatSize(fileInfo.size));
console.log('   类型:', fileInfo.isFile ? '文件' : '目录');
console.log('   修改:', fileInfo.modified.toLocaleString());

// 6. 搜索文件
console.log('\n6. 搜索文件');
console.log('─────────────────────────────');

// 按扩展名搜索
const txtFiles = fs.findByExt('test', '.txt');
console.log('✅ .txt 文件:', txtFiles.length, '个');

// 按模式搜索
const demoFiles = fs.find('test', /demo/);
console.log('✅ 包含 demo:', demoFiles.length, '个');

// 7. 路径操作
console.log('\n7. 路径操作');
console.log('─────────────────────────────');

const p = 'test/demo.txt';
console.log('✅ 路径:', p);
console.log('   文件名:', fs.name(p));
console.log('   扩展名:', fs.ext(p));
console.log('   目录:', fs.dir(p));
console.log('   绝对路径:', fs.abs(p));

// 8. 链式路径操作
console.log('\n8. 链式路径操作');
console.log('─────────────────────────────');

const file = fs.$('test/demo.txt');
console.log('✅ 文件:', file.name());
console.log('   扩展名:', file.ext());
console.log('   大小:', file.formatSize());
console.log('   存在:', file.exists());

// 9. 递归列出文件树
console.log('\n9. 文件树');
console.log('─────────────────────────────');

const allFiles = fs.tree('test');
console.log('✅ 所有文件:', allFiles.length, '个');
allFiles.slice(0, 5).forEach(f => {
  console.log('   -', f);
});

// 10. 清理
console.log('\n10. 清理');
console.log('─────────────────────────────');

fs.del('test/demo-copy.txt');
fs.del('test/chain.txt');
fs.del('test/data.json');
fs.rmdir('test/subdir');
console.log('✅ 清理完成');

console.log('\n演示完成！');
