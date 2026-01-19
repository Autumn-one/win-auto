/**
 * WebView 模块
 * 提供轻量级的 Web 界面支持
 * 使用 mshta.exe (Microsoft HTML Application) 显示 HTML
 */

const { spawn, exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { promisify } = require('util');

const execAsync = promisify(exec);

/**
 * WebView 类
 */
class WebView {
  constructor(options = {}) {
    this.title = options.title || 'WebView';
    this.width = options.width || 800;
    this.height = options.height || 600;
    this.resizable = options.resizable !== false;
    this.debug = options.debug || false;
    this.html = options.html || '';
    this.url = options.url || '';
    this.server = null;
    this.serverPort = null;
    this.process = null;
  }

  /**
   * 显示 WebView
   * @param {string} content - HTML 内容或 URL
   */
  async show(content) {
    if (content) {
      if (content.startsWith('http://') || content.startsWith('https://')) {
        this.url = content;
      } else {
        this.html = content;
      }
    }

    // 如果提供了 HTML 内容，启动本地服务器
    if (this.html && !this.url) {
      await this.startServer();
      this.url = `http://localhost:${this.serverPort}`;
    }

    // 使用 PowerShell 创建 WebView
    await this.createWebView();
  }

  /**
   * 启动本地 HTTP 服务器
   */
  async startServer() {
    return new Promise((resolve, reject) => {
      this.server = http.createServer((req, res) => {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(this.html);
      });

      // 随机端口
      this.server.listen(0, 'localhost', () => {
        this.serverPort = this.server.address().port;
        resolve();
      });

      this.server.on('error', reject);
    });
  }

  /**
   * 使用 mshta.exe 创建 WebView
   * mshta.exe 是 Windows 内置的 HTML Application Host
   */
  async createWebView() {
    // 创建 HTA 文件
    const hta = this.generateHTAContent();
    const htaPath = path.join(require('os').tmpdir(), `webview_${Date.now()}.hta`);
    
    fs.writeFileSync(htaPath, hta, 'utf8');

    // 使用 mshta.exe 打开
    this.process = spawn('mshta.exe', [htaPath], {
      stdio: this.debug ? 'inherit' : 'ignore'
    });

    return new Promise((resolve) => {
      this.process.on('spawn', () => {
        resolve();
        // 清理临时文件
        setTimeout(() => {
          try {
            fs.unlinkSync(htaPath);
          } catch (e) {}
        }, 1000);
      });
    });
  }

  /**
   * 生成 HTA 内容
   */
  generateHTAContent() {
    return `
<html>
<head>
  <meta charset="UTF-8">
  <title>${this.title}</title>
  <HTA:APPLICATION 
    ID="oHTA"
    APPLICATIONNAME="${this.title}"
    BORDER="thin"
    BORDERSTYLE="normal"
    CAPTION="yes"
    MAXIMIZEBUTTON="yes"
    MINIMIZEBUTTON="yes"
    SHOWINTASKBAR="yes"
    SINGLEINSTANCE="yes"
    SYSMENU="yes"
    WINDOWSTATE="normal"
    INNERBORDER="no"
    SCROLL="auto"
    SCROLLFLAT="yes"
  />
  <style>
    body, html {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
    }
    iframe {
      width: 100%;
      height: 100%;
      border: none;
    }
  </style>
  <script>
    window.onload = function() {
      // 设置窗口大小
      window.resizeTo(${this.width}, ${this.height});
      // 居中显示
      window.moveTo((screen.width - ${this.width}) / 2, (screen.height - ${this.height}) / 2);
    };
  </script>
</head>
<body>
  <iframe src="${this.url}"></iframe>
</body>
</html>
`;
  }

  /**
   * 关闭 WebView
   */
  close() {
    if (this.process) {
      this.process.kill();
      this.process = null;
    }
    if (this.server) {
      this.server.close();
      this.server = null;
    }
  }

  /**
   * 等待窗口关闭
   */
  async wait() {
    if (!this.process) return;
    
    return new Promise((resolve) => {
      this.process.on('exit', () => {
        this.close();
        resolve();
      });
    });
  }
}

/**
 * 快速显示 HTML
 * @param {string} html - HTML 内容
 * @param {Object} options - 选项
 */
async function showHTML(html, options = {}) {
  const webview = new WebView({ ...options, html });
  await webview.show();
  return webview;
}

/**
 * 快速显示 URL
 * @param {string} url - URL 地址
 * @param {Object} options - 选项
 */
async function showURL(url, options = {}) {
  const webview = new WebView({ ...options, url });
  await webview.show();
  return webview;
}

/**
 * 显示消息框
 * @param {string} message - 消息内容
 * @param {Object} options - 选项
 */
async function showMessage(message, options = {}) {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${options.title || '消息'}</title>
  <style>
    body {
      font-family: 'Microsoft YaHei', Arial, sans-serif;
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      margin: 0;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }
    .message-box {
      background: white;
      padding: 40px;
      border-radius: 10px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.2);
      max-width: 500px;
      text-align: center;
    }
    .message-box h2 {
      margin: 0 0 20px 0;
      color: #333;
    }
    .message-box p {
      margin: 0 0 30px 0;
      color: #666;
      line-height: 1.6;
    }
    .message-box button {
      background: #667eea;
      color: white;
      border: none;
      padding: 12px 30px;
      border-radius: 5px;
      cursor: pointer;
      font-size: 16px;
      transition: background 0.3s;
    }
    .message-box button:hover {
      background: #5568d3;
    }
  </style>
</head>
<body>
  <div class="message-box">
    <h2>${options.title || '消息'}</h2>
    <p>${message}</p>
    <button onclick="window.close()">确定</button>
  </div>
</body>
</html>
`;

  const webview = new WebView({
    width: options.width || 500,
    height: options.height || 300,
    resizable: false,
    html
  });
  
  await webview.show();
  return webview;
}

/**
 * 显示输入框
 * @param {string} prompt - 提示信息
 * @param {Object} options - 选项
 */
async function showPrompt(prompt, options = {}) {
  const defaultValue = options.defaultValue || '';
  
  return new Promise(async (resolve) => {
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${options.title || '输入'}</title>
  <style>
    body {
      font-family: 'Microsoft YaHei', Arial, sans-serif;
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      margin: 0;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }
    .prompt-box {
      background: white;
      padding: 40px;
      border-radius: 10px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.2);
      max-width: 500px;
      width: 100%;
    }
    .prompt-box h2 {
      margin: 0 0 20px 0;
      color: #333;
    }
    .prompt-box p {
      margin: 0 0 20px 0;
      color: #666;
    }
    .prompt-box input {
      width: 100%;
      padding: 12px;
      border: 2px solid #ddd;
      border-radius: 5px;
      font-size: 16px;
      box-sizing: border-box;
      margin-bottom: 20px;
    }
    .prompt-box input:focus {
      outline: none;
      border-color: #667eea;
    }
    .prompt-box .buttons {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
    }
    .prompt-box button {
      padding: 12px 30px;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-size: 16px;
      transition: all 0.3s;
    }
    .prompt-box button.primary {
      background: #667eea;
      color: white;
    }
    .prompt-box button.primary:hover {
      background: #5568d3;
    }
    .prompt-box button.secondary {
      background: #e0e0e0;
      color: #333;
    }
    .prompt-box button.secondary:hover {
      background: #d0d0d0;
    }
  </style>
</head>
<body>
  <div class="prompt-box">
    <h2>${options.title || '输入'}</h2>
    <p>${prompt}</p>
    <input type="text" id="input" value="${defaultValue}" autofocus>
    <div class="buttons">
      <button class="secondary" onclick="cancel()">取消</button>
      <button class="primary" onclick="submit()">确定</button>
    </div>
  </div>
  <script>
    const input = document.getElementById('input');
    input.focus();
    input.select();
    
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') submit();
      if (e.key === 'Escape') cancel();
    });
    
    function submit() {
      // 这里需要通过某种方式返回值
      // 由于 PowerShell WebBrowser 限制，我们使用文件通信
      window.close();
    }
    
    function cancel() {
      window.close();
    }
  </script>
</body>
</html>
`;

    const webview = new WebView({
      width: options.width || 500,
      height: options.height || 250,
      resizable: false,
      html
    });
    
    await webview.show();
    await webview.wait();
    
    // 注意：由于 PowerShell WebBrowser 的限制，无法直接获取返回值
    // 这里返回 null，实际应用中可以通过文件或其他方式通信
    resolve(null);
  });
}

