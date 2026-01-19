/**
 * 通知模块
 * Windows 通知功能
 */

const koffi = require('koffi');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

// 加载 user32.dll
const user32 = koffi.load('user32.dll');

// MessageBox API
const MessageBoxW = user32.func('MessageBoxW', 'int', ['void*', 'str16', 'str16', 'uint']);

// MessageBox 类型
const MB_OK = 0x00000000;
const MB_ICONINFORMATION = 0x00000040;
const MB_ICONWARNING = 0x00000030;
const MB_ICONERROR = 0x00000010;
const MB_ICONQUESTION = 0x00000020;
const MB_TOPMOST = 0x00040000;
const MB_SETFOREGROUND = 0x00010000;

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
 * 显示 Windows Toast 通知（使用 PowerShell）
 * 注意：Toast 通知需要 Windows 10/11，且需要 PowerShell
 * @param {string} title - 标题
 * @param {string} message - 消息内容
 * @param {Object} options - 选项
 */
async function showToast(title, message, options = {}) {
  const appId = options.appId || 'win-auto';
  const icon = options.icon || '';
  const sound = options.sound !== false;
  
  // 创建 PowerShell 脚本
  const script = `
[Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] | Out-Null
[Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime] | Out-Null

$APP_ID = '${appId}'

$template = @"
<toast>
    <visual>
        <binding template="ToastGeneric">
            <text>${escapeXml(title)}</text>
            <text>${escapeXml(message)}</text>
            ${icon ? `<image placement="appLogoOverride" src="${icon}"/>` : ''}
        </binding>
    </visual>
    ${sound ? '<audio src="ms-winsoundevent:Notification.Default"/>' : '<audio silent="true"/>'}
</toast>
"@

$xml = New-Object Windows.Data.Xml.Dom.XmlDocument
$xml.LoadXml($template)
$toast = New-Object Windows.UI.Notifications.ToastNotification $xml
[Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($APP_ID).Show($toast)
`;

  const scriptPath = path.join(os.tmpdir(), `notification_${Date.now()}.ps1`);
  fs.writeFileSync(scriptPath, script, 'utf8');

  return new Promise((resolve, reject) => {
    const child = spawn('powershell.exe', [
      '-ExecutionPolicy', 'Bypass',
      '-File', scriptPath
    ], {
      stdio: 'ignore'
    });

    child.on('exit', (code) => {
      // 清理临时文件
      try {
        fs.unlinkSync(scriptPath);
      } catch (e) {}
      
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Notification failed with code ${code}`));
      }
    });

    child.on('error', reject);
  });
}

/**
 * 显示通知（自动选择最佳方式）
 * Windows 10/11 使用 Toast，旧版本使用 MessageBox
 * @param {string} title - 标题
 * @param {string} message - 消息内容
 * @param {Object} options - 选项
 */
async function show(title, message, options = {}) {
  // 优先使用 Toast 通知（Windows 10+）
  const useToast = options.toast !== false;
  
  if (useToast) {
    try {
      await showToast(title, message, options);
      return;
    } catch (error) {
      // Toast 失败，降级到 MessageBox
      console.warn('Toast notification failed, falling back to MessageBox');
    }
  }
  
  // 使用 MessageBox
  showMessageBox(title, message, options);
}

/**
 * 转义 XML 特殊字符
 */
function escapeXml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * 显示成功通知
 */
async function success(title, message, options = {}) {
  return show(title, message, {
    ...options,
    type: 'info',
    sound: true
  });
}

/**
 * 显示错误通知
 */
async function error(title, message, options = {}) {
  return show(title, message, {
    ...options,
    type: 'error',
    sound: true
  });
}

/**
 * 显示警告通知
 */
async function warning(title, message, options = {}) {
  return show(title, message, {
    ...options,
    type: 'warning',
    sound: true
  });
}

/**
 * 显示信息通知
 */
async function info(title, message, options = {}) {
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
