/**
 * 演示示例
 */

const { mouse, keyboard, window } = require('..');

async function demo() {
  console.log('=== win-auto 演示 ===\n');
  
  console.log('1. 鼠标画正方形...');
  const startX = 500, startY = 500;
  const size = 200;
  
  mouse.move(startX, startY);
  await new Promise(resolve => setTimeout(resolve, 500));
  
  await mouse.moveTo(startX + size, startY, 500);
  await mouse.moveTo(startX + size, startY + size, 500);
  await mouse.moveTo(startX, startY + size, 500);
  await mouse.moveTo(startX, startY, 500);
  
  console.log('✓ 完成\n');
  
  console.log('2. 打开记事本并输入文本...');
  const { exec } = require('child_process');
  exec('notepad.exe');
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  const notepad = window.find('记事本');
  if (notepad) {
    notepad.activate();
    await new Promise(resolve => setTimeout(resolve, 500));
    
    await keyboard.type('Hello from win-auto!', 100);
    await keyboard.press('enter');
    await keyboard.type('这是一个自动化演示。', 100);
    
    console.log('✓ 完成\n');
    console.log('请手动关闭记事本窗口');
  } else {
    console.log('✗ 未找到记事本窗口\n');
  }
}

demo().catch(console.error);
