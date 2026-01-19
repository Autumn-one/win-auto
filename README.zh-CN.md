# win-auto

> 简单的 Windows 自动化库 - **零编译**，开箱即用

Node.js 版的 Windows 自动化工具，类似 Python 的 pyautogui，但更轻量、更快、安装更简单！

## ✨ 特性

- 🚀 **零编译** - 基于 koffi，预编译二进制，`npm install` 即用
- 🎯 **简单易用** - API 设计简洁直观
- ⚡ **性能优秀** - 直接调用 Windows API
- 📦 **轻量级** - 只依赖 koffi
- 💪 **TypeScript 支持** - 完整的类型定义
- 🔧 **功能完整** - 鼠标、键盘、窗口、屏幕

## 📦 安装

```bash
npm install win-auto
```

## 🚀 快速开始

```javascript
const { mouse, keyboard, window, screen } = require('win-auto');

// 鼠标操作
mouse.move(100, 200);           // 移动鼠标
await mouse.moveTo(500, 500);   // 平滑移动
mouse.click('left');            // 点击
await mouse.drag(800, 600);     // 拖拽
mouse.scroll(5);                // 滚轮

// 键盘操作
await keyboard.type('Hello!');  // 输入文本
await keyboard.press('enter');  // 按键
await keyboard.hotkey('ctrl', 'c'); // 组合键

// 窗口操作
const win = window.find('记事本');
win.activate();                 // 激活窗口
win.resize(800, 600);           // 调整大小
win.maximize();                 // 最大化

// 屏幕信息
const { width, height } = screen.size();
```

## 📖 详细文档

### 鼠标控制 (mouse)

```javascript
const { mouse } = require('win-auto');

// 获取位置
const pos = mouse.position();
console.log(pos); // { x: 100, y: 200 }

// 移动鼠标
mouse.move(500, 500);                    // 瞬间移动
await mouse.moveTo(800, 600, 1000);      // 1秒内平滑移动

// 点击
mouse.click('left');                     // 左键点击
mouse.click('right', 100, 200);          // 在指定位置右键点击
mouse.doubleClick();                     // 双击

// 按下和释放
mouse.down('left');                      // 按下左键
mouse.up('left');                        // 释放左键

// 拖拽
await mouse.drag(800, 600);              // 拖拽到指定位置
await mouse.drag(800, 600, 'left', 1000); // 1秒内拖拽

// 滚轮
mouse.scroll(5);                         // 向上滚动
mouse.scroll(-5);                        // 向下滚动
```

### 键盘控制 (keyboard)

```javascript
const { keyboard } = require('win-auto');

// 输入文本
await keyboard.type('Hello World!');     // 带延迟输入
await keyboard.write('Fast typing');     // 快速输入

// 按键
await keyboard.press('enter');           // 按回车
await keyboard.press('a');               // 按 A 键

// 组合键
await keyboard.hotkey('ctrl', 'c');      // 复制
await keyboard.hotkey('ctrl', 'v');      // 粘贴
await keyboard.hotkey('ctrl', 'alt', 'delete'); // Ctrl+Alt+Del

// 按下和释放
keyboard.down('shift');                  // 按下 Shift
await keyboard.press('a');               // 按 A（输入大写 A）
keyboard.up('shift');                    // 释放 Shift
```

**支持的按键：**
- 字母: `a-z`
- 数字: `0-9`
- 功能键: `f1-f12`
- 控制键: `enter`, `tab`, `space`, `backspace`, `delete`, `escape`
- 修饰键: `shift`, `ctrl`, `alt`, `win`
- 方向键: `left`, `up`, `right`, `down`
- 其他: `home`, `end`, `pageup`, `pagedown`, `insert`, `capslock`

### 窗口管理 (window)

```javascript
const { window } = require('win-auto');

// 查找窗口（支持部分匹配）
const notepad = window.find('记事本');
if (notepad) {
  // 获取信息
  console.log(notepad.getTitle());       // 窗口标题
  console.log(notepad.getRect());        // { x, y, width, height }
  console.log(notepad.isVisible());      // 是否可见
  
  // 激活窗口
  notepad.activate();
  
  // 移动和调整大小
  notepad.move(100, 100);                // 移动到指定位置
  notepad.resize(800, 600);              // 调整大小
  notepad.setRect(100, 100, 800, 600);   // 同时设置位置和大小
  
  // 窗口状态
  notepad.maximize();                    // 最大化
  notepad.minimize();                    // 最小化
  notepad.restore();                     // 恢复
  notepad.hide();                        // 隐藏
  notepad.show();                        // 显示
}

// 获取所有窗口
const windows = window.getAll();
windows.forEach(win => {
  console.log(win.getTitle());
});

// 获取当前活动窗口
const active = window.getActive();
console.log(active.getTitle());
```

