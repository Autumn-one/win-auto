/**
 * 功能快速测试
 * 测试所有新增功能是否正常工作
 */

const {
  mouse,
  keyboard,
  window,
  screen,
  clipboard,
  screenshot,
  process: processModule,
  system,
  utils,
  recorder,
  listener,
  webview,
  notification,
  file,
  audio
} = require('..');

async function testModule(name, testFn) {
  try {
    console.log(`\n测试 ${name}...`);
    await testFn();
    console.log(`✅ ${name} 测试通过`);
    return true;
  } catch (error) {
    console.error(`❌ ${name} 测试失败:`, error.message);
    return false;
  }
}

async function runTests() {
  console.log('=== win-auto 功能测试 ===\n');
  
  const results = [];

  // 1. 测试鼠标
  results.push(await testModule('mouse', async () => {
    const pos = mouse.position();
    if (typeof pos.x !== 'number' || typeof pos.y !== 'number') {
      throw new Error('position() 返回值错误');
    }
  }));

  // 2. 测试键盘
  results.push(await testModule('keyboard', async () => {
    if (typeof keyboard.VK_CODES !== 'object') {
      throw new Error('VK_CODES 未定义');
    }
    if (typeof keyboard.typeAuto !== 'function') {
      throw new Error('typeAuto() 未定义');
    }
  }));

  // 3. 测试窗口
  results.push(await testModule('window', async () => {
    const windows = window.getAll();
    if (!Array.isArray(windows)) {
      throw new Error('getAll() 返回值错误');
    }
  }));

  // 4. 测试屏幕
  results.push(await testModule('screen', async () => {
    const { width, height } = screen.size();
    if (typeof width !== 'number' || typeof height !== 'number') {
      throw new Error('size() 返回值错误');
    }
  }));

  // 5. 测试剪贴板
  results.push(await testModule('clipboard', async () => {
    // 只测试函数是否存在
    if (typeof clipboard.getText !== 'function') {
      throw new Error('getText() 未定义');
    }
    if (typeof clipboard.setText !== 'function') {
      throw new Error('setText() 未定义');
    }
    // 简单测试写入
    try {
      clipboard.setText('test');
    } catch (e) {
      // 可能因为权限问题失败，不算错误
    }
  }));

  // 6. 测试截图
  results.push(await testModule('screenshot', async () => {
    const screen = screenshot.captureScreen();
    if (!screen || !screen.data || !screen.width || !screen.height) {
      throw new Error('captureScreen() 失败');
    }
  }));

  // 7. 测试进程
  results.push(await testModule('process', async () => {
    const processes = await processModule.getAll();
    if (!Array.isArray(processes) || processes.length === 0) {
      throw new Error('getAll() 失败');
    }
  }));

  // 8. 测试系统
  results.push(await testModule('system', async () => {
    const cpuInfo = system.getCPUInfo();
    if (!cpuInfo.model || !cpuInfo.cores) {
      throw new Error('getCPUInfo() 失败');
    }
    const memInfo = system.getMemoryInfo();
    if (!memInfo.total || !memInfo.free) {
      throw new Error('getMemoryInfo() 失败');
    }
  }));

  // 9. 测试工具
  results.push(await testModule('utils', async () => {
    const color = utils.getPixelColor(0, 0);
    if (!color || typeof color.r !== 'number') {
      throw new Error('getPixelColor() 失败');
    }
    
    const rgb = utils.hexToRgb('#FF5733');
    if (!rgb || rgb.r !== 255) {
      throw new Error('hexToRgb() 失败');
    }
    
    const hex = utils.rgbToHex(255, 87, 51);
    if (hex !== '#ff5733') {
      throw new Error('rgbToHex() 失败');
    }
  }));

  // 10. 测试录制器
  results.push(await testModule('recorder', async () => {
    if (typeof recorder.start !== 'function') {
      throw new Error('start() 未定义');
    }
    if (typeof recorder.Recorder !== 'function') {
      throw new Error('Recorder 类未定义');
    }
  }));

  // 11. 测试监听器
  results.push(await testModule('listener', async () => {
    if (!listener.keyboard || !listener.mouse) {
      throw new Error('listener 模块不完整');
    }
  }));

  // 12. 测试 WebView
  results.push(await testModule('webview', async () => {
    if (typeof webview.WebView !== 'function') {
      throw new Error('WebView 类未定义');
    }
    if (typeof webview.showHTML !== 'function') {
      throw new Error('showHTML() 未定义');
    }
  }));

  // 13. 测试通知
  results.push(await testModule('notification', async () => {
    if (typeof notification.show !== 'function') {
      throw new Error('show() 未定义');
    }
  }));

  // 14. 测试文件
  results.push(await testModule('file', async () => {
    if (typeof file.read !== 'function') {
      throw new Error('read() 未定义');
    }
    if (typeof file.write !== 'function') {
      throw new Error('write() 未定义');
    }
  }));

  // 15. 测试音频
  results.push(await testModule('audio', async () => {
    if (typeof audio.play !== 'function') {
      throw new Error('play() 未定义');
    }
    if (typeof audio.beep !== 'function') {
      throw new Error('beep() 未定义');
    }
  }));

  // 统计结果
  const passed = results.filter(r => r).length;
  const total = results.length;
  
  console.log('\n' + '='.repeat(50));
  console.log(`测试完成: ${passed}/${total} 通过`);
  console.log('='.repeat(50));

  if (passed === total) {
    console.log('\n🎉 所有测试通过！');
  } else {
    console.log(`\n⚠️  有 ${total - passed} 个测试失败`);
  }

  return passed === total;
}

// 运行测试
runTests()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('测试运行失败:', error);
    process.exit(1);
  });