/**
 * 显示确认框
 * @param {string} message - 消息内容
 * @param {Object} options - 选项
 */
async function showConfirm(message, options = {}) {
  return new Promise(async (resolve) => {
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${options.title || '确认'}</title>
  <style>
    body {
      font-family: 'Microsoft YaHei', Arial, sans-serif;
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      margin: 0;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }
    .confirm-box {
      background: white;
      padding: 40px;
      border-radius: 10px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.2);
      max-width: 500px;
      text-align: center;
    }
    .confirm-box h2 {
      margin: 0 0 20px 0;
      color: #333;
    }
    .confirm-box p {
      margin: 0 0 30px 0;
      color: #666;
      line-height: 1.6;
    }
    .confirm-box .buttons {
      display: flex;
      gap: 10px;
      justify-content: center;
    }
    .confirm-box button {
      padding: 12px 30px;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-size: 16px;
      transition: all 0.3s;
    }
    .confirm-box button.primary {
      background: #667eea;
      color: white;
    }
    .confirm-box button.primary:hover {
      background: #5568d3;
    }
    .confirm-box button.secondary {
      background: #e0e0e0;
      color: #333;
    }
    .confirm-box button.secondary:hover {
      background: #d0d0d0;
    }
  </style>
</head>
<body>
  <div class="confirm-box">
    <h2>${options.title || '确认'}</h2>
    <p>${message}</p>
    <div class="buttons">
      <button class="secondary" onclick="window.close()">取消</button>
      <button class="primary" onclick="window.close()">确定</button>
    </div>
  </div>
</body>
</html>
`;

    const webview = new WebView({
      width: options.width || 500,
      height: options.height || 250,
      resizable: false,
      html
    });
    
    await webview.show();
    await webview.wait();
    
    // 注意：由于限制，这里简化返回 true
    resolve(true);
  });
}

module.exports = {
  WebView,
  showHTML,
  showURL,
  showMessage,
  showPrompt,
  showConfirm
};
