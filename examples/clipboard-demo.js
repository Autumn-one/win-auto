/**
 * 剪贴板功能演示
 */

const { clipboard, keyboard } = require('..');

async function demo() {
  console.log('=== 剪贴板演示 ===\n');

  // 1. 保存原剪贴板内容
  const original = clipboard.getText();
  console.log('原剪贴板内容:', original);

  // 2. 写入新内容
  console.log('\n写入新内容到剪贴板...');
  clipboard.setText('Hello from win-auto! 你好，世界！');

  // 3. 读取剪贴板
  const text = clipboard.getText();
  console.log('当前剪贴板内容:', text);

  // 4. 检查是否有文本
  console.log('剪贴板是否有文本:', clipboard.hasText());

  // 5. 使用剪贴板输入中文
  console.log('\n等待 3 秒后，将使用剪贴板输入中文...');
  console.log('请切换到一个文本编辑器（如记事本）');
  await new Promise(resolve => setTimeout(resolve, 3000));

  await keyboard.typeWithClipboard('这是通过剪贴板输入的中文！🎉');

  // 6. 恢复原剪贴板内容
  if (original) {
    clipboard.setText(original);
    console.log('\n已恢复原剪贴板内容');
  }

  console.log('\n演示完成！');
}

demo().catch(console.error);
