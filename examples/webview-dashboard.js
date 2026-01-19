/**
 * WebView 系统监控面板示例
 * 实时显示系统信息
 */

const { webview, system } = require('..');

async function createDashboard() {
  // 获取系统信息
  const status = await system.getStatus();

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>系统监控面板</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Microsoft YaHei', 'Segoe UI', Arial, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
      min-height: 100vh;
    }
    
    .dashboard {
      max-width: 1200px;
      margin: 0 auto;
    }
    
    .header {
      background: rgba(255, 255, 255, 0.95);
      padding: 30px;
      border-radius: 15px;
      margin-bottom: 20px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    }
    
    .header h1 {
      color: #667eea;
      font-size: 32px;
      margin-bottom: 10px;
    }
    
    .header p {
      color: #666;
      font-size: 16px;
    }
    
    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
      margin-bottom: 20px;
    }
    
    .card {
      background: rgba(255, 255, 255, 0.95);
      padding: 25px;
      border-radius: 15px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
      transition: transform 0.3s, box-shadow 0.3s;
    }
    
    .card:hover {
      transform: translateY(-5px);
      box-shadow: 0 15px 50px rgba(0, 0, 0, 0.3);
    }
    
    .card-title {
      font-size: 14px;
      color: #999;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 15px;
    }
    
    .card-value {
      font-size: 36px;
      font-weight: bold;
      color: #333;
      margin-bottom: 10px;
    }
    
    .card-label {
      font-size: 14px;
      color: #666;
    }
    
    .progress-bar {
      width: 100%;
      height: 8px;
      background: #e0e0e0;
      border-radius: 4px;
      overflow: hidden;
      margin-top: 15px;
    }
    
    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #667eea, #764ba2);
      border-radius: 4px;
      transition: width 0.3s;
    }
    
    .info-section {
      background: rgba(255, 255, 255, 0.95);
      padding: 25px;
      border-radius: 15px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    }
    
    .info-section h2 {
      color: #667eea;
      font-size: 24px;
      margin-bottom: 20px;
    }
    
    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 15px;
    }
    
    .info-item {
      padding: 15px;
      background: #f8f9fa;
      border-radius: 8px;
      border-left: 4px solid #667eea;
    }
    
    .info-item-label {
      font-size: 12px;
      color: #999;
      margin-bottom: 5px;
    }
    
    .info-item-value {
      font-size: 16px;
      color: #333;
      font-weight: 500;
    }
    
    .disk-list {
      margin-top: 20px;
    }
    
    .disk-item {
      background: #f8f9fa;
      padding: 15px;
      border-radius: 8px;
      margin-bottom: 10px;
    }
    
    .disk-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }
    
    .disk-name {
      font-weight: bold;
      color: #333;
    }
    
    .disk-usage {
      color: #666;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="dashboard">
    <div class="header">
      <h1>🖥️ 系统监控面板</h1>
      <p>实时系统资源监控 - ${status.system.hostname}</p>
    </div>
    
    <div class="cards">
      <div class="card">
        <div class="card-title">CPU 使用率</div>
        <div class="card-value">${status.cpu.usage}%</div>
        <div class="card-label">${status.cpu.cores} 核心 @ ${status.cpu.speed} MHz</div>
        <div class="progress-bar">
          <div class="progress-fill" style="width: ${status.cpu.usage}%"></div>
        </div>
      </div>
      
      <div class="card">
        <div class="card-title">内存使用</div>
        <div class="card-value">${status.memory.usedPercent}%</div>
        <div class="card-label">${status.memory.usedGB} GB / ${status.memory.totalGB} GB</div>
        <div class="progress-bar">
          <div class="progress-fill" style="width: ${status.memory.usedPercent}%"></div>
        </div>
      </div>
      
      <div class="card">
        <div class="card-title">系统运行时间</div>
        <div class="card-value" style="font-size: 24px;">${status.system.uptimeFormatted}</div>
        <div class="card-label">${status.system.type} ${status.system.release}</div>
      </div>
    </div>
    
    <div class="info-section">
      <h2>📊 系统信息</h2>
      <div class="info-grid">
        <div class="info-item">
          <div class="info-item-label">操作系统</div>
          <div class="info-item-value">${status.system.type}</div>
        </div>
        <div class="info-item">
          <div class="info-item-label">版本</div>
          <div class="info-item-value">${status.system.release}</div>
        </div>
        <div class="info-item">
          <div class="info-item-label">主机名</div>
          <div class="info-item-value">${status.system.hostname}</div>
        </div>
        <div class="info-item">
          <div class="info-item-label">架构</div>
          <div class="info-item-value">${status.system.arch}</div>
        </div>
        <div class="info-item">
          <div class="info-item-label">CPU 型号</div>
          <div class="info-item-value">${status.cpu.model.substring(0, 30)}...</div>
        </div>
        <div class="info-item">
          <div class="info-item-label">用户名</div>
          <div class="info-item-value">${status.user.username}</div>
        </div>
      </div>
      
      <div class="disk-list">
        <h3 style="color: #667eea; margin-bottom: 15px;">💾 磁盘信息</h3>
        ${status.disks.map(disk => `
          <div class="disk-item">
            <div class="disk-header">
              <div class="disk-name">${disk.drive} ${disk.volumeName ? `(${disk.volumeName})` : ''}</div>
              <div class="disk-usage">${disk.usedGB} GB / ${disk.totalGB} GB</div>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" style="width: ${disk.usedPercent}%"></div>
            </div>
          </div>
        `).join('')}
      </div>
      
      <div style="margin-top: 30px; text-align: center;">
        <button onclick="window.close()" style="
          background: #667eea;
          color: white;
          border: none;
          padding: 12px 40px;
          border-radius: 8px;
          font-size: 16px;
          cursor: pointer;
          transition: all 0.3s;
        " onmouseover="this.style.background='#5568d3'" onmouseout="this.style.background='#667eea'">
          关闭面板
        </button>
      </div>
    </div>
  </div>
</body>
</html>
`;

  const view = await webview.showHTML(html, {
    title: '系统监控面板',
    width: 1200,
    height: 800
  });

  console.log('系统监控面板已打开');
  await view.wait();
  console.log('面板已关闭');
}

createDashboard().catch(console.error);
