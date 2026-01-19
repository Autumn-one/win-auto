/**
 * user32.dll 绑定
 */

const koffi = require('koffi');

// 加载 user32.dll
const user32 = koffi.load('user32.dll');

// ========== 结构体定义 ==========

// POINT 结构体
const POINT = koffi.struct('POINT', {
  x: 'long',
  y: 'long'
});

// RECT 结构体
const RECT = koffi.struct('RECT', {
  left: 'long',
  top: 'long',
  right: 'long',
  bottom: 'long'
});

// INPUT 结构体（用于 SendInput）
const MOUSEINPUT = koffi.struct('MOUSEINPUT', {
  dx: 'long',
  dy: 'long',
  mouseData: 'ulong',
  dwFlags: 'ulong',
  time: 'ulong',
  dwExtraInfo: 'uintptr'
});

const KEYBDINPUT = koffi.struct('KEYBDINPUT', {
  wVk: 'ushort',
  wScan: 'ushort',
  dwFlags: 'ulong',
  time: 'ulong',
  dwExtraInfo: 'uintptr'
});

const HARDWAREINPUT = koffi.struct('HARDWAREINPUT', {
  uMsg: 'ulong',
  wParamL: 'ushort',
  wParamH: 'ushort'
});

// INPUT union (简化版，只用前 28 字节)
const INPUT = koffi.struct('INPUT', {
  type: 'ulong',
  padding: koffi.array('uint8', 24)  // 预留空间
});

// ========== 鼠标相关函数 ==========

// 获取鼠标位置
const GetCursorPos = user32.func('GetCursorPos', 'bool', [koffi.out(koffi.pointer(POINT))]);

// 设置鼠标位置
const SetCursorPos = user32.func('SetCursorPos', 'bool', ['int', 'int']);

// 鼠标事件（旧 API，但简单好用）
const mouse_event = user32.func('mouse_event', 'void', ['ulong', 'ulong', 'ulong', 'ulong', 'uintptr']);

// SendInput（新 API，更推荐）
const SendInput = user32.func('SendInput', 'uint', ['uint', koffi.pointer(INPUT), 'int']);

// ========== 键盘相关函数 ==========

// 键盘事件（旧 API）
const keybd_event = user32.func('keybd_event', 'void', ['uint8', 'uint8', 'ulong', 'uintptr']);

// 获取虚拟键码
const VkKeyScanW = user32.func('VkKeyScanW', 'short', ['ushort']);

// ========== 窗口相关函数 ==========

// 查找窗口
const FindWindowW = user32.func('FindWindowW', 'void *', ['ushort *', 'ushort *']);

// 获取前台窗口
const GetForegroundWindow = user32.func('GetForegroundWindow', 'void *', []);

// 设置前台窗口
const SetForegroundWindow = user32.func('SetForegroundWindow', 'bool', ['void *']);

// 获取窗口矩形
const GetWindowRect = user32.func('GetWindowRect', 'bool', ['void *', koffi.out(koffi.pointer(RECT))]);

// 移动窗口
const MoveWindow = user32.func('MoveWindow', 'bool', ['void *', 'int', 'int', 'int', 'int', 'bool']);

// 显示窗口
const ShowWindow = user32.func('ShowWindow', 'bool', ['void *', 'int']);

// 获取窗口文本
const GetWindowTextW = user32.func('GetWindowTextW', 'int', ['void *', 'ushort *', 'int']);

// 获取窗口文本长度
const GetWindowTextLengthW = user32.func('GetWindowTextLengthW', 'int', ['void *']);

// 枚举窗口 - 使用简化的回调定义
const EnumWindowsCallback = koffi.proto('bool __stdcall EnumWindowsProc(void *hwnd, long lParam)');
const EnumWindows = user32.func('EnumWindows', 'bool', [koffi.pointer(EnumWindowsCallback), 'long']);

// 判断窗口是否可见
const IsWindowVisible = user32.func('IsWindowVisible', 'bool', ['void *']);

// 发送消息
const SendMessageW = user32.func('SendMessageW', 'intptr', ['void *', 'uint', 'uintptr', 'intptr']);

// 设置窗口位置
const SetWindowPos = user32.func('SetWindowPos', 'bool', ['void *', 'void *', 'int', 'int', 'int', 'int', 'uint']);

// 获取/设置窗口样式
const GetWindowLongW = user32.func('GetWindowLongW', 'long', ['void *', 'int']);
const SetWindowLongW = user32.func('SetWindowLongW', 'long', ['void *', 'int', 'long']);

// 设置分层窗口属性（透明度）
const SetLayeredWindowAttributes = user32.func('SetLayeredWindowAttributes', 'bool', ['void *', 'ulong', 'uint8', 'ulong']);

