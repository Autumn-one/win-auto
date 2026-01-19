/**
 * win-auto 完整功能演示
 * 展示所有主要功能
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

async function demo() {
  console.log('╔════════════════════════════════════════╗');
  console.log('║   win-auto v0.3.0 完整功能演示         ║');
  console.log('╚════════════════════════════════════════╝\n');

  // 1. 系统信息
  console.log('📊 1. 系统信息');
  console.log('─'.repeat(40));
  const sysInfo = system.getSystemInfo();
  const memInfo = system.getMemoryInfo();
  console.log(`操作系统: ${sysInfo.type} ${sysInfo.release}`);
  console.log(`主机名: ${sysInfo.hostname}`);
  console.log(`内存使用: ${memInfo.usedPercent}%`);
  console.log(`运行时间: ${sysInfo.uptimeFormatted}\n`);

  // 2. 鼠标和键盘
  console.log('🖱️  2. 鼠标和键盘');
  console.log('─'.repeat(40));
  const pos = mouse.position();
  console.log(`当前鼠标位置: (${pos.x}, ${pos.y})`);
  console.log(`屏幕分辨率: ${screen.width()}x${screen.height()}\n`);

  // 3. 窗口管理
  console.log('🪟 3. 窗口管理');
  console.log('─'.repeat(40));
  const windows = window.getAll();
  console.log(`当前打开窗口数: ${windows.length}`);
  if (windows.length > 0) {
    console.log(`活动窗口: ${window.getActive()?.getTitle() || '无'}\n`);
  }

  // 4. 剪贴板
  console.log('📋 4. 剪贴板');
  console.log('─'.repeat(40));
  const originalClip = clipboard.getText();
  clipboard.setText('win-auto 测试');
  console.log(`剪贴板内容: ${clipboard.getText()}`);
  if (originalClip) clipboard.setText(originalClip);
  console.log();

  // 5. 屏幕截图
  console.log('📸 5. 屏幕截图');
  console.log('─'.repeat(40));
  const screenData = screenshot.captureScreen();
  if (screenData) {
    console.log(`截图成功: ${screenData.width}x${screenData.height}`);
    console.log(`数据大小: ${file.formatSize(screenData.data.length)}\n`);
  }

  // 6. 进程管理
  console.log('⚙️  6. 进程管理');
  console.log('─'.repeat(40));
  const processes = await processModule.getAll();
  console.log(`运行中的进程: ${processes.length} 个`);
  const explorerRunning = await processModule.isRunning('explorer');
  console.log(`Explorer 状态: ${explorerRunning ? '运行中' : '未运行'}\n`);

  // 7. 颜色拾取
  console.log('🎨 7. 颜色拾取');
  console.log('─'.repeat(40));
  const color = utils.getPixelColor(0, 0);
  if (color) {
    console.log(`屏幕左上角颜色: ${color.hex}`);
    console.log(`RGB: (${color.r}, ${color.g}, ${color.b})\n`);
  }

  // 8. 文件操作
  console.log('📁 8. 文件操作');
  console.log('─'.repeat(40));
  const testFile = file.join(__dirname, '../test-temp.txt');
  await file.write(testFile, 'Hello win-auto!');
  console.log(`文件已创建: ${testFile}`);
  const content = await file.read(testFile);
  console.log(`文件内容: ${content}`);
  await file.remove(testFile);
  console.log(`文件已删除\n`);

  // 9. 音频
  console.log('🔊 9. 音频');
  console.log('─'.repeat(40));
  console.log('播放提示音...');
  await audio.beep(800, 200);
  console.log('完成\n');

  // 10. 通知
  console.log('🔔 10. 通知');
  console.log('─'.repeat(40));
  console.log('发送系统通知...');
  await notification.info('win-auto', '功能演示完成！');
  console.log('通知已发送\n');

  // 11. WebView
  console.log('🌐 11. WebView');
  console.log('─'.repeat(40));
  console.log('准备显示 WebView 面板...');
  await utils.sleep(1000);

  // 创建漂亮的总结页面
  const summaryHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>win-auto 功能演示</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Microsoft YaHei', 'Segoe UI', Arial, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 40px;
      min-height: 100vh;
    }
    
    .container {
      max-width: 900px;
      margin: 0 auto;
      background: white;
      border-radius: 20px;
      padding: 40px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
    }
    
    h1 {
      color: #667eea;
      font-size: 36px;
      margin-bottom: 10px;
      text-align: center;
    }
    
    .version {
      text-align: center;
      color: #999;
      margin-bottom: 40px;
      font-size: 18px;
    }
    
    .features {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }
    
    .feature {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 10px;
      text-align: center;
      transition: transform 0.3s, box-shadow 0.3s;
    }
    
    .feature:hover {
      transform: translateY(-5px);
      box-shadow: 0 5px 20px rgba(102, 126, 234, 0.3);
    }
    
    .feature-icon {
      font-size: 48px;
      margin-bottom: 10px;
    }
    
    .feature-name {
      font-weight: bold;
      color: #333;
      margin-bottom: 5px;
    }
    
    .feature-desc {
      font-size: 12px;
      color: #666;
    }
    
    .stats {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px;
      border-radius: 15px;
      margin-bottom: 30px;
    }
    
    .stats h2 {
      margin-bottom: 20px;
      font-size: 24px;
    }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 20px;
    }
    
    .stat-item {
      text-align: center;
    }
    
    .stat-value {
      font-size: 32px;
      font-weight: bold;
      margin-bottom: 5px;
    }
    
    .stat-label {
      font-size: 14px;
      opacity: 0.9;
    }
    
    .footer {
      text-align: center;
      padding-top: 30px;
      border-top: 2px solid #eee;
    }
    
    .footer button {
      background: #667eea;
      color: white;
      border: none;
      padding: 15px 40px;
      border-radius: 8px;
      font-size: 16px;
      cursor: pointer;
      transition: all 0.3s;
    }
    
    .footer button:hover {
      background: #5568d3;
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>🎉 win-auto</h1>
    <div class="version">v0.3.0 - 功能完整的 Windows 自动化库</div>
    
    <div class="stats">
      <h2>📊 系统信息</h2>
      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-value">${sysInfo.type}</div>
          <div class="stat-label">操作系统</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">${memInfo.usedPercent}%</div>
          <div class="stat-label">内存使用</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">${processes.length}</div>
          <div class="stat-label">运行进程</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">${windows.length}</div>
          <div class="stat-label">打开窗口</div>
        </div>
      </div>
    </div>
    
    <div class="features">
      <div class="feature">
        <div class="feature-icon">🖱️</div>
        <div class="feature-name">鼠标控制</div>
        <div class="feature-desc">移动、点击、拖拽</div>
      </div>
      <div class="feature">
        <div class="feature-icon">⌨️</div>
        <div class="feature-name">键盘控制</div>
        <div class="feature-desc">输入、按键、组合键</div>
      </div>
      <div class="feature">
        <div class="feature-icon">🪟</div>
        <div class="feature-name">窗口管理</div>
        <div class="feature-desc">查找、控制、操作</div>
      </div>
      <div class="feature">
        <div class="feature-icon">📋</div>
        <div class="feature-name">剪贴板</div>
        <div class="feature-desc">读写、清空</div>
      </div>
      <div class="feature">
        <div class="feature-icon">📸</div>
        <div class="feature-name">屏幕截图</div>
        <div class="feature-desc">全屏、区域</div>
      </div>
      <div class="feature">
        <div class="feature-icon">⚙️</div>
        <div class="feature-name">进程管理</div>
        <div class="feature-desc">查找、启动、终止</div>
      </div>
      <div class="feature">
        <div class="feature-icon">💻</div>
        <div class="feature-name">系统信息</div>
        <div class="feature-desc">CPU、内存、磁盘</div>
      </div>
      <div class="feature">
        <div class="feature-icon">🎨</div>
        <div class="feature-name">实用工具</div>
        <div class="feature-desc">颜色、等待、重试</div>
      </div>
      <div class="feature">
        <div class="feature-icon">🎬</div>
        <div class="feature-name">录制回放</div>
        <div class="feature-desc">录制、保存、回放</div>
      </div>
      <div class="feature">
        <div class="feature-icon">👂</div>
        <div class="feature-name">事件监听</div>
        <div class="feature-desc">键盘、鼠标</div>
      </div>
      <div class="feature">
        <div class="feature-icon">🌐</div>
        <div class="feature-name">WebView</div>
        <div class="feature-desc">HTML、URL</div>
      </div>
      <div class="feature">
        <div class="feature-icon">🔔</div>
        <div class="feature-name">通知</div>
        <div class="feature-desc">系统通知</div>
      </div>
      <div class="feature">
        <div class="feature-icon">📁</div>
        <div class="feature-name">文件操作</div>
        <div class="feature-desc">读写、复制、搜索</div>
      </div>
      <div class="feature">
        <div class="feature-icon">🔊</div>
        <div class="feature-name">音频</div>
        <div class="feature-desc">播放、提示音</div>
      </div>
    </div>
    
    <div class="footer">
      <p style="margin-bottom: 20px; color: #666;">
        ✨ 零编译 | 🚀 高性能 | 📦 轻量级 | 💪 TypeScript 支持
      </p>
      <button onclick="window.close()">关闭</button>
    </div>
  </div>
</body>
</html>
`;

  const view = await webview.showHTML(summaryHTML, {
    title: 'win-auto 功能演示',
    width: 1000,
    height: 800
  });

  console.log('WebView 已打开，等待关闭...\n');
  await view.wait();

  console.log('╔════════════════════════════════════════╗');
  console.log('║   演示完成！感谢使用 win-auto         ║');
  console.log('╚════════════════════════════════════════╝');
}

demo().catch(console.error);
