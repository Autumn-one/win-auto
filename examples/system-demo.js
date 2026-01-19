/**
 * 系统信息功能演示
 */

const { system } = require('..');

async function demo() {
  console.log('=== 系统信息演示 ===\n');

  // 1. CPU 信息
  console.log('1. CPU 信息:');
  const cpuInfo = system.getCPUInfo();
  console.log(`   型号: ${cpuInfo.model}`);
  console.log(`   核心数: ${cpuInfo.cores}`);
  console.log(`   频率: ${cpuInfo.speed} MHz`);
  console.log(`   架构: ${cpuInfo.architecture}`);

  // 2. CPU 使用率
  console.log('\n2. 获取 CPU 使用率（采样 1 秒）...');
  const cpuUsage = await system.getSystemCPUUsage();
  console.log(`   CPU 使用率: ${cpuUsage}%`);

  // 3. 内存信息
  console.log('\n3. 内存信息:');
  const memInfo = system.getMemoryInfo();
  console.log(`   总内存: ${memInfo.totalGB} GB`);
  console.log(`   已用: ${memInfo.usedGB} GB (${memInfo.usedPercent}%)`);
  console.log(`   可用: ${memInfo.freeGB} GB`);

  // 4. 磁盘信息
  console.log('\n4. 磁盘信息:');
  const disks = await system.getDiskInfo();
  disks.forEach(disk => {
    console.log(`   ${disk.drive} ${disk.volumeName ? `(${disk.volumeName})` : ''}`);
    console.log(`     总容量: ${disk.totalGB} GB`);
    console.log(`     已用: ${disk.usedGB} GB (${disk.usedPercent}%)`);
    console.log(`     可用: ${disk.freeGB} GB`);
  });

  // 5. 系统信息
  console.log('\n5. 系统信息:');
  const sysInfo = system.getSystemInfo();
  console.log(`   操作系统: ${sysInfo.type} ${sysInfo.release}`);
  console.log(`   主机名: ${sysInfo.hostname}`);
  console.log(`   运行时间: ${sysInfo.uptimeFormatted}`);

  // 6. 网络接口
  console.log('\n6. 网络接口:');
  const networks = system.getNetworkInfo();
  networks.forEach(net => {
    if (!net.internal) {
      console.log(`   ${net.name}`);
      if (net.ipv4) console.log(`     IPv4: ${net.ipv4}`);
      if (net.ipv6) console.log(`     IPv6: ${net.ipv6}`);
      if (net.mac) console.log(`     MAC: ${net.mac}`);
    }
  });

  // 7. 用户信息
  console.log('\n7. 用户信息:');
  const userInfo = system.getUserInfo();
  console.log(`   用户名: ${userInfo.username}`);
  console.log(`   主目录: ${userInfo.homedir}`);

  // 8. 完整系统状态
  console.log('\n8. 获取完整系统状态...');
  const status = await system.getStatus();
  console.log(`   系统: ${status.system.type}`);
  console.log(`   CPU 使用率: ${status.cpu.usage}%`);
  console.log(`   内存使用率: ${status.memory.usedPercent}%`);
  console.log(`   磁盘数量: ${status.disks.length}`);
  console.log(`   网络接口数量: ${status.network.length}`);

  console.log('\n演示完成！');
}

demo().catch(console.error);