// 闪烁窗口
const FLASHWINFO = koffi.struct('FLASHWINFO', {
  cbSize: 'uint',
  hwnd: 'void *',
  dwFlags: 'ulong',
  uCount: 'uint',
  dwTimeout: 'ulong'
});
const FlashWindowEx = user32.func('FlashWindowEx', 'bool', [koffi.pointer(FLASHWINFO)]);

// 获取窗口线程和进程 ID
const GetWindowThreadProcessId = user32.func('GetWindowThreadProcessId', 'ulong', ['void *', koffi.out(koffi.pointer('ulong'))]);

// 判断窗口是否最小化/最大化
const IsIconic = user32.func('IsIconic', 'bool', ['void *']);
const IsZoomed = user32.func('IsZoomed', 'bool', ['void *']);

// ========== 屏幕相关函数 ==========

// 获取屏幕宽度
const GetSystemMetrics = user32.func('GetSystemMetrics', 'int', ['int']);

// 获取 DC
const GetDC = user32.func('GetDC', 'void *', ['void *']);
const ReleaseDC = user32.func('ReleaseDC', 'int', ['void *', 'void *']);

// ========== 常量定义 ==========

// 鼠标事件常量
const MOUSEEVENTF_MOVE = 0x0001;
const MOUSEEVENTF_LEFTDOWN = 0x0002;
const MOUSEEVENTF_LEFTUP = 0x0004;
const MOUSEEVENTF_RIGHTDOWN = 0x0008;
const MOUSEEVENTF_RIGHTUP = 0x0010;
const MOUSEEVENTF_MIDDLEDOWN = 0x0020;
const MOUSEEVENTF_MIDDLEUP = 0x0040;
const MOUSEEVENTF_WHEEL = 0x0800;
const MOUSEEVENTF_ABSOLUTE = 0x8000;

// 键盘事件常量
const KEYEVENTF_KEYUP = 0x0002;

// 窗口显示常量
const SW_HIDE = 0;
const SW_SHOWNORMAL = 1;
const SW_SHOWMINIMIZED = 2;
const SW_SHOWMAXIMIZED = 3;
const SW_MAXIMIZE = 3;
const SW_SHOWNOACTIVATE = 4;
const SW_SHOW = 5;
const SW_MINIMIZE = 6;
const SW_SHOWMINNOACTIVE = 7;
const SW_SHOWNA = 8;
const SW_RESTORE = 9;

// 系统指标常量
const SM_CXSCREEN = 0;
const SM_CYSCREEN = 1;

module.exports = {
  // 结构体
  POINT,
  RECT,
  INPUT,
  MOUSEINPUT,
  KEYBDINPUT,
  
  // 鼠标函数
  GetCursorPos,
  SetCursorPos,
  mouse_event,
  SendInput,
  
  // 键盘函数
  keybd_event,
  VkKeyScanW,
  
  // 窗口函数
  FindWindowW,
  GetForegroundWindow,
  SetForegroundWindow,
  GetWindowRect,
  MoveWindow,
  ShowWindow,
  GetWindowTextW,
  GetWindowTextLengthW,
  EnumWindows,
  EnumWindowsCallback,
  IsWindowVisible,
  
  // 屏幕函数
  GetSystemMetrics,
  GetDC,
  ReleaseDC,
  
  // 常量
  MOUSEEVENTF_MOVE,
  MOUSEEVENTF_LEFTDOWN,
  MOUSEEVENTF_LEFTUP,
  MOUSEEVENTF_RIGHTDOWN,
  MOUSEEVENTF_RIGHTUP,
  MOUSEEVENTF_MIDDLEDOWN,
  MOUSEEVENTF_MIDDLEUP,
  MOUSEEVENTF_WHEEL,
  MOUSEEVENTF_ABSOLUTE,
  KEYEVENTF_KEYUP,
  SW_HIDE,
  SW_SHOWNORMAL,
  SW_SHOWMINIMIZED,
  SW_SHOWMAXIMIZED,
  SW_MAXIMIZE,
  SW_SHOWNOACTIVATE,
  SW_SHOW,
  SW_MINIMIZE,
  SW_SHOWMINNOACTIVE,
  SW_SHOWNA,
  SW_RESTORE,
  SM_CXSCREEN,
  SM_CYSCREEN
};

// ========== Hook 相关结构体和函数 ==========

// KBDLLHOOKSTRUCT 结构体（键盘 Hook 数据）
const KBDLLHOOKSTRUCT = koffi.struct('KBDLLHOOKSTRUCT', {
  vkCode: 'ulong',
  scanCode: 'ulong',
  flags: 'ulong',
  time: 'ulong',
  dwExtraInfo: 'uintptr'
});

// MSLLHOOKSTRUCT 结构体（鼠标 Hook 数据）
const MSLLHOOKSTRUCT = koffi.struct('MSLLHOOKSTRUCT', {
  pt: POINT,
  mouseData: 'ulong',
  flags: 'ulong',
  time: 'ulong',
  dwExtraInfo: 'uintptr'
});

