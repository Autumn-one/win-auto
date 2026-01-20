/**
 * 性能监控示例
 */

const { monitor } = require('..');

console.log('=== 性能监控示例 ===\n');

async function main() {
  // 1. 获取系统快照
  console.log('1. 获取系统快照:');
  const snap = await monitor.snapshot();
  
  console.log('  CPU:');
  console.log(`    使用率: ${snap.cpu.usage}%`);
  console.log(`    核心数: ${snap.cpu.cores}`);
  console.log(`    型号: ${snap.cpu.model}`);
  
  console.log('  内存:');
  console.log(`    总计: ${snap.memory.totalGB} GB`);
  console.log(`    已用: ${snap.memory.usedGB} GB (${snap.memory.usedPercent}%)`);
  console.log(`    可用: ${snap.memory.freeGB} GB`);
  
  console.log('  磁盘:');
  snap.disk.forEach(d => {
    console.log(`    ${d.drive} (${d.volumeName || '本地磁盘'})`);
    console.log(`      总计: ${d.totalGB} GB`);
    console.log(`      已用: ${d.usedGB} GB (${d.usedPercent}%)`);
    console.log(`      可用: ${d.freeGB} GB`);
  });
  
  console.log('  网络:');
  console.log(`    接收: ${snap.network.receivedMB} MB`);
  console.log(`    发送: ${snap.network.sentMB} MB`);
  
  console.log('  系统:');
  console.log(`    运行时间: ${snap.uptime.formatted}`);
  console.log(`    进程数: ${snap.processCount}`);
  console.log();

  // 2. 实时监控（5 秒）
  console.log('2. 实时监控（5 秒）:');
  console.log('  开始监控...\n');

  let count = 0;
  monitor.on((data) => {
    count++;
    console.log(`  [${count}] CPU: ${data.cpu.usage}% | 内存: ${data.memory.usedPercent}% | 进程: ${data.processCount}`);
  });

  monitor.start();

  // 5 秒后停止
  await new Promise(resolve => setTimeout(resolve, 5000));

  monitor.stop();
  console.log('\n  监控已停止');
  console.log();

  // 3. 查看历史记录
  console.log('3. 历史记录:');
  const history = monitor.getHistory();
  console.log(`  记录数: ${history.length}`);
  
  if (history.length > 0) {
    const cpuAvg = history.reduce((sum, h) => sum + h.cpu.usage, 0) / history.length;
    const memAvg = history.reduce((sum, h) => sum + h.memory.usedPercent, 0) / history.length;
    
    console.log(`  平均 CPU 使用率: ${cpuAvg.toFixed(2)}%`);
    console.log(`  平均内存使用率: ${memAvg.toFixed(2)}%`);
  }
  console.log();

  // 4. 单独获取各项指标
  console.log('4. 单独获取指标:');
  
  const cpu = await monitor.getSystemCPU();
  console.log(`  CPU 使用率: ${cpu}%`);
  
  const memory = monitor.getMemory();
  console.log(`  内存使用率: ${memory.usedPercent}%`);
  
  const uptime = monitor.getUptime();
  console.log(`  系统运行时间: ${uptime.formatted}`);
  
  const processCount = monitor.getProcessCount();
  console.log(`  进程数: ${processCount}`);
}

main().catch(console.error);
