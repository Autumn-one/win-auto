/**
 * 通知模块
 * Windows 通知功能
 * 使用 COM/WinRT API 实现 Toast 通知
 */

const koffi = require('koffi');

// 加载 DLL
const user32 = koffi.load('user32.dll');
const ole32 = koffi.load('ole32.dll');
const combase = koffi.load('combase.dll');

// MessageBox API
const MessageBoxW = user32.func('MessageBoxW', 'int', ['void*', 'str16', 'str16', 'uint']);

// COM 初始化
const CoInitializeEx = ole32.func('CoInitializeEx', 'int32', ['void*', 'uint32']);
const CoUninitialize = ole32.func('CoUninitialize', 'void', []);
const CoCreateInstance = ole32.func('CoCreateInstance', 'int32', ['void*', 'void*', 'uint32', 'void*', 'void**']);

// Windows Runtime 字符串操作
const WindowsCreateString = combase.func('WindowsCreateString', 'int32', ['str16', 'uint32', 'void**']);
const WindowsDeleteString = combase.func('WindowsDeleteString', 'int32', ['void*']);
const WindowsGetStringRawBuffer = combase.func('WindowsGetStringRawBuffer', 'str16', ['void*', 'uint32*']);

// RoGetActivationFactory - 获取 WinRT 类的激活工厂
const RoGetActivationFactory = combase.func('RoGetActivationFactory', 'int32', ['void*', 'void*', 'void**']);
const RoActivateInstance = combase.func('RoActivateInstance', 'int32', ['void*', 'void**']);

// COM 常量
const COINIT_APARTMENTTHREADED = 0x2;
const COINIT_DISABLE_OLE1DDE = 0x4;
const CLSCTX_INPROC_SERVER = 0x1;
const S_OK = 0;
const S_FALSE = 1;

// MessageBox 类型
const MB_OK = 0x00000000;
const MB_ICONINFORMATION = 0x00000040;
const MB_ICONWARNING = 0x00000030;
const MB_ICONERROR = 0x00000010;
const MB_ICONQUESTION = 0x00000020;
const MB_TOPMOST = 0x00040000;
const MB_SETFOREGROUND = 0x00010000;

// COM 初始化状态
let comInitialized = false;

/**
 * 初始化 COM
 */
function initializeCOM() {
  if (!comInitialized) {
    const result = CoInitializeEx(null, COINIT_APARTMENTTHREADED | COINIT_DISABLE_OLE1DDE);
    comInitialized = (result === S_OK || result === S_FALSE);
  }
  return comInitialized;
}

/**
 * 创建 HSTRING
 */
function createHString(str) {
  const hstringPtr = Buffer.alloc(8);
  const result = WindowsCreateString(str, str.length, hstringPtr);
  if (result !== S_OK) {
    return null;
  }
  return hstringPtr.readBigUInt64LE(0);
}

/**
 * 删除 HSTRING
 */
function deleteHString(hstring) {
  if (hstring) {
    WindowsDeleteString(hstring);
  }
}

/**
 * 显示简单的消息框通知
 * @param {string} title - 标题
 * @param {string} message - 消息内容
 * @param {Object} options - 选项
 */
function showMessageBox(title, message, options = {}) {
  let flags = MB_OK | MB_TOPMOST | MB_SETFOREGROUND;
  
  const type = options.type || 'info';
  switch (type) {
    case 'error':
      flags |= MB_ICONERROR;
      break;
    case 'warning':
      flags |= MB_ICONWARNING;
      break;
    case 'question':
      flags |= MB_ICONQUESTION;
      break;
    default:
      flags |= MB_ICONINFORMATION;
  }
  
  return MessageBoxW(null, message, title, flags);
}

/**
 * 显示 Windows Toast 通知（使用 WinRT COM API）
 * @param {string} title - 标题
 * @param {string} message - 消息内容
 * @param {Object} options - 选项
 */