### 屏幕信息 (screen)

```javascript
const { screen } = require('win-auto');

// 获取屏幕尺寸
const { width, height } = screen.size();
console.log(`分辨率: ${width}x${height}`);

// 单独获取
console.log(screen.width());   // 1920
console.log(screen.height());  // 1080
```

## 🎯 实战示例

### 示例 1：自动化打开记事本并输入

```javascript
const { keyboard, window } = require('win-auto');
const { exec } = require('child_process');

async function demo() {
  // 打开记事本
  exec('notepad.exe');
  await new Promise(r => setTimeout(r, 1000));
  
  // 查找并激活窗口
  const notepad = window.find('记事本');
  notepad.activate();
  
  // 输入文本
  await keyboard.type('Hello from win-auto!');
  await keyboard.press('enter');
  await keyboard.type('这是一个自动化演示。');
  
  // 保存（Ctrl+S）
  await keyboard.hotkey('ctrl', 's');
}

demo();
```

### 示例 2：鼠标画图

```javascript
const { mouse } = require('win-auto');

async function drawSquare() {
  const x = 500, y = 500, size = 200;
  
  mouse.move(x, y);
  await mouse.moveTo(x + size, y, 500);
  await mouse.moveTo(x + size, y + size, 500);
  await mouse.moveTo(x, y + size, 500);
  await mouse.moveTo(x, y, 500);
}

drawSquare();
```

### 示例 3：窗口管理

```javascript
const { window } = require('win-auto');

// 查找所有浏览器窗口
const windows = window.getAll();
const browsers = windows.filter(win => {
  const title = win.getTitle().toLowerCase();
  return title.includes('chrome') || 
         title.includes('firefox') || 
         title.includes('edge');
});

console.log(`找到 ${browsers.length} 个浏览器窗口`);

// 排列窗口
browsers.forEach((win, i) => {
  win.setRect(i * 100, i * 100, 800, 600);
});
```

## 🔧 运行示例

```bash
# 鼠标演示
node examples/mouse-demo.js

# 键盘演示
node examples/keyboard-demo.js

# 完整演示
node examples/complete-demo.js
```

## ⚠️ 注意事项

1. **仅支持 Windows** - 本库使用 Windows API
2. **Node.js 版本** - 需要 >= 14.0.0
3. **权限** - 某些操作可能需要管理员权限
4. **中文输入** - 当前版本对中文输入支持有限，建议使用剪贴板方式
5. **自动化测试** - 使用时注意不要干扰用户正常操作

## 🆚 对比其他库

| 特性 | win-auto | robotjs | nut.js |
|------|----------------|---------|--------|
| 安装 | ✅ 零编译 | ❌ 需要编译 | ❌ 需要编译 |
| 性能 | ✅ 优秀 | ✅ 优秀 | ✅ 优秀 |
| 维护 | ✅ 活跃 | ⚠️ 不活跃 | ✅ 活跃 |
| Windows | ✅ 完整支持 | ✅ 支持 | ✅ 支持 |
| 跨平台 | ❌ 仅 Windows | ✅ 是 | ✅ 是 |
| 依赖 | 1 个 | 多个 | 多个 |

## 🛠️ 技术实现

- 基于 [koffi](https://github.com/Koromix/koffi) FFI 库
- 直接调用 Windows API (user32.dll, kernel32.dll)
- 零编译，预编译二进制文件
- 性能接近原生 C++ addon

## 📝 开发计划

- [ ] 剪贴板操作
- [ ] 屏幕截图
- [ ] 图像识别（结合 OCR）
- [ ] 进程管理
- [ ] 更好的中文输入支持
- [ ] 录制和回放功能

## 📄 许可证

MIT

## 🙏 致谢

- [koffi](https://github.com/Koromix/koffi) - 优秀的 FFI 库
- [pyautogui](https://github.com/asweigart/pyautogui) - API 设计灵感
- [robotjs](https://github.com/octalmage/robotjs) - 功能参考

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📮 联系方式

如有问题或建议，请提交 Issue。
