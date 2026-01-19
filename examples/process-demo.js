/**
 * 进程管理功能演示
 */

const { process } = require('..');

async function demo() {
  console.log('=== 进程管理演示 ===\n');

  // 1. 获取所有进程
  console.log('1. 获取所有进程（前 10 个）...');
  const allProcesses = await process.getAll();
  console.log(`   共 ${allProcesses.length} 个进程`);
  allProcesses.slice(0, 10).forEach(p => {
    console.log(`   - ${p.name} (PID: ${p.pid}, 内存: ${p.memUsage})`);
  });

  // 2. 查找特定进程
  console.log('\n2. 查找 notepad 进程...');
  const notepads = await process.find('notepad');
  if (notepads.length > 0) {
    console.log(`   找到 ${notepads.length} 个记事本进程:`);
    notepads.forEach(p => {
      console.log(`   - PID: ${p.pid}, 内存: ${p.memUsage}`);
    });
  } else {
    console.log('   未找到记事本进程');
  }

  // 3. 检查进程是否运行
  console.log('\n3. 检查 explorer 是否运行...');
  const explorerRunning = await process.isRunning('explorer');
  console.log(`   Explorer 运行状态: ${explorerRunning ? '运行中' : '未运行'}`);

  // 4. 启动进程
  console.log('\n4. 启动记事本...');
  const child = process.start('notepad.exe');
  console.log(`   已启动，PID: ${child.pid}`);

  // 等待一会儿
  await new Promise(resolve => setTimeout(resolve, 2000));

  // 5. 获取进程详细信息
  console.log('\n5. 获取进程详细信息...');
  const info = await process.getInfo(child.pid);
  if (info) {
    console.log(`   名称: ${info.name}`);
    console.log(`   路径: ${info.path}`);
    console.log(`   内存: ${(info.memoryUsage / 1024 / 1024).toFixed(2)} MB`);
  }

  // 6. 终止进程
  console.log('\n6. 终止刚启动的记事本...');
  const killed = child.kill();
  console.log(`   终止结果: ${killed ? '成功' : '失败'}`);

  console.log('\n演示完成！');
}

demo().catch(console.error);