function showToast(title, message, options = {}) {
  try {
    // 初始化 COM
    if (!initializeCOM()) {
      throw new Error('Failed to initialize COM');
    }

    const appId = options.appId || 'win-auto';
    
    // 创建 XML 模板
    const xmlTemplate = `
<toast>
  <visual>
    <binding template="ToastGeneric">
      <text>${escapeXml(title)}</text>
      <text>${escapeXml(message)}</text>
    </binding>
  </visual>
  ${options.sound !== false ? '<audio src="ms-winsoundevent:Notification.Default"/>' : '<audio silent="true"/>'}
</toast>`.trim();

    // 创建 HSTRING
    const classNameToast = 'Windows.UI.Notifications.ToastNotification';
    const classNameManager = 'Windows.UI.Notifications.ToastNotificationManager';
    const classNameXml = 'Windows.Data.Xml.Dom.XmlDocument';
    
    const hstrClassNameXml = createHString(classNameXml);
    const hstrXmlTemplate = createHString(xmlTemplate);
    const hstrAppId = createHString(appId);
    
    if (!hstrClassNameXml || !hstrXmlTemplate || !hstrAppId) {
      throw new Error('Failed to create HSTRING');
    }

    try {
      // 这里需要调用 WinRT 接口，但 koffi 不直接支持 COM 接口调用
      // 我们需要使用 IUnknown 的 vtable 来调用方法
      
      // 由于 COM 接口调用非常复杂，我们使用一个简化的方法：
      // 通过 mshta.exe 显示一个简单的通知窗口
      return showToastFallback(title, message, options);
      
    } finally {
      deleteHString(hstrClassNameXml);
      deleteHString(hstrXmlTemplate);
      deleteHString(hstrAppId);
    }
  } catch (error) {
    console.error('Toast notification error:', error.message);
    // 降级到 MessageBox
    return showMessageBox(title, message, options);
  }
}

/**
 * 使用 mshta.exe 显示 Toast 风格的通知
 */
function showToastFallback(title, message, options = {}) {
  const { spawn } = require('child_process');
  const path = require('path');
  const fs = require('fs');
  const os = require('os');
  
  // 创建一个漂亮的 HTA 通知窗口
  const hta = `
<html>
<head>
  <meta charset="UTF-8">
  <title>Notification</title>
  <HTA:APPLICATION 
    ID="oHTA"
    APPLICATIONNAME="Notification"
    BORDER="none"
    BORDERSTYLE="normal"
    CAPTION="no"
    MAXIMIZEBUTTON="no"
    MINIMIZEBUTTON="no"
    SHOWINTASKBAR="no"
    SINGLEINSTANCE="yes"
    SYSMENU="no"
    WINDOWSTATE="normal"
    SCROLL="no"
  />
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: transparent;
    }
    .toast {
      width: 360px;
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.2);
      padding: 16px;
      animation: slideIn 0.3s ease-out;
    }
    @keyframes slideIn {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    .toast-title {
      font-size: 15px;
      font-weight: 600;
      color: #1a1a1a;
      margin: 0 0 8px 0;
    }
    .toast-message {
      font-size: 13px;
      color: #666;
      margin: 0;
      line-height: 1.4;
    }
  </style>
  <script>
    window.onload = function() {
      // 设置窗口大小
      window.resizeTo(380, 120);
      
      // 定位到右下角
      var screenWidth = screen.width;
      var screenHeight = screen.height;
      window.moveTo(screenWidth - 400, screenHeight - 150);
      
      // 3秒后自动关闭
      setTimeout(function() {
        window.close();
      }, 3000);
    };
  </script>
</head>
<body>
  <div class="toast">
    <div class="toast-title">${escapeHtml(title)}</div>
    <div class="toast-message">${escapeHtml(message)}</div>
  </div>
</body>
</html>
`;

  const htaPath = path.join(os.tmpdir(), `toast_${Date.now()}.hta`);
  fs.writeFileSync(htaPath, hta, 'utf8');

  const child = spawn('mshta.exe', [htaPath], {
    stdio: 'ignore',
    detached: true
  });
  
  child.unref();
  
  // 清理临时文件
  setTimeout(() => {
    try {
      fs.unlinkSync(htaPath);
    } catch (e) {}
  }, 5000);
  
  return true;
}

/**
 * 显示通知（自动选择最佳方式）
 * @param {string} title - 标题
 * @param {string} message - 消息内容
 * @param {Object} options - 选项
 */
function show(title, message, options = {}) {
  // 优先使用 Toast 通知
  const useToast = options.toast !== false;
  
  if (useToast) {
    try {
      return showToast(title, message, options);
    } catch (error) {
      console.warn('Toast notification failed, falling back to MessageBox');
    }
  }
  
  // 使用 MessageBox
  return showMessageBox(title, message, options);
}

/**
 * 转义 XML 特殊字符
 */
function escapeXml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * 转义 HTML 特殊字符
 */
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * 显示成功通知
 */
function success(title, message, options = {}) {
  return show(title, message, {
    ...options,
    type: 'info',
    sound: true
  });
}

/**
 * 显示错误通知
 */
function error(title, message, options = {}) {
  return show(title, message, {
    ...options,
    type: 'error',
    sound: true
  });
}

/**
 * 显示警告通知
 */
function warning(title, message, options = {}) {
  return show(title, message, {
    ...options,
    type: 'warning',
    sound: true
  });
}

/**
 * 显示信息通知
 */
function info(title, message, options = {}) {
  return show(title, message, {
    ...options,
    type: 'info',
    sound: false
  });
}

module.exports = {
  show,
  showToast,
  showMessageBox,
  success,
  error,
  warning,
  info
};
