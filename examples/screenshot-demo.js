/**
 * 屏幕截图功能演示
 */

const { screenshot, screen } = require('..');
const path = require('path');

async function demo() {
  console.log('=== 屏幕截图演示 ===\n');

  const outputDir = path.join(__dirname, '../screenshots');
  const fs = require('fs');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
  }

  // 1. 全屏截图
  console.log('1. 全屏截图...');
  const fullscreen = screenshot.captureScreen();
  if (fullscreen) {
    console.log(`   屏幕尺寸: ${fullscreen.width}x${fullscreen.height}`);
    const filename = path.join(outputDir, 'fullscreen.bmp');
    screenshot.saveBMP(fullscreen.data, fullscreen.width, fullscreen.height, filename);
    console.log(`   已保存到: ${filename}`);
  }

  // 2. 区域截图
  console.log('\n2. 区域截图（左上角 800x600）...');
  const region = screenshot.captureRegion(0, 0, 800, 600);
  if (region) {
    const filename = path.join(outputDir, 'region.bmp');
    screenshot.saveBMP(region, 800, 600, filename);
    console.log(`   已保存到: ${filename}`);
  }

  // 3. 使用 capture 方法（自动判断格式）
  console.log('\n3. 使用 capture 方法截图...');
  const filename1 = path.join(outputDir, 'capture-full.bmp');
  await screenshot.capture(filename1);
  console.log(`   已保存到: ${filename1}`);

  // 4. 区域截图（使用 capture）
  console.log('\n4. 区域截图（中心 400x300）...');
  const { width, height } = screen.size();
  const filename2 = path.join(outputDir, 'capture-center.bmp');
  await screenshot.capture(filename2, {
    x: Math.floor((width - 400) / 2),
    y: Math.floor((height - 300) / 2),
    width: 400,
    height: 300
  });
  console.log(`   已保存到: ${filename2}`);

  console.log('\n演示完成！截图保存在 screenshots 目录');
}

demo().catch(console.error);
