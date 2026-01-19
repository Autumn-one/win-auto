/**
 * 完整演示 - 展示所有功能
 */

const { mouse, keyboard, window, screen } = require('..');
const { exec } = require('child_process');

async function completeDemo() {
  console.log('=== win-auto 完整演示 ===\n');
  
  // 1. 屏幕信息
  console.log('【1/4】屏幕信息');
  const screenSize = screen.size();
  console.log(`  屏幕分辨率: ${screenSize.width}x${screenSize.height}`);
  console.log(`  屏幕宽度: ${screen.width()}`);
  console.log(`  屏幕高度: ${screen.height()}\n`);
  
  // 2. 鼠标控制
  console.log('【2/4】鼠标控制');
  const pos = mouse.position();
  console.log(`  当前鼠标位置: (${pos.x}, ${pos.y})`);
  
  console.log('  移动鼠标到屏幕中心...');
  const centerX = Math.floor(screenSize.width / 2);
  const centerY = Math.floor(screenSize.height / 2);
  await mouse.moveTo(centerX, centerY, 1000);
  console.log(`  ✓ 已移动到 (${centerX}, ${centerY})\n`);
  
  // 3. 窗口管理
  console.log('【3/4】窗口管理');
  const windows = window.getAll();
  console.log(`  找到 ${windows.length} 个窗口`);
  
  if (windows.length > 0) {
    console.log('  前 3 个窗口:');
    windows.slice(0, 3).forEach((win, i) => {
      const title = win.getTitle();
      const rect = win.getRect();
      console.log(`    ${i + 1}. ${title}`);
      console.log(`       位置: (${rect.x}, ${rect.y}), 大小: ${rect.width}x${rect.height}`);
    });
  }
  
  const active = window.getActive();
  if (active) {
    console.log(`\n  当前活动窗口: ${active.getTitle()}\n`);
  }
  
  // 4. 键盘控制 + 自动化演示
  console.log('【4/4】键盘控制 + 自动化演示');
  console.log('  将在 2 秒后打开记事本并演示自动化...');
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  console.log('  ✓ 打开记事本');
  exec('notepad.exe');
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // 查找记事本窗口
  const notepad = window.find('记事本');
  if (notepad) {
    console.log('  ✓ 找到记事本窗口');
    notepad.activate();
    await new Promise(resolve => setTimeout(resolve, 500));
    
    console.log('  ✓ 输入文本');
    await keyboard.type('=== win-auto Demo ===', 60);
    await keyboard.press('enter');
    await keyboard.press('enter');
    
    await keyboard.type('This library provides:', 60);
    await keyboard.press('enter');
    await keyboard.type('- Mouse control', 60);
    await keyboard.press('enter');
    await keyboard.type('- Keyboard control', 60);
    await keyboard.press('enter');
    await keyboard.type('- Window management', 60);
    await keyboard.press('enter');
    await keyboard.type('- Screen information', 60);
    await keyboard.press('enter');
    await keyboard.press('enter');
    
    await keyboard.type('Zero compilation required!', 60);
    
    console.log('  ✓ 测试组合键（全选）');
    await new Promise(resolve => setTimeout(resolve, 500));
    await keyboard.hotkey('ctrl', 'a');
    
    console.log('\n✅ 演示完成！');
    console.log('   请手动关闭记事本窗口。');
  } else {
    console.log('  ✗ 未找到记事本窗口');
  }
}

completeDemo().catch(console.error);
