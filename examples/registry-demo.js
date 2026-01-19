/**
 * 注册表操作演示
 */

const { registry } = require('..');

console.log('=== 注册表操作演示 ===\n');

const testPath = 'HKCU\\Software\\WinAutoTest';

try {
  // 1. 写入不同类型的值
  console.log('1. 写入注册表值');
  console.log('─────────────────────────────');
  
  registry.write(testPath, 'StringValue', 'Hello Registry', 'string');
  console.log('✅ 写入字符串');
  
  registry.write(testPath, 'NumberValue', 12345, 'dword');
  console.log('✅ 写入数字 (DWORD)');
  
  registry.write(testPath, 'BigNumber', 9876543210, 'qword');
  console.log('✅ 写入大数字 (QWORD)');

  // 2. 读取值
  console.log('\n2. 读取注册表值');
  console.log('─────────────────────────────');
  
  const strValue = registry.read(testPath, 'StringValue');
  console.log('✅ 字符串:', strValue);
  
  const numValue = registry.read(testPath, 'NumberValue');
  console.log('✅ 数字:', numValue);
  
  const bigNum = registry.read(testPath, 'BigNumber');
  console.log('✅ 大数字:', bigNum);

  // 3. 检查键是否存在
  console.log('\n3. 检查键是否存在');
  console.log('─────────────────────────────');
  
  console.log('✅ 测试键存在:', registry.exists(testPath));
  console.log('✅ 不存在的键:', registry.exists('HKCU\\Software\\NonExistent'));

  // 4. 列出所有值
  console.log('\n4. 列出所有值');
  console.log('─────────────────────────────');
  
  const values = registry.listValues(testPath);
  console.log('✅ 值列表:');
  values.forEach(v => {
    console.log(`   - ${v.name} (${v.type})`);
  });

  // 5. 读取系统信息（示例）
  console.log('\n5. 读取系统信息');
  console.log('─────────────────────────────');
  
  const productName = registry.read('HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion', 'ProductName');
  console.log('✅ Windows 版本:', productName);
  
  const currentBuild = registry.read('HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion', 'CurrentBuild');
  console.log('✅ 构建号:', currentBuild);

  // 6. 删除值
  console.log('\n6. 删除注册表值');
  console.log('─────────────────────────────');
  
  registry.deleteValue(testPath, 'StringValue');
  console.log('✅ 删除字符串值');
  
  const deleted = registry.read(testPath, 'StringValue');
  console.log('✅ 验证删除:', deleted === null ? '已删除' : '仍存在');

  // 7. 清理：删除测试键
  console.log('\n7. 清理');
  console.log('─────────────────────────────');
  
  registry.deleteKey(testPath);
  console.log('✅ 删除测试键');
  console.log('✅ 验证删除:', !registry.exists(testPath) ? '已删除' : '仍存在');

  console.log('\n演示完成！');

} catch (error) {
  console.error('错误:', error.message);
  console.error(error.stack);
}
