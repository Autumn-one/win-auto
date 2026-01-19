/**
 * 通知模块
 * Windows 10/11 原生通知
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

/**
 * 显示 Windows 通知
 * @param {string} title - 标题
 * @param {string} message - 消息内容
 * @param {Object} options - 选项
 */
async function show(title, message, options = {}) {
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
    sound: true
  });
}

/**
 * 显示错误通知
 */
async function error(title, message, options = {}) {
  return show(title, message, {
    ...options,
    sound: true
  });
}

/**
 * 显示警告通知
 */
async function warning(title, message, options = {}) {
  return show(title, message, {
    ...options,
    sound: true
  });
}

/**
 * 显示信息通知
 */
async function info(title, message, options = {}) {
  return show(title, message, {
    ...options,
    sound: false
  });
}

module.exports = {
  show,
  success,
  error,
  warning,
  info
};
