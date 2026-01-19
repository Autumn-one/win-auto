const { notification } = require('..');

console.log('显示 Toast 通知...');
notification.show('测试', '这是一个 Toast 通知');

console.log('显示成功通知...');
notification.success('成功', '操作完成');

console.log('显示错误通知...');
notification.error('错误', '出现问题');

console.log('所有通知已发送');

// 等待 5 秒让通知显示
setTimeout(() => {
  console.log('测试完成');
  process.exit(0);
}, 5000);
