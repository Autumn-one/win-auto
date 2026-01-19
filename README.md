# win-auto

> Simple Windows automation library for Node.js - Control mouse, keyboard, windows with **zero compilation**

基于 [koffi](https://github.com/Koromix/koffi) 的 Windows 自动化库，无需编译，开箱即用。

## ✨ 特性

- 🚀 **零编译** - 使用 koffi 预编译二进制，`npm install` 即用
- 🎯 **简单易用** - 类似 Python pyautogui 的 API 设计
- ⚡ **性能优秀** - 直接调用 Windows API，性能接近原生
- 📦 **轻量级** - 只依赖 koffi，无其他依赖
- 💪 **TypeScript 支持** - 完整的类型定义

## 📦 安装

```bash
npm install win-auto
```

## 🚀 快速开始

### 鼠标控制

```javascript
const { mouse } = require('win-auto');

// 获取鼠标位置
const pos = mouse.position();
console.log(pos); // { x: 100, y: 200 }

// 移动鼠标
mouse.move(500, 500);

// 平滑移动（带动画）
await mouse.moveTo(800, 600, 1000); // 1秒内移动到目标位置

// 点击
mouse.click('left');        // 左键点击
mouse.click('right', 100, 200); // 在指定位置右键点击
mouse.doubleClick();        // 双击

// 拖拽
await mouse.drag(800, 600); // 拖拽到指定位置

// 滚轮
mouse.scroll(5);  // 向上滚动
mouse.scroll(-5); // 向下滚动
```

### 键盘控制

```javascript
const { keyboard } = require('win-auto');

// 输入文本
await keyboard.type('Hello World!');

// 快速输入（无延迟）
await keyboard.write('Fast typing');

// 按键
await keyboard.press('enter');
await keyboard.press('a');

// 组合键
await keyboard.hotkey('ctrl', 'c');  // 复制
await keyboard.hotkey('ctrl', 'v');  // 粘贴
await keyboard.hotkey('ctrl', 'alt', 'delete'); // Ctrl+Alt+Del

// 按下和释放
keyboard.down('shift');
keyboard.press('a'); // 输入大写 A
keyboard.up('shift');
```

### 窗口管理

```javascript
const { window } = require('win-auto');

// 查找窗口
const notepad = window.find('记事本');
if (notepad) {
  // 激活窗口
  notepad.activate();
  
  // 获取窗口信息
  console.log(notepad.getTitle());
  console.log(notepad.getRect()); // { x, y, width, height }
  
  // 移动和调整大小
  notepad.move(100, 100);
  notepad.resize(800, 600);
  notepad.setRect(100, 100, 800, 600);
  
  // 窗口状态
  notepad.maximize();  // 最大化
  notepad.minimize();  // 最小化
  notepad.restore();   // 恢复
  notepad.hide();      // 隐藏
  notepad.show();      // 显示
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

### 屏幕信息

```javascript
const { screen } = require('win-auto');

// 获取屏幕尺寸
const { width, height } = screen.size();
console.log(`屏幕分辨率: ${width}x${height}`);

// 单独获取
console.log(screen.width());  // 1920
console.log(screen.height()); // 1080
```

## 📖 完整示例

### 自动化打开记事本并输入文本

```javascript
const { mouse, keyboard, window } = require('win-auto');
const { exec } = require('child_process');

async function automateNotepad() {
  // 1. 打开记事本
  exec('notepad.exe');
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // 2. 查找并激活窗口
  const notepad = window.find('记事本');
  if (!notepad) {
    console.log('未找到记事本窗口');
    return;
  }
  notepad.activate();
  
  // 3. 输入文本
  await keyboard.type('Hello from win-auto!');
  await keyboard.press('enter');
  await keyboard.type('这是一个自动化测试。');
  
  // 4. 保存（Ctrl+S）
  await keyboard.hotkey('ctrl', 's');
}

automateNotepad();
```

## 🎯 支持的按键

字母键: `a-z`  
数字键: `0-9`  
功能键: `f1-f12`  
控制键: `enter`, `tab`, `space`, `backspace`, `delete`, `escape`  
修饰键: `shift`, `ctrl`, `alt`, `win`  
方向键: `left`, `up`, `right`, `down`  
其他: `home`, `end`, `pageup`, `pagedown`, `insert`, `capslock`

完整列表请查看 `keyboard.VK_CODES`

## ⚠️ 注意事项

- 仅支持 Windows 系统
- 需要 Node.js >= 14.0.0
- 某些操作需要管理员权限
- 自动化操作时注意不要干扰用户正常使用

## 📄 License

MIT

## 🙏 致谢

- [koffi](https://github.com/Koromix/koffi) - 优秀的 FFI 库
- [pyautogui](https://github.com/asweigart/pyautogui) - API 设计参考
