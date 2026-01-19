/**
 * 键盘和鼠标 Hook 监听模块
 * 使用 Windows Hook API 实现全局监听和事件拦截
 */

const koffi = require('koffi');
const user32 = require('./user32');

// Hook 类型常量
const WH_KEYBOARD_LL = 13;  // 低级键盘 Hook
const WH_MOUSE_LL = 14;     // 低级鼠标 Hook

// 键盘消息类型
const WM_KEYDOWN = 0x0100;
const WM_KEYUP = 0x0101;
const WM_SYSKEYDOWN = 0x0104;
const WM_SYSKEYUP = 0x0105;

// 鼠标消息类型
const WM_LBUTTONDOWN = 0x0201;
const WM_LBUTTONUP = 0x0202;
const WM_RBUTTONDOWN = 0x0204;
const WM_RBUTTONUP = 0x0205;
const WM_MBUTTONDOWN = 0x0207;
const WM_MBUTTONUP = 0x0208;
const WM_MOUSEWHEEL = 0x020A;
const WM_MOUSEMOVE = 0x0200;

// 虚拟键码到键名的映射
const VK_TO_KEY = {};
Object.entries(require('./keyboard').VK_CODES).forEach(([key, vk]) => {
  VK_TO_KEY[vk] = key;
});

/**
 * 键盘监听器类
 */
class KeyboardListener {
  constructor() {
    this.hookHandle = null;
    this.hookCallback = null;
    this.listeners = [];
    this.isRunning = false;
  }

  /**
   * 添加监听器
   * @param {Function} callback - 回调函数 (event) => boolean
   *   event: { type: 'keydown'|'keyup', key: string, vkCode: number }
   *   返回 false 可以阻止事件传播（类似 preventDefault）
   */
  on(callback) {
    this.listeners.push(callback);
    
    // 如果还没启动，自动启动
    if (!this.isRunning) {
      this.start();
    }
  }

  /**
   * 移除监听器
   */
  off(callback) {
    const index = this.listeners.indexOf(callback);
    if (index > -1) {
      this.listeners.splice(index, 1);
    }
    
    // 如果没有监听器了，自动停止
    if (this.listeners.length === 0 && this.isRunning) {
      this.stop();
    }
  }

  /**
   * 启动监听
   */
  start() {
    if (this.isRunning) {
      return;
    }

    // 创建 Hook 回调
    this.hookCallback = koffi.register((nCode, wParam, lParam) => {
      if (nCode >= 0) {
        const kbd = user32.readKBDLLHOOKSTRUCT(lParam);
        
        // 确定事件类型
        let type;
        if (wParam === WM_KEYDOWN || wParam === WM_SYSKEYDOWN) {
          type = 'keydown';
        } else if (wParam === WM_KEYUP || wParam === WM_SYSKEYUP) {
          type = 'keyup';
        }
        
        if (type) {
          const event = {
            type,
            key: VK_TO_KEY[kbd.vkCode] || `vk_${kbd.vkCode}`,
            vkCode: kbd.vkCode,
            scanCode: kbd.scanCode,
            time: kbd.time
          };
          
          // 调用所有监听器
          let shouldBlock = false;
          for (const listener of this.listeners) {
            try {
              const result = listener(event);
              if (result === false) {
                shouldBlock = true;
              }
            } catch (err) {
              console.error('Keyboard listener error:', err);
            }
          }
          
          // 如果返回 false，阻止事件传播
          if (shouldBlock) {
            return 1;
          }
        }
      }
      
      // 传递给下一个 Hook
      return user32.CallNextHookEx(null, nCode, wParam, lParam);
    }, koffi.pointer(user32.LowLevelKeyboardProc));

    // 安装 Hook
    this.hookHandle = user32.SetWindowsHookExW(
      WH_KEYBOARD_LL,
      this.hookCallback,
      null,
      0
    );

    if (!this.hookHandle) {
      throw new Error('Failed to install keyboard hook');
    }

    this.isRunning = true;

    // 启动消息循环
    this._startMessageLoop();
  }

  /**
   * 停止监听
   */
  stop() {
    if (!this.isRunning) {
      return;
    }

    if (this.hookHandle) {
      user32.UnhookWindowsHookEx(this.hookHandle);
      this.hookHandle = null;
    }

    if (this.hookCallback) {
      koffi.unregister(this.hookCallback);
      this.hookCallback = null;
    }

    this.isRunning = false;
    this._stopMessageLoop();
  }

  /**
   * 启动消息循环（保持程序运行）
   */
  _startMessageLoop() {
    if (this.messageLoopTimer) {
      return;
    }

    // 使用定时器保持事件循环活跃
    this.messageLoopTimer = setInterval(() => {
      // 处理 Windows 消息
      const msg = {};
      while (user32.PeekMessageW(msg, null, 0, 0, 1)) {
        user32.TranslateMessage(msg);
        user32.DispatchMessageW(msg);
      }
    }, 10);
  }

