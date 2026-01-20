/**
 * 任务计划程序示例
 */

const { scheduler } = require('..');

console.log('=== 任务计划程序示例 ===\n');

// 1. 列出所有任务（前 10 个）
console.log('1. 列出所有任务（前 10 个）:');
const tasks = scheduler.list();
tasks.slice(0, 10).forEach(t => {
  console.log(`  - ${t.name}`);
  console.log(`    状态: ${t.status}`);
  console.log(`    下次运行: ${t.nextRun}`);
  console.log(`    上次运行: ${t.lastRun}`);
  console.log();
});
console.log(`  总共 ${tasks.length} 个任务\n`);

// 2. 查找任务
console.log('2. 查找包含 "Update" 的任务:');
const found = scheduler.find('Update');
found.slice(0, 5).forEach(t => {
  console.log(`  - ${t.name} [${t.status}]`);
});
console.log();

// 3. 创建测试任务
const testTaskName = 'WinAutoTestTask';
console.log(`3. 创建测试任务: ${testTaskName}`);

// 创建一个每天 10:00 运行的任务
const created = scheduler.daily(
  testTaskName,
  'notepad.exe',
  '10:00'
);

if (created) {
  console.log('  ✓ 任务创建成功');
  
  // 检查任务是否存在
  console.log(`  任务存在: ${scheduler.exists(testTaskName)}`);
  
  // 禁用任务
  console.log('  禁用任务...');
  scheduler.disable(testTaskName);
  
  // 删除任务
  console.log('  删除任务...');
  scheduler.remove(testTaskName);
  console.log('  ✓ 任务已删除');
} else {
  console.log('  ✗ 任务创建失败（可能需要管理员权限）');
}
console.log();

// 4. 其他创建方式示例
console.log('4. 其他任务创建方式:');
console.log('  - scheduler.weekly(name, command, "MON,WED,FRI", "09:00")');
console.log('  - scheduler.onStartup(name, command)');
console.log('  - scheduler.onLogon(name, command)');
console.log('  - scheduler.interval(name, command, 30) // 每 30 分钟');
console.log();

console.log('注意：创建/修改/删除任务可能需要管理员权限');
