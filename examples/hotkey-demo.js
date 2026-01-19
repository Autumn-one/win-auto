/**
 * 全局热键演示
 * 演示如何实现全局热键功能
 */

const { listener, mouse, keyboard } = require('..');

console.log('=== 全局热键演示 ===\n');
console.log('注册的热键:');
console.log('  Ctrl+Shift+A - 打印鼠标位置');
console.log('  Ctrl+Shift+Q - 退出程序');
console.log('  Ctrl+Shift+T - 输入当前时间\n');

// 跟踪按下的键
const pressedKeys = new Set();

listener.keyboard.on((event) => {
  if (event.type === 'keydown') {
    pressedKeys.add(event.key);
    
    // 检查热键组合
    if (pressedKeys.has('ctrl') && pressedKeys.has('shift')) {
      if (pressedKeys.has('a')) {
        // Ctrl+Shift+A - 打印鼠标位置
        const pos = mouse.position();
        console.log(`✓ 鼠标位置: (${pos.x}, ${pos.y})`);
        return false; // 阻止默认行为
      }
      
      if (pressedKeys.has('q')) {
        // Ctrl+Shift+Q - 退出
        console.log('\n✓ 退出程序');
        listener.keyboard.stop();
        process.exit(0);
      }
      
      if (pressedKeys.has('t')) {
        // Ctrl+Shift+T - 输入时间
        const time = new Date().toLocaleTimeString();
        console.log(`✓ 输入时间: ${time}`);
        setTimeout(async () => {
          await keyboard.type(time);
        }, 100);
        return false;
      }
    }
  } else if (event.type === 'keyup') {
    pressedKeys.delete(event.key);
  }
});

console.log('✓ 热键已注册，按 Ctrl+Shift+Q 退出\n');
