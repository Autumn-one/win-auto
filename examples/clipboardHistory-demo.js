/**
 * 剪贴板历史示例
 */

const { clipboardHistory, clipboard } = require('..');

console.log('=== 剪贴板历史示例 ===\n');

// 1. 开始监控
console.log('1. 开始监控剪贴板...');
clipboardHistory.start();
console.log('  ✓ 监控已启动');
console.log();

// 2. 添加变化回调
console.log('2. 监听剪贴板变化（10 秒）:');
clipboardHistory.on((entry) => {
  console.log(`  [新记录] 类型: ${entry.type}`);
  if (entry.type === 'text') {
    const preview = entry.content.length > 50 
      ? entry.content.substring(0, 50) + '...' 
      : entry.content;
    console.log(`  内容: ${preview}`);
  } else if (entry.type === 'files') {
    console.log(`  文件数: ${entry.content.length}`);
    entry.content.forEach(f => console.log(`    - ${f}`));
  }
  console.log();
});

// 模拟一些剪贴板操作
console.log('  提示：请在接下来的 10 秒内复制一些内容...');
console.log('  （文本、文件等）\n');

setTimeout(() => {
  // 3. 查看历史记录
  console.log('3. 查看历史记录:');
  const history = clipboardHistory.getHistory();
  
  if (history.length === 0) {
    console.log('  历史记录为空');
    console.log('  提示：请先复制一些内容，然后重新运行此示例\n');
  } else {
    console.log(`  共 ${history.length} 条记录:\n`);
    
    history.slice(0, 5).forEach((entry, index) => {
      const date = new Date(entry.timestamp);
      console.log(`  [${index}] ${date.toLocaleString()}`);
      console.log(`      类型: ${entry.type}`);
      
      if (entry.type === 'text') {
        const preview = entry.content.length > 50 
          ? entry.content.substring(0, 50) + '...' 
          : entry.content;
        console.log(`      内容: ${preview}`);
      } else if (entry.type === 'files') {
        console.log(`      文件数: ${entry.content.length}`);
      }
      console.log();
    });
  }

  // 4. 搜索历史记录
  if (history.length > 0) {
    console.log('4. 搜索功能:');
    const results = clipboardHistory.search('');
    console.log(`  搜索结果: ${results.length} 条`);
    console.log();

    // 5. 恢复历史记录
    console.log('5. 恢复历史记录:');
    if (history.length > 0) {
      console.log('  恢复第一条记录到剪贴板...');
      const restored = clipboardHistory.restore(0);
      if (restored) {
        console.log('  ✓ 恢复成功');
        const current = clipboard.getText();
        if (current) {
          const preview = current.length > 50 
            ? current.substring(0, 50) + '...' 
            : current;
          console.log(`  当前剪贴板: ${preview}`);
        }
      } else {
        console.log('  ✗ 恢复失败');
      }
    }
    console.log();
  }

  // 6. 统计信息
  console.log('6. 统计信息:');
  const stats = clipboardHistory.getStats();
  console.log(`  总记录数: ${stats.total}`);
  console.log(`  文本: ${stats.text}`);
  console.log(`  文件: ${stats.files}`);
  console.log(`  图片: ${stats.image}`);
  console.log(`  最大容量: ${stats.maxSize}`);
  console.log(`  运行状态: ${stats.running ? '运行中' : '已停止'}`);
  console.log();

  // 7. 保存和导出
  console.log('7. 保存功能:');
  const saved = clipboardHistory.save();
  console.log(`  保存历史记录: ${saved ? '✓' : '✗'}`);
  console.log();

  // 停止监控
  console.log('8. 停止监控');
  clipboardHistory.stop();
  console.log('  ✓ 监控已停止');
  
}, 10000);
