/**
 * 快捷方式操作演示
 */

const { shortcut } = require('..');
const path = require('path');
const fs = require('fs');

console.log('=== 快捷方式操作演示 ===\n');

try {
  // 1. 创建快捷方式
  console.log('1. 创建快捷方式');
  console.log('─────────────────────────────');

  const testLink = path.join(__dirname, 'test-shortcut.lnk');
  const success = shortcut.create(testLink, {
    target: 'C:\\Windows\\System32\\notepad.exe',
    args: '',
    description: '记事本快捷方式',
    workingDir: 'C:\\Windows\\System32',
    windowStyle: 1
  });

  console.log('✅ 创建快捷方式:', success ? '成功' : '失败');
  console.log('   路径:', testLink);

  // 2. 读取快捷方式信息
  console.log('\n2. 读取快捷方式信息');
  console.log('─────────────────────────────');

  const info = shortcut.read(testLink);
  if (info) {
    console.log('✅ 目标:', info.target);
    console.log('✅ 参数:', info.args || '(无)');
    console.log('✅ 工作目录:', info.workingDir);
    console.log('✅ 描述:', info.description);
    console.log('✅ 窗口样式:', info.windowStyle);
  }

  // 3. 检查是否为快捷方式
  console.log('\n3. 检查文件类型');
  console.log('─────────────────────────────');

  console.log('✅ 是否为快捷方式:', shortcut.isShortcut(testLink));

  // 4. 获取特殊文件夹
  console.log('\n4. 获取特殊文件夹');
  console.log('─────────────────────────────');

  const desktop = shortcut.getSpecialFolder('Desktop');
  console.log('✅ 桌面路径:', desktop);

  const startMenu = shortcut.getSpecialFolder('Programs');
  console.log('✅ 开始菜单:', startMenu);

  const startup = shortcut.getSpecialFolder('Startup');
  console.log('✅ 启动文件夹:', startup);

  // 5. 创建带图标的快捷方式
  console.log('\n5. 创建带图标的快捷方式');
  console.log('─────────────────────────────');

  const iconLink = path.join(__dirname, 'notepad-icon.lnk');
  shortcut.create(iconLink, {
    target: 'C:\\Windows\\System32\\notepad.exe',
    description: '带图标的记事本',
    icon: 'C:\\Windows\\System32\\notepad.exe',
    iconIndex: 0
  });

  console.log('✅ 创建带图标快捷方式');

  // 6. 创建带快捷键的快捷方式
  console.log('\n6. 创建带快捷键的快捷方式');
  console.log('─────────────────────────────');

  const hotkeyLink = path.join(__dirname, 'notepad-hotkey.lnk');
  shortcut.create(hotkeyLink, {
    target: 'C:\\Windows\\System32\\notepad.exe',
    description: '带快捷键的记事本',
    hotkey: 'Ctrl+Alt+N'
  });

  console.log('✅ 创建带快捷键快捷方式 (Ctrl+Alt+N)');

  // 7. 在桌面创建快捷方式（可选，已注释）
  console.log('\n7. 在桌面创建快捷方式');
  console.log('─────────────────────────────');
  console.log('   (已跳过，取消注释以启用)');
  
  // 取消注释以在桌面创建快捷方式
  // shortcut.createOnDesktop('我的应用', {
  //   target: 'C:\\Windows\\System32\\notepad.exe',
  //   description: '桌面快捷方式'
  // });

  // 8. 清理测试文件
  console.log('\n8. 清理');
  console.log('─────────────────────────────');

  shortcut.remove(testLink);
  console.log('✅ 删除:', testLink);

  shortcut.remove(iconLink);
  console.log('✅ 删除:', iconLink);

  shortcut.remove(hotkeyLink);
  console.log('✅ 删除:', hotkeyLink);

  console.log('\n演示完成！');

} catch (error) {
  console.error('错误:', error.message);
  console.error(error.stack);
}
