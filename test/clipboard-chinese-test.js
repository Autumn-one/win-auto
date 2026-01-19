/**
 * 剪贴板中文测试
 */

const { clipboard } = require('..');

async function test() {
  console.log('=== 剪贴板中文测试 ===\n');

  try {
    // 保存原内容
    const original = clipboard.getText();

    // 测试中文
    const tests = [
      'Hello World!',
      '你好，世界！',
      'English and 中文混合',
      '特殊字符：@#$%^&*()',
      '多行文本\n第二行\n第三行',
      '表情符号：😀🎉🚀'
    ];

    for (const testText of tests) {
      console.log(`测试: "${testText}"`);
      
      clipboard.setText(testText);
      
      // 等待一小段时间确保剪贴板更新
      await new Promise(resolve => setTimeout(resolve, 50));
      
      const readText = clipboard.getText();
      
      if (readText === testText) {
        console.log('  ✅ 通过\n');
      } else {
        console.log('  ❌ 失败');
        console.log(`  期望: "${testText}"`);
        console.log(`  实际: "${readText}"\n`);
      }
    }

    // 恢复原内容
    if (original) {
      clipboard.setText(original);
    }

    console.log('测试完成！');
  } catch (error) {
    console.error('错误:', error);
  }
}

test();
