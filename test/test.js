/**
 * 测试脚本
 */

const { mouse, keyboard, window, screen } = require('..');

async function test() {
  console.log('=== win-auto 测试 ===\n');
  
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
  console.log(`   新位置: (${newPos.x}, ${newPos.y})\n`);
  
  // 测试窗口
  console.log('3. 窗口测试:');
  const windows = window.getAll();
  console.log(`   找到 ${windows.length} 个窗口`);
  if (windows.length > 0) {
    console.log('   前 5 个窗口:');
    windows.slice(0, 5).forEach((win, i) => {
      console.log(`   ${i + 1}. ${win.getTitle()}`);
    });
  }
  
  const active = window.getActive();
  if (active) {
    console.log(`\n   当前活动窗口: ${active.getTitle()}`);
    const rect = active.getRect();
    console.log(`   位置: (${rect.x}, ${rect.y})`);
    console.log(`   大小: ${rect.width}x${rect.height}`);
  }
  
  console.log('\n✅ 测试完成！');
}

test().catch(console.error);
