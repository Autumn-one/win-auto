/**
 * 鼠标演示 - 画一个正方形
 */

const { mouse, screen } = require('..');

async function drawSquare() {
  console.log('=== 鼠标演示：画正方形 ===\n');
  
  const screenSize = screen.size();
  console.log(`屏幕分辨率: ${screenSize.width}x${screenSize.height}\n`);
  
  // 计算正方形的起始位置（屏幕中心）
  const centerX = Math.floor(screenSize.width / 2);
  const centerY = Math.floor(screenSize.height / 2);
  const size = 200;
  
  const startX = centerX - size / 2;
  const startY = centerY - size / 2;
  
  console.log('开始画正方形...');
  console.log(`起始位置: (${startX}, ${startY})\n`);
  
  // 移动到起始位置
  mouse.move(startX, startY);
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // 画四条边
  console.log('→ 右边');
  await mouse.moveTo(startX + size, startY, 800);
  
  console.log('↓ 下边');
  await mouse.moveTo(startX + size, startY + size, 800);
  
  console.log('← 左边');
  await mouse.moveTo(startX, startY + size, 800);
  
  console.log('↑ 上边');
  await mouse.moveTo(startX, startY, 800);
  
  console.log('\n✅ 完成！');
}

drawSquare().catch(console.error);
