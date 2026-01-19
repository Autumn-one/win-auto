/**
 * 事件监听演示
 * 演示如何监听键盘和鼠标事件，以及如何阻止事件传播
 */

const { listener } = require('..');

console.log('=== 事件监听演示 ===\n');
console.log('开始监听键盘和鼠标事件...');
console.log('按 ESC 键退出\n');

let clickCount = 0;
let keyCount = 0;

// 监听键盘事件
listener.keyboard.on((event) => {
  keyCount++;
  console.log(`[键盘 #${keyCount}] ${event.type}: ${event.key}`);
  
  // 按 ESC 退出
  if (event.key === 'escape' || event.key === 'esc') {
    console.log('\n检测到 ESC 键，退出程序...');
    listener.keyboard.stop();
    listener.mouse.stop();
    process.exit(0);
  }
  
  // 阻止 F1 键（演示阻止事件传播）
  if (event.key === 'f1') {
    console.log('  → 阻止 F1 键传播');
    return false; // 返回 false 阻止事件
  }
});

// 监听鼠标事件
listener.mouse.on((event) => {
  if (event.type === 'down') {
    clickCount++;
    console.log(`[鼠标 #${clickCount}] ${event.button} 按钮按下 at (${event.x}, ${event.y})`);
  } else if (event.type === 'wheel') {
    console.log(`[鼠标] 滚轮滚动: ${event.delta > 0 ? '向上' : '向下'}`);
  }
  
  // 可以选择阻止某些鼠标事件
  // if (event.button === 'right') {
  //   console.log('  → 阻止右键点击');
  //   return false;
  // }
});

console.log('✓ 监听已启动');
console.log('  - 按任意键查看键盘事件');
console.log('  - 点击鼠标查看鼠标事件');
console.log('  - 按 F1 测试事件阻止（F1 帮助将被阻止）');
console.log('  - 按 ESC 退出\n');

// 保持程序运行
// 监听器会自动保持事件循环活跃
