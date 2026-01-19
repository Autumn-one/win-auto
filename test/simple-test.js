/**
 * 简单测试 - 只测试鼠标和键盘
 */

const { mouse, keyboard, screen } = require('..');

async function test() {
  console.log('=== win-auto 简单测试 ===\n');
  
  // 测试屏幕信息
  console.log('1. 屏幕信息:');
  const screenSize = screen.size();
  console.log(`   分辨率: ${screenSize.width}x${screenSize.height}\n`);
  
  // 测试鼠标
  console.log('2. 鼠标测试:');
  const pos = mouse.position();
  console.log(`   当前位置: (${pos.x}, ${pos.y})`);
  
  console.log('   移动鼠标到 (500, 500)...');
  mouse.move(500, 500);
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const newPos = mouse.position();
  console.log(`   新位置: (${newPos.x}, ${newPos.y})`);
  
  console.log('   平滑移动到 (700, 500)...');
  await mouse.moveTo(700, 500, 500);
  
  const finalPos = mouse.position();
  console.log(`   最终位置: (${finalPos.x}, ${finalPos.y})\n`);
  
  // 测试键盘
  console.log('3. 键盘测试:');
  console.log('   将在 2 秒后打开记事本并输入文本...');
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  const { exec } = require('child_process');
  exec('notepad.exe');
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  console.log('   输入文本...');
  await keyboard.type('Hello from win-auto!', 80);
  await keyboard.press('enter');
  await keyboard.type('测试中文输入', 80);
  
  console.log('\n✅ 测试完成！请手动关闭记事本。');
}

test().catch(console.error);
