/**
 * 环境变量操作演示
 */

const { env } = require('..');

console.log('=== 环境变量操作演示 ===\n');

try {
  // 1. 读取环境变量
  console.log('1. 读取环境变量');
  console.log('─────────────────────────────');
  
  const username = env.get('USERNAME');
  console.log('✅ 用户名:', username);
  
  const userprofile = env.get('USERPROFILE');
  console.log('✅ 用户目录:', userprofile);
  
  const path = env.get('PATH');
  console.log('✅ PATH 长度:', path ? path.length : 0, '字符');

  // 2. 设置临时环境变量（当前进程）
  console.log('\n2. 设置临时环境变量');
  console.log('─────────────────────────────');
  
  env.set('MY_TEMP_VAR', 'Hello');
  console.log('✅ 设置临时变量');
  
  const tempValue = env.get('MY_TEMP_VAR');
  console.log('✅ 读取临时变量:', tempValue);

  // 3. 设置用户环境变量（持久化）
  console.log('\n3. 设置用户环境变量');
  console.log('─────────────────────────────');
  
  env.set('WIN_AUTO_TEST', 'TestValue', { user: true });
  console.log('✅ 设置用户变量');
  
  const userVar = env.get('WIN_AUTO_TEST', { user: true });
  console.log('✅ 读取用户变量:', userVar);

  // 4. 追加到 PATH（用户）
  console.log('\n4. 追加到 PATH');
  console.log('─────────────────────────────');
  
  const testPath = 'C:\\TestPath';
  env.append('Path', testPath, { user: true });
  console.log('✅ 追加路径:', testPath);
  
  const userPath = env.get('Path', { user: true });
  console.log('✅ 验证:', userPath.includes(testPath) ? '已添加' : '未添加');

  // 5. 从 PATH 移除
  console.log('\n5. 从 PATH 移除');
  console.log('─────────────────────────────');
  
  env.remove('Path', testPath, { user: true });
  console.log('✅ 移除路径:', testPath);
  
  const pathAfter = env.get('Path', { user: true });
  console.log('✅ 验证:', !pathAfter.includes(testPath) ? '已移除' : '仍存在');

  // 6. 展开环境变量
  console.log('\n6. 展开环境变量');
  console.log('─────────────────────────────');
  
  const expanded = env.expand('%USERPROFILE%\\Documents');
  console.log('✅ 展开前: %USERPROFILE%\\Documents');
  console.log('✅ 展开后:', expanded);

  // 7. 检查是否存在
  console.log('\n7. 检查环境变量');
  console.log('─────────────────────────────');
  
  console.log('✅ USERNAME 存在:', env.exists('USERNAME'));
  console.log('✅ 不存在的变量:', env.exists('NON_EXISTENT_VAR'));

  // 8. 列出环境变量
  console.log('\n8. 列出环境变量');
  console.log('─────────────────────────────');
  
  const userVars = env.list({ user: true });
  const userVarNames = Object.keys(userVars);
  console.log('✅ 用户变量数量:', userVarNames.length);
  console.log('✅ 前5个:', userVarNames.slice(0, 5).join(', '));

  // 9. 清理
  console.log('\n9. 清理');
  console.log('─────────────────────────────');
  
  env.del('WIN_AUTO_TEST', { user: true });
  console.log('✅ 删除测试变量');
  
  env.del('MY_TEMP_VAR');
  console.log('✅ 删除临时变量');

  console.log('\n演示完成！');
  console.log('\n注意：用户环境变量的更改需要重启应用程序才能生效');

} catch (error) {
  console.error('错误:', error.message);
  console.error(error.stack);
}