  /**
   * 停止消息循环
   */
  _stopMessageLoop() {
    if (this.messageLoopTimer) {
      clearInterval(this.messageLoopTimer);
      this.messageLoopTimer = null;
    }
  }
}

/**
 * 鼠标监听器类
 */
class MouseListener {
  constructor() {
    this.hookHandle = null;
    this.hookCallback = null;
    this.listeners = [];
    this.isRunning = false;
  }

  /**
   * 添加监听器
   * @param {Function} callback - 回调函数 (event) => boolean
   *   event: { type: 'move'|'click'|'down'|'up'|'wheel', button: 'left'|'right'|'middle', x: number, y: number, delta: number }
   *   返回 false 可以阻止事件传播
   */
  on(callback) {
    this.listeners.push(callback);
    
    if (!this.isRunning) {
      this.start();
    }
  }

  /**
   * 移除监听器
   */
  off(callback) {
    const index = this.listeners.indexOf(callback);
    if (index > -1) {
      this.listeners.splice(index, 1);
    }
    
    if (this.listeners.length === 0 && this.isRunning) {
      this.stop();
    }
  }

  /**
   * 启动监听
   */
  start() {
    if (this.isRunning) {
      return;
    }

    this.hookCallback = koffi.register((nCode, wParam, lParam) => {
      if (nCode >= 0) {
        const mouse = user32.readMSLLHOOKSTRUCT(lParam);
        
        let event = {
          x: mouse.pt.x,
          y: mouse.pt.y,
          time: mouse.time
        };
        
        // 确定事件类型和按钮
        switch (wParam) {
          case WM_MOUSEMOVE:
            event.type = 'move';
            break;
          case WM_LBUTTONDOWN:
            event.type = 'down';
            event.button = 'left';
            break;
          case WM_LBUTTONUP:
            event.type = 'up';
            event.button = 'left';
            break;
          case WM_RBUTTONDOWN:
            event.type = 'down';
            event.button = 'right';
            break;
          case WM_RBUTTONUP:
            event.type = 'up';
            event.button = 'right';
            break;
          case WM_MBUTTONDOWN:
            event.type = 'down';
            event.button = 'middle';
            break;
          case WM_MBUTTONUP:
            event.type = 'up';
            event.button = 'middle';
            break;
          case WM_MOUSEWHEEL:
            event.type = 'wheel';
            event.delta = (mouse.mouseData >> 16) / 120; // 正数向上，负数向下
            break;
        }
        
        if (event.type) {
          // 调用所有监听器
          let shouldBlock = false;
          for (const listener of this.listeners) {
            try {
              const result = listener(event);
              if (result === false) {
                shouldBlock = true;
              }
            } catch (err) {
              console.error('Mouse listener error:', err);
            }
          }
          
          if (shouldBlock) {
            return 1;
          }
        }
      }
      
      return user32.CallNextHookEx(null, nCode, wParam, lParam);
    }, koffi.pointer(user32.LowLevelMouseProc));

    this.hookHandle = user32.SetWindowsHookExW(
      WH_MOUSE_LL,
      this.hookCallback,
      null,
      0
    );

    if (!this.hookHandle) {
      throw new Error('Failed to install mouse hook');
    }

    this.isRunning = true;
    this._startMessageLoop();
  }

  /**
   * 停止监听
   */
  stop() {
    if (!this.isRunning) {
      return;
    }

    if (this.hookHandle) {
      user32.UnhookWindowsHookEx(this.hookHandle);
      this.hookHandle = null;
    }

    if (this.hookCallback) {
      koffi.unregister(this.hookCallback);
      this.hookCallback = null;
    }

    this.isRunning = false;
    this._stopMessageLoop();
  }

  _startMessageLoop() {
    if (this.messageLoopTimer) {
      return;
    }

    this.messageLoopTimer = setInterval(() => {
      const msg = {};
      while (user32.PeekMessageW(msg, null, 0, 0, 1)) {
        user32.TranslateMessage(msg);
        user32.DispatchMessageW(msg);
      }
    }, 10);
  }

  _stopMessageLoop() {
    if (this.messageLoopTimer) {
      clearInterval(this.messageLoopTimer);
      this.messageLoopTimer = null;
    }
  }
}

// 创建全局实例
const keyboardListener = new KeyboardListener();
const mouseListener = new MouseListener();

module.exports = {
  keyboard: keyboardListener,
  mouse: mouseListener,
  KeyboardListener,
  MouseListener
};