// MSG 结构体（消息）
const MSG = koffi.struct('MSG', {
  hwnd: 'void *',
  message: 'uint',
  wParam: 'uintptr',
  lParam: 'intptr',
  time: 'ulong',
  pt: POINT
});

// Hook 回调类型
const LowLevelKeyboardProc = koffi.proto('intptr __stdcall LowLevelKeyboardProc(int nCode, uintptr wParam, intptr lParam)');
const LowLevelMouseProc = koffi.proto('intptr __stdcall LowLevelMouseProc(int nCode, uintptr wParam, intptr lParam)');

// 安装 Hook
const SetWindowsHookExW = user32.func('SetWindowsHookExW', 'void *', ['int', koffi.pointer(LowLevelKeyboardProc), 'void *', 'ulong']);

// 卸载 Hook
const UnhookWindowsHookEx = user32.func('UnhookWindowsHookEx', 'bool', ['void *']);

// 调用下一个 Hook
const CallNextHookEx = user32.func('CallNextHookEx', 'intptr', ['void *', 'int', 'uintptr', 'intptr']);

// 消息循环函数
const GetMessageW = user32.func('GetMessageW', 'bool', [koffi.out(koffi.pointer(MSG)), 'void *', 'uint', 'uint']);
const PeekMessageW = user32.func('PeekMessageW', 'bool', [koffi.out(koffi.pointer(MSG)), 'void *', 'uint', 'uint', 'uint']);
const TranslateMessage = user32.func('TranslateMessage', 'bool', [koffi.pointer(MSG)]);
const DispatchMessageW = user32.func('DispatchMessageW', 'intptr', [koffi.pointer(MSG)]);

// 辅助函数：读取 Hook 结构体数据
function readKBDLLHOOKSTRUCT(lParam) {
  const ptr = koffi.decode(lParam, koffi.pointer(KBDLLHOOKSTRUCT));
  return koffi.decode(ptr, KBDLLHOOKSTRUCT);
}

function readMSLLHOOKSTRUCT(lParam) {
  const ptr = koffi.decode(lParam, koffi.pointer(MSLLHOOKSTRUCT));
  return koffi.decode(ptr, MSLLHOOKSTRUCT);
}

module.exports = {
  // 结构体
  POINT,
  RECT,
  INPUT,
  MOUSEINPUT,
  KEYBDINPUT,
  KBDLLHOOKSTRUCT,
  MSLLHOOKSTRUCT,
  MSG,
  FLASHWINFO,
  LowLevelKeyboardProc,
  LowLevelMouseProc,
  
  // 鼠标函数
  GetCursorPos,
  SetCursorPos,
  mouse_event,
  SendInput,
  
  // 键盘函数
  keybd_event,
  VkKeyScanW,
  
  // 窗口函数
  FindWindowW,
  GetForegroundWindow,
  SetForegroundWindow,
  GetWindowRect,
  MoveWindow,
  ShowWindow,
  GetWindowTextW,
  GetWindowTextLengthW,
  EnumWindows,
  EnumWindowsCallback,
  IsWindowVisible,
  SendMessageW,
  SetWindowPos,
  GetWindowLongW,
  SetWindowLongW,
  SetLayeredWindowAttributes,
  FlashWindowEx,
  GetWindowThreadProcessId,
  IsIconic,
  IsZoomed,
  
  // 屏幕函数
  GetSystemMetrics,
  GetDC,
  ReleaseDC,
  
  // Hook 函数
  SetWindowsHookExW,
  UnhookWindowsHookEx,
  CallNextHookEx,
  GetMessageW,
  PeekMessageW,
  TranslateMessage,
  DispatchMessageW,
  readKBDLLHOOKSTRUCT,
  readMSLLHOOKSTRUCT,
  
  // 常量
  MOUSEEVENTF_MOVE,
  MOUSEEVENTF_LEFTDOWN,
  MOUSEEVENTF_LEFTUP,
  MOUSEEVENTF_RIGHTDOWN,
  MOUSEEVENTF_RIGHTUP,
  MOUSEEVENTF_MIDDLEDOWN,
  MOUSEEVENTF_MIDDLEUP,
  MOUSEEVENTF_WHEEL,
  MOUSEEVENTF_ABSOLUTE,
  KEYEVENTF_KEYUP,
  SW_HIDE,
  SW_SHOWNORMAL,
  SW_SHOWMINIMIZED,
  SW_SHOWMAXIMIZED,
  SW_MAXIMIZE,
  SW_SHOWNOACTIVATE,
  SW_SHOW,
  SW_MINIMIZE,
  SW_SHOWMINNOACTIVE,
  SW_SHOWNA,
  SW_RESTORE,
  SM_CXSCREEN,
  SM_CYSCREEN
};
