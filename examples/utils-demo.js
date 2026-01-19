/**
 * 实用工具功能演示
 */

const { utils, mouse } = require('..');

async function demo() {
  console.log('=== 实用工具演示 ===\n');

  // 1. 颜色拾取
  console.log('1. 颜色拾取演示');
  console.log('   移动鼠标到不同位置，将显示颜色信息...');
  
  for (let i = 0; i < 5; i++) {
    await utils.sleep(1000);
    const color = utils.getColorAtCursor();
    if (color) {
      const pos = mouse.position();
      console.log(`   位置 (${pos.x}, ${pos.y}): RGB(${color.r}, ${color.g}, ${color.b}) ${color.hex}`);
    }
  }

  // 2. 颜色转换
  console.log('\n2. 颜色转换:');
  const rgb = utils.hexToRgb('#FF5733');
  console.log(`   #FF5733 -> RGB(${rgb.r}, ${rgb.g}, ${rgb.b})`);
  const hex = utils.rgbToHex(255, 87, 51);
  console.log(`   RGB(255, 87, 51) -> ${hex}`);

  // 3. 延迟函数
  console.log('\n3. 延迟函数:');
  console.log('   等待 1 秒...');
  await utils.sleep(1000);
  console.log('   完成！');

  // 4. 随机延迟
  console.log('\n4. 随机延迟（500-1500ms）:');
  const start = Date.now();
  await utils.randomSleep(500, 1500);
  const elapsed = Date.now() - start;
  console.log(`   实际延迟: ${elapsed}ms`);

  // 5. 距离计算
  console.log('\n5. 距离计算:');
  const point1 = { x: 0, y: 0 };
  const point2 = { x: 100, y: 100 };
  const dist = utils.distance(point1, point2);
  console.log(`   (0,0) 到 (100,100) 的距离: ${dist.toFixed(2)}`);

  // 6. 点在矩形内判断
  console.log('\n6. 点在矩形内判断:');
  const rect = { x: 100, y: 100, width: 200, height: 150 };
  const testPoint1 = { x: 150, y: 150 };
  const testPoint2 = { x: 50, y: 50 };
  console.log(`   (150,150) 在矩形内: ${utils.pointInRect(testPoint1, rect)}`);
  console.log(`   (50,50) 在矩形内: ${utils.pointInRect(testPoint2, rect)}`);

  // 7. 随机坐标
  console.log('\n7. 生成随机坐标:');
  for (let i = 0; i < 3; i++) {
    const randomPt = utils.randomPoint(rect);
    console.log(`   随机点 ${i + 1}: (${randomPt.x}, ${randomPt.y})`);
  }

  // 8. 等待条件
  console.log('\n8. 等待条件演示（等待 2 秒）:');
  let counter = 0;
  const result = await utils.waitFor(
    () => {
      counter++;
      console.log(`   检查次数: ${counter}`);
      return counter >= 5;
    },
    { timeout: 5000, interval: 500 }
  );
  console.log(`   等待结果: ${result ? '成功' : '超时'}`);

  // 9. 重试机制
  console.log('\n9. 重试机制演示:');
  let attempts = 0;
  try {
    await utils.retry(
      async () => {
        attempts++;
        console.log(`   尝试 ${attempts}...`);
        if (attempts < 3) {
          throw new Error('模拟失败');
        }
        return '成功！';
      },
      { retries: 5, delay: 500 }
    );
    console.log('   最终成功！');
  } catch (error) {
    console.log('   所有重试都失败了');
  }

  console.log('\n演示完成！');
}

demo().catch(console.error);
