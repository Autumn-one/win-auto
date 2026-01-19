/**
 * 录制和回放功能演示
 */

const { recorder } = require('..');
const path = require('path');

async function demo() {
  console.log('=== 录制和回放演示 ===\n');

  const recordFile = path.join(__dirname, '../recordings/demo.json');
  const fs = require('fs');
  const recordDir = path.dirname(recordFile);
  if (!fs.existsSync(recordDir)) {
    fs.mkdirSync(recordDir);
  }

  console.log('演示分为两部分：');
  console.log('1. 录制模式 - 录制你的鼠标和键盘操作');
  console.log('2. 回放模式 - 回放录制的操作\n');

  console.log('请选择模式：');
  console.log('- 按任意键开始录制（录制 10 秒）');
  console.log('- 如果已有录制文件，将直接回放\n');

  // 检查是否已有录制文件
  if (fs.existsSync(recordFile)) {
    console.log('发现已有录制文件，开始回放...\n');
    
    // 加载录制
    recorder.load(recordFile);
    
    // 显示统计信息
    const stats = recorder.getStats();
    console.log('录制统计:');
    console.log(`  总事件数: ${stats.totalEvents}`);
    console.log(`  鼠标事件: ${stats.mouseEvents}`);
    console.log(`  键盘事件: ${stats.keyboardEvents}`);
    console.log(`  持续时间: ${(stats.duration / 1000).toFixed(2)} 秒\n`);

    console.log('3 秒后开始回放...');
    await new Promise(resolve => setTimeout(resolve, 3000));

    // 回放
    await recorder.play({ speed: 1.0 });
    
    console.log('\n回放完成！');
  } else {
    console.log('开始录制（10 秒）...\n');
    console.log('请进行一些鼠标和键盘操作...');
    
    // 开始录制
    recorder.start();
    
    // 录制 10 秒
    await new Promise(resolve => setTimeout(resolve, 10000));
    
    // 停止录制
    const events = recorder.stop();
    console.log(`\n录制完成！捕获了 ${events.length} 个事件`);
    
    // 显示统计信息
    const stats = recorder.getStats();
    console.log('\n录制统计:');
    console.log(`  总事件数: ${stats.totalEvents}`);
    console.log(`  鼠标事件: ${stats.mouseEvents}`);
    console.log(`  键盘事件: ${stats.keyboardEvents}`);
    console.log(`  持续时间: ${(stats.duration / 1000).toFixed(2)} 秒`);
    
    // 保存录制
    recorder.save(recordFile);
    console.log(`\n录制已保存到: ${recordFile}`);
    console.log('再次运行此脚本将回放录制的操作');
  }

  console.log('\n演示完成！');
}

demo().catch(console.error);
