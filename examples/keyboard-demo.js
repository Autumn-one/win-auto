/**
 * 键盘演示 - 自动化记事本
 */

const { keyboard } = require('..');
const { exec } = require('child_process');

async function automateNotepad() {
  console.log('=== 键盘演示：自动化记事本 ===\n');
  
  console.log('1. 打开记事本...');
  exec('notepad.exe');
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  console.log('2. 输入文本...');
  await keyboard.type('Hello from win-auto!', 80);
  await keyboard.press('enter');
  await keyboard.press('enter');
  
  await keyboard.type('This is a demo of keyboard automation.', 60);
  await keyboard.press('enter');
  
  console.log('3. 测试组合键...');
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // 全选
  await keyboard.hotkey('ctrl', 'a');
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // 复制
  await keyboard.hotkey('ctrl', 'c');
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // 移动到末尾
  await keyboard.press('end');
  await keyboard.press('enter');
  await keyboard.press('enter');
  
  // 粘贴
  await keyboard.hotkey('ctrl', 'v');
  
  console.log('\n✅ 完成！请手动关闭记事本。');
}

automateNotepad().catch(console.error);
