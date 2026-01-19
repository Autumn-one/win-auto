/**
 * 电源管理演示
 * 注意：本演示不会实际执行关机/重启等操作
 */

const { power } = require('..');

console.log('=== 电源管理演示 ===\n');

console.log('可用的电源管理功能：\n');

console.log('1. 关机');
console.log('   power.shutdown()       // 正常关机');
console.log('   power.shutdown(true)   // 强制关机\n');

console.log('2. 重启');
console.log('   power.restart()        // 正常重启');
console.log('   power.restart(true)    // 强制重启\n');

console.log('3. 注销');
console.log('   power.logoff()         // 注销当前用户\n');

console.log('4. 锁定');
console.log('   power.lock()           // 锁定工作站\n');

console.log('5. 睡眠');
console.log('   power.sleep()          // 进入睡眠模式\n');

console.log('6. 休眠');
console.log('   power.hibernate()      // 进入休眠模式\n');

console.log('7. 阻止休眠');
console.log('   power.preventSleep()   // 阻止系统休眠');
console.log('   power.allowSleep()     // 允许系统休眠\n');

// 演示阻止休眠功能
console.log('演示：阻止系统休眠');
console.log('─────────────────────────────');

console.log('✅ 阻止系统休眠（保持屏幕唤醒）');
const prevState = power.preventSleep({ display: true });
console.log('   之前的状态:', prevState);

console.log('\n系统现在不会自动休眠...');
console.log('等待 3 秒...\n');

setTimeout(() => {
  console.log('✅ 恢复正常休眠设置');
  power.allowSleep();
  console.log('\n演示完成！');
  console.log('\n注意：');
  console.log('- 关机/重启/注销等操作需要管理员权限');
  console.log('- 锁定工作站可以直接使用');
  console.log('- 阻止休眠适用于长时间运行的任务');
}, 3000);
