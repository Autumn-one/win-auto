/**
 * 通知功能演示
 */

const { notification, utils } = require('..');

async function demo() {
  console.log('=== Windows 通知演示 ===\n');

  // 1. 基础通知
  console.log('1. 显示基础通知...');
  await notification.show('win-auto', '这是一个测试通知！');
  await utils.sleep(2000);

  // 2. 成功通知
  console.log('2. 显示成功通知...');
  await notification.success('操作成功', '文件已成功保存！');
  await utils.sleep(2000);

  // 3. 错误通知
  console.log('3. 显示错误通知...');
  await notification.error('操作失败', '无法连接到服务器');
  await utils.sleep(2000);

  // 4. 警告通知
  console.log('4. 显示警告通知...');
  await notification.warning('警告', '磁盘空间不足');
  await utils.sleep(2000);

  // 5. 信息通知
  console.log('5. 显示信息通知...');
  await notification.info('提示', '有新的更新可用');
  await utils.sleep(2000);

  // 6. 自定义通知
  console.log('6. 显示自定义通知...');
  await notification.show(
    '自动化任务',
    '任务已完成，共处理 100 个文件',
    {
      appId: 'MyApp',
      sound: true
    }
  );

  console.log('\n演示完成！');
}

demo().catch(console.error);
