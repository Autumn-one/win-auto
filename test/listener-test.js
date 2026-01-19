/**
 * 监听功能测试
 * 注意：这个测试需要手动交互，会在 5 秒后自动退出
 */

const { listener } = require('..');

console.log('=== 监听功能测试 ===\n');
console.log('测试将在 5 秒后自动退出');
console.log('在此期间，请按任意键或移动鼠标\n');

let keyCount = 0;
let mouseCount = 0;

// 键盘监听
listener.keyboard.on((event) => {
  keyCount++;
  console.log(`[键盘] ${event.type}: ${event.key}`);
});

// 鼠标监听
listener.mouse.on((event) => {
  if (event.type === 'down') {
    mouseCount++;
    console.log(`[鼠标] ${event.button} 按钮按下 at (${event.x}, ${event.y})`);
  }
});

console.log('✓ 监听已启动\n');

// 5 秒后自动退出
setTimeout(() => {
  console.log('\n=== 测试结果 ===');
  console.log(`键盘事件: ${keyCount} 次`);
  console.log(`鼠标点击: ${mouseCount} 次`);
  console.log('\n✓ 停止监听');
  
  listener.keyboard.stop();
  listener.mouse.stop();
  
  console.log('✅ 测试完成');
  process.exit(0);
}, 5000);
