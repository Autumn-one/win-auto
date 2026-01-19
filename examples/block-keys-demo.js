/**
 * 阻止按键演示
 * 演示如何阻止特定按键的默认行为
 */

const { listener } = require('..');

console.log('=== 阻止按键演示 ===\n');
console.log('以下按键将被阻止:');
console.log('  - Win 键（Windows 开始菜单）');
console.log('  - F1 键（帮助）');
console.log('  - Alt+F4（关闭窗口）\n');
console.log('按 Ctrl+C 退出程序\n');

const pressedKeys = new Set();

listener.keyboard.on((event) => {
  if (event.type === 'keydown') {
    pressedKeys.add(event.key);
    
    // 阻止 Win 键
    if (event.key === 'win' || event.key === 'windows') {
      console.log('✗ 阻止 Win 键');
      return false;
    }
    
    // 阻止 F1 键
    if (event.key === 'f1') {
      console.log('✗ 阻止 F1 键');
      return false;
    }
    
    // 阻止 Alt+F4
    if (pressedKeys.has('alt') && event.key === 'f4') {
      console.log('✗ 阻止 Alt+F4');
      return false;
    }
    
    // 显示其他按键
    console.log(`✓ 允许: ${event.key}`);
  } else if (event.type === 'keyup') {
    pressedKeys.delete(event.key);
  }
});

console.log('✓ 按键拦截已启动\n');

// 处理 Ctrl+C 退出
process.on('SIGINT', () => {
  console.log('\n\n✓ 停止监听，退出程序');
  listener.keyboard.stop();
  process.exit(0);
});
