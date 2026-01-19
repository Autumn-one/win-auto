const { webview } = require('..');

async function test() {
  console.log('显示简单消息...');
  
  const wv = await webview.showMessage('测试', '这是一个测试消息');
  
  console.log('WebView 已显示');
  
  // 3秒后自动关闭
  setTimeout(() => {
    wv.close();
    console.log('已关闭');
    process.exit(0);
  }, 3000);
}

test().catch(console.error);
