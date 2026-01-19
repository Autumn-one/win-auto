# win-auto

> 功能强大的 Windows 自动化库 - **零编译**，开箱即用

基于 [koffi](https://github.com/Koromix/koffi) 的 Windows 自动化库，类似 Python 的 pyautogui，但更快、更轻量！

## ✨ 特性

- 🚀 **零编译** - 使用 koffi 预编译二进制，`npm install` 即用
- 🎯 **功能完整** - 鼠标、键盘、窗口、剪贴板、截图、进程、系统信息
- ⚡ **性能优秀** - 直接调用 Windows API，性能接近原生
- 📦 **轻量级** - 只依赖 koffi，无其他依赖
- 💪 **TypeScript 支持** - 完整的类型定义
- 🌏 **中文支持** - 智能输入，自动处理中文
- 🎬 **录制回放** - 录制操作并回放
- 🌐 **WebView 支持** - 轻量级 Web 界面

## 📦 安装

```bash
npm install win-auto
```

## 🚀 快速开始

```javascript
const { mouse, keyboard, window, clipboard, screenshot, webview } = require('win-auto');

// 鼠标操作
mouse.move(100, 200);
await mouse.moveTo(500, 500, 1000);
mouse.click('left');

// 键盘操作
await keyboard.type('Hello World!');
await keyboard.typeAuto('支持中文！');  // 自动使用剪贴板
await keyboard.hotkey('ctrl', 'c');

// 窗口操作
const win = window.find('记事本');
win.activate();
win.resize(800, 600);

// 剪贴板
clipboard.setText('Hello!');
const text = clipboard.getText();

// 截图
await screenshot.capture('screenshot.bmp');

// WebView
await webview.showMessage('Hello from WebView!');
```

## 📖 完整功能

### 🖱️ 鼠标控制

```javascript
const { mouse } = require('win-auto');

// 获取位置
const pos = mouse.position();

// 移动
mouse.move(500, 500);                    // 瞬间移动
await mouse.moveTo(800, 600, 1000);      // 1秒内平滑移动

// 点击
mouse.click('left');                     // 左键点击
mouse.click('right', 100, 200);          // 在指定位置右键点击
mouse.doubleClick();                     // 双击

// 拖拽
await mouse.drag(800, 600);              // 拖拽到指定位置

// 滚轮
mouse.scroll(5);                         // 向上滚动
mouse.scroll(-5);                        // 向下滚动
```

### ⌨️ 键盘控制

```javascript
const { keyboard } = require('win-auto');

// 输入文本
await keyboard.type('Hello World!');     // 英文输入
await keyboard.typeAuto('你好世界！');   // 智能输入（自动处理中文）
await keyboard.typeWithClipboard('中文'); // 使用剪贴板输入

// 按键
await keyboard.press('enter');
await keyboard.press('a');

// 组合键
await keyboard.hotkey('ctrl', 'c');      // 复制
await keyboard.hotkey('ctrl', 'v');      // 粘贴
await keyboard.hotkey('ctrl', 'alt', 'delete');

// 按下和释放
keyboard.down('shift');
await keyboard.press('a');
keyboard.up('shift');
```

### 🪟 窗口管理

```javascript
const { window } = require('win-auto');

// 查找窗口
const notepad = window.find('记事本');

// 获取信息
console.log(notepad.getTitle());
console.log(notepad.getRect());
console.log(notepad.isVisible());

// 激活和操作
notepad.activate();
notepad.move(100, 100);
notepad.resize(800, 600);
notepad.setRect(100, 100, 800, 600);

// 窗口状态
notepad.maximize();
notepad.minimize();
notepad.restore();
notepad.hide();
notepad.show();

// 高级功能
notepad.setTopmost(true);                // 置顶
notepad.setOpacity(200);                 // 设置透明度 (0-255)
notepad.flash(3);                        // 闪烁 3 次
notepad.close();                         // 关闭窗口

// 获取所有窗口
const windows = window.getAll();

// 获取当前活动窗口
const active = window.getActive();
```

### 📋 剪贴板操作

```javascript
const { clipboard } = require('win-auto');

// 读写文本
clipboard.setText('Hello World!');
const text = clipboard.getText();

// 检查和清空
if (clipboard.hasText()) {
  clipboard.clear();
}
```

### 📸 屏幕截图

```javascript
const { screenshot } = require('win-auto');

// 全屏截图
await screenshot.capture('fullscreen.bmp');

// 区域截图
await screenshot.capture('region.bmp', {
  x: 100,
  y: 100,
  width: 800,
  height: 600
});

// 获取截图数据
const screen = screenshot.captureScreen();
console.log(screen.width, screen.height);
// screen.data 是 Buffer (RGBA 格式)
```

### 🔧 进程管理

```javascript
const { process } = require('win-auto');

// 获取所有进程
const processes = await process.getAll();

// 查找进程
const notepads = await process.find('notepad');

// 启动进程
const child = process.start('notepad.exe');
console.log(child.pid);

// 终止进程
process.kill(child.pid);
await process.killByName('notepad');

// 检查进程
const running = await process.isRunning('explorer');
const exists = await process.exists(1234);

// 获取进程信息
const info = await process.getInfo(child.pid);
console.log(info.name, info.path, info.memoryUsage);
```

### 💻 系统信息

```javascript
const { system } = require('win-auto');

// CPU 信息
const cpuInfo = system.getCPUInfo();
const cpuUsage = await system.getSystemCPUUsage();

// 内存信息
const memInfo = system.getMemoryInfo();
console.log(`内存使用: ${memInfo.usedPercent}%`);

// 磁盘信息
const disks = await system.getDiskInfo();
disks.forEach(disk => {
  console.log(`${disk.drive}: ${disk.usedPercent}% 已用`);
});

// 系统信息
const sysInfo = system.getSystemInfo();
console.log(sysInfo.platform, sysInfo.release);

// 网络接口
const networks = system.getNetworkInfo();

// 完整状态
const status = await system.getStatus();
```

### 🛠️ 实用工具

```javascript
const { utils } = require('win-auto');

// 延迟
await utils.sleep(1000);
await utils.randomSleep(500, 1500);

// 颜色拾取
const color = utils.getPixelColor(100, 200);
console.log(color.hex);  // #FF5733

const cursorColor = utils.getColorAtCursor();

// 颜色转换
const rgb = utils.hexToRgb('#FF5733');
const hex = utils.rgbToHex(255, 87, 51);

// 颜色匹配
const match = utils.colorMatch(color1, color2, 10);

// 等待条件
await utils.waitForColor(100, 200, { r: 255, g: 0, b: 0 });
await utils.waitFor(() => window.find('记事本') !== null);

// 重试机制
await utils.retry(async () => {
  // 可能失败的操作
}, { retries: 3, delay: 1000 });

// 几何计算
const dist = utils.distance({ x: 0, y: 0 }, { x: 100, y: 100 });
const inRect = utils.pointInRect({ x: 50, y: 50 }, { x: 0, y: 0, width: 100, height: 100 });
const randomPt = utils.randomPoint({ x: 0, y: 0, width: 800, height: 600 });
```

### 🎬 录制和回放

```javascript
const { recorder } = require('win-auto');

// 开始录制
recorder.start();

// ... 进行一些操作 ...

// 停止录制
const events = recorder.stop();

// 保存录制
recorder.save('recording.json');

// 加载录制
recorder.load('recording.json');

// 回放
await recorder.play({ speed: 1.0 });

// 获取统计信息
const stats = recorder.getStats();
console.log(`录制了 ${stats.totalEvents} 个事件`);
```

### 👂 事件监听

```javascript
const { listener } = require('win-auto');

// 键盘监听
listener.keyboard.on((event) => {
  console.log(event.type, event.key);
  
  // 返回 false 可阻止事件传播
  if (event.key === 'f1') {
    return false;  // 阻止 F1 键
  }
});

// 鼠标监听
listener.mouse.on((event) => {
  console.log(event.type, event.x, event.y);
  
  // 阻止右键点击
  if (event.button === 'right') {
    return false;
  }
});

// 停止监听
listener.keyboard.stop();
listener.mouse.stop();
```

### 🌐 WebView 界面

```javascript
const { webview } = require('win-auto');

// 显示消息框
await webview.showMessage('欢迎使用 win-auto！', {
  title: '欢迎',
  width: 500,
  height: 300
});

// 显示自定义 HTML
const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: Arial, sans-serif;
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }
    .container {
      background: white;
      padding: 40px;
      border-radius: 10px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.2);
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Hello from WebView!</h1>
    <button onclick="alert('Clicked!')">点击我</button>
  </div>
</body>
</html>
`;

const view = await webview.showHTML(html, {
  title: '自定义页面',
  width: 800,
  height: 600
});

// 等待窗口关闭
await view.wait();

// 显示网页
await webview.showURL('https://www.example.com', {
  title: '网页浏览器',
  width: 1024,
  height: 768
});

// 显示确认框
const confirmed = await webview.showConfirm('确定要继续吗？', {
  title: '确认'
});

// 使用 WebView 类
const customView = new webview.WebView({
  title: '我的应用',
  width: 800,
  height: 600,
  resizable: true
});

await customView.show('<h1>Hello!</h1>');
await customView.wait();
customView.close();
```

## 🎯 实战示例

### 自动化打开记事本并输入

```javascript
const { keyboard, window, process } = require('win-auto');

async function demo() {
  // 启动记事本
  const child = process.start('notepad.exe');
  await new Promise(r => setTimeout(r, 1000));
  
  // 查找并激活窗口
  const notepad = window.find('记事本');
  notepad.activate();
  
  // 输入文本（自动处理中文）
  await keyboard.typeAuto('Hello from win-auto!');
  await keyboard.press('enter');
  await keyboard.typeAuto('这是一个自动化演示。');
  
  // 保存
  await keyboard.hotkey('ctrl', 's');
}

demo();
```

### 屏幕监控和颜色检测

```javascript
const { utils, screenshot } = require('win-auto');

async function monitor() {
  // 等待特定位置出现红色
  const found = await utils.waitForColor(
    500, 500,
    { r: 255, g: 0, b: 0 },
    { timeout: 10000, tolerance: 20 }
  );
  
  if (found) {
    // 截图保存
    await screenshot.capture('red-detected.bmp');
    console.log('检测到红色！');
  }
}

monitor();
```

### 进程监控和自动重启

```javascript
const { process, utils } = require('win-auto');

async function keepAlive(processName) {
  while (true) {
    const running = await process.isRunning(processName);
    
    if (!running) {
      console.log(`${processName} 未运行，正在启动...`);
      process.start(processName);
    }
    
    await utils.sleep(5000);  // 每 5 秒检查一次
  }
}

keepAlive('notepad.exe');
```

## 🔧 运行示例

```bash
# 鼠标演示
node examples/mouse-demo.js

# 键盘演示
node examples/keyboard-demo.js

# 剪贴板演示
node examples/clipboard-demo.js

# 截图演示
node examples/screenshot-demo.js

# 进程管理演示
node examples/process-demo.js

# 系统信息演示
node examples/system-demo.js

# 实用工具演示
node examples/utils-demo.js

# 录制回放演示
node examples/recorder-demo.js

# WebView 演示
node examples/webview-demo.js

# 完整演示
node examples/complete-demo.js
```

## ⚠️ 注意事项

1. **仅支持 Windows** - 本库使用 Windows API
2. **Node.js 版本** - 需要 >= 14.0.0
3. **权限** - 某些操作可能需要管理员权限
4. **中文输入** - 使用 `typeAuto()` 或 `typeWithClipboard()` 输入中文
5. **截图格式** - 默认保存为 BMP，安装 `sharp` 可支持 PNG

## 📄 License

MIT

## 🙏 致谢

- [koffi](https://github.com/Koromix/koffi) - 优秀的 FFI 库
- [pyautogui](https://github.com/asweigart/pyautogui) - API 设计参考
