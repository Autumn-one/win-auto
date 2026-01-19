/**
 * 剪贴板调试测试
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const path = require('path');
const fs = require('fs');

const execAsync = promisify(exec);

async function test() {
  console.log('=== 剪贴板文件功能调试 ===\n');

  // 创建测试文件
  const testFile = path.resolve(__dirname, '../test-file.txt');
  fs.writeFileSync(testFile, 'Test content');
  console.log(`测试文件: ${testFile}`);
  console.log(`文件存在: ${fs.existsSync(testFile)}\n`);

  // 方法1: 使用 Set-Clipboard -Path
  console.log('方法1: Set-Clipboard -Path');
  try {
    await execAsync(`powershell.exe -Command "Set-Clipboard -Path '${testFile}'"`);
    console.log('✅ 复制成功');
    
    const { stdout } = await execAsync('powershell.exe -Command "Get-Clipboard -Format FileDropList | ForEach-Object { $_.FullName }"');
    console.log('读取结果:', stdout.trim() || '(空)');
  } catch (error) {
    console.log('❌ 失败:', error.message);
  }

  console.log();

  // 方法2: 使用 Windows Forms
  console.log('方法2: Windows Forms');
  try {
    const script = `
Add-Type -AssemblyName System.Windows.Forms
$files = New-Object System.Collections.Specialized.StringCollection
$files.Add("${testFile.replace(/\\/g, '\\\\')}")
[System.Windows.Forms.Clipboard]::SetFileDropList($files)
"success"
`;
    const { stdout } = await execAsync(`powershell.exe -Command "${script}"`);
    console.log('复制结果:', stdout.trim());
    
    // 读取
    const script2 = `
Add-Type -AssemblyName System.Windows.Forms
$files = [System.Windows.Forms.Clipboard]::GetFileDropList()
if ($files -and $files.Count -gt 0) {
  $files | ForEach-Object { $_ }
} else {
  "no files"
}
`;
    const { stdout: stdout2 } = await execAsync(`powershell.exe -Command "${script2}"`);
    console.log('读取结果:', stdout2.trim());
  } catch (error) {
    console.log('❌ 失败:', error.message);
  }

  // 清理
  fs.unlinkSync(testFile);
  console.log('\n测试文件已删除');
}

test();
