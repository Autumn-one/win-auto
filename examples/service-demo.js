/**
 * Windows 服务管理示例
 */

const { service } = require('..');

console.log('=== Windows 服务管理示例 ===\n');

// 1. 列出所有服务
console.log('1. 列出所有服务（前 10 个）:');
const services = service.list();
services.slice(0, 10).forEach(s => {
  console.log(`  - ${s.name} (${s.displayName}) [${s.state}]`);
});
console.log(`  总共 ${services.length} 个服务\n`);

// 2. 查找服务
console.log('2. 查找 Windows Update 服务:');
const found = service.find('wuauserv');
found.forEach(s => {
  console.log(`  - ${s.name}: ${s.displayName} [${s.state}]`);
});
console.log();

// 3. 查询服务状态
console.log('3. 查询服务状态:');
const serviceName = 'wuauserv'; // Windows Update
const status = service.status(serviceName);
if (status) {
  console.log(`  ${serviceName}:`);
  console.log(`    状态: ${status.state}`);
  console.log(`    运行中: ${status.running}`);
} else {
  console.log(`  服务 ${serviceName} 不存在或无法访问`);
}
console.log();

// 4. 检查服务是否运行
console.log('4. 检查服务是否运行:');
console.log(`  ${serviceName} 运行中: ${service.isRunning(serviceName)}`);
console.log();

// 注意：以下操作需要管理员权限
console.log('注意：启动/停止/重启服务需要管理员权限');
console.log('请以管理员身份运行此脚本来测试这些功能\n');

// 示例（需要管理员权限）:
// service.start('wuauserv');
// service.stop('wuauserv');
// service.restart('wuauserv');
// service.pause('wuauserv');
// service.resume('wuauserv');
