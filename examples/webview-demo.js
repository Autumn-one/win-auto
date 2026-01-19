/**
 * WebView 功能演示
 */

const { webview } = require('..');

async function demo() {
  console.log('=== WebView 演示 ===\n');

  // 1. 显示简单消息
  console.log('1. 显示消息框...');
  const msg = await webview.showMessage('欢迎使用 win-auto WebView！', {
    title: '欢迎',
    width: 500,
    height: 300
  });
  await msg.wait();
  console.log('   消息框已关闭\n');

  // 2. 显示自定义 HTML
  console.log('2. 显示自定义 HTML...');
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>自定义页面</title>
  <style>
    body {
      font-family: 'Microsoft YaHei', Arial, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      margin: 0;
    }
    .container {
      background: white;
      padding: 60px;
      border-radius: 20px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      text-align: center;
    }
    h1 {
      color: #667eea;
      margin: 0 0 20px 0;
    }
    p {
      color: #666;
      font-size: 18px;
      margin: 0 0 30px 0;
    }
    button {
      background: #667eea;
      color: white;
      border: none;
      padding: 15px 40px;
      border-radius: 8px;
      font-size: 16px;
      cursor: pointer;
      transition: all 0.3s;
    }
    button:hover {
      background: #5568d3;
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
    }
    .counter {
      font-size: 48px;
      font-weight: bold;
      color: #667eea;
      margin: 20px 0;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>🎉 win-auto WebView</h1>
    <p>这是一个自定义的 HTML 页面</p>
    <div class="counter" id="counter">0</div>
    <button onclick="increment()">点击计数</button>
    <br><br>
    <button onclick="window.close()">关闭窗口</button>
  </div>
  <script>
    let count = 0;
    function increment() {
      count++;
      document.getElementById('counter').textContent = count;
    }
  </script>
</body>
</html>
`;

  const customView = await webview.showHTML(html, {
    title: '自定义页面',
    width: 600,
    height: 500
  });
  await customView.wait();
  console.log('   自定义页面已关闭\n');

  // 3. 显示网页
  console.log('3. 显示网页（百度）...');
  const urlView = await webview.showURL('https://www.baidu.com', {
    title: '百度',
    width: 1024,
    height: 768
  });
  await urlView.wait();
  console.log('   网页已关闭\n');

  // 4. 显示确认框
  console.log('4. 显示确认框...');
  const confirmed = await webview.showConfirm('确定要继续吗？', {
    title: '确认操作'
  });
  console.log(`   用户选择: ${confirmed ? '确定' : '取消'}\n`);

  // 5. 显示数据可视化
  console.log('5. 显示数据可视化...');
  const chartHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>数据可视化</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    body {
      font-family: 'Microsoft YaHei', Arial, sans-serif;
      background: #f5f5f5;
      padding: 40px;
      margin: 0;
    }
    .container {
      background: white;
      padding: 30px;
      border-radius: 10px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    h1 {
      color: #333;
      margin: 0 0 30px 0;
      text-align: center;
    }
    canvas {
      max-width: 100%;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>📊 系统资源监控</h1>
    <canvas id="chart"></canvas>
  </div>
  <script>
    const ctx = document.getElementById('chart').getContext('2d');
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['CPU', '内存', '磁盘', '网络'],
        datasets: [{
          label: '使用率 (%)',
          data: [45, 67, 82, 34],
          backgroundColor: [
            'rgba(255, 99, 132, 0.5)',
            'rgba(54, 162, 235, 0.5)',
            'rgba(255, 206, 86, 0.5)',
            'rgba(75, 192, 192, 0.5)'
          ],
          borderColor: [
            'rgba(255, 99, 132, 1)',
            'rgba(54, 162, 235, 1)',
            'rgba(255, 206, 86, 1)',
            'rgba(75, 192, 192, 1)'
          ],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true,
            max: 100
          }
        }
      }
    });
  </script>
</body>
</html>
`;

  const chartView = await webview.showHTML(chartHTML, {
    title: '数据可视化',
    width: 800,
    height: 600
  });
  await chartView.wait();
  console.log('   图表已关闭\n');

  console.log('演示完成！');
}

demo().catch(console.error);
