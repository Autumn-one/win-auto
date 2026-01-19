/**
 * 剪贴板功能测试
 */

const { clipboard } = require('..');

async function test() {
  console.log('=== 剪贴板功能测试 ===\n');

  try {
    // 1. 保存原内容
    console.log('1. 读取原剪贴板内容...');
    const original = await clipboard.getText();
    console.log(`   原内容: "${original}"\n`);

    // 2. 写入测试
    console.log('2. 写入测试内容...');
    const testText = 'Hello from win-auto!';
    const result = await clipboard.setText(testText);
    console.log(`   写入结果: ${result}\n`);

    // 3. 读取测试
    console.log('3. 读取剪贴板内容...');
    const readText = await clipboard.getText();
    console.log(`   读取内容: "${readText}"\n`);

    // 4. 验证
    if (readText === testText) {
      console.log('✅ 测试通过！');
    } else {
      console.log('❌ 测试失败！');
      console.log(`   期望: "${testText}"`);
      console.log(`   实际: "${readText}"`);
    }

    // 5. 恢复原内容
    if (original) {
      await clipboard.setText(original);
      console.log('\n已恢复原剪贴板内容');
    }

  } catch (error) {
    console.error('错误:', error);
    console.error('堆栈:', error.stack);
  }
}

test();
