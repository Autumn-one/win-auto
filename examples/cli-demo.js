/**
 * 命令行增强演示
 */

const { cli } = require('..');

console.log('=== 命令行增强演示 ===\n');

// 1. 基础命令执行
console.log('1. 基础命令执行');
console.log('─────────────────────────────');

const result = cli.run('echo Hello from CLI');
console.log('✅ 输出:', result.trim());

const dir = cli.run('dir /b', { cwd: __dirname });
console.log('✅ 当前目录文件数:', dir.trim().split('\n').length);

// 2. 异步命令执行
console.log('\n2. 异步命令执行');
console.log('─────────────────────────────');

cli.runAsync('echo Async command').then(output => {
  console.log('✅ 异步输出:', output.trim());
});

// 3. 隐藏窗口运行
console.log('\n3. 隐藏窗口运行');
console.log('─────────────────────────────');

cli.runHidden('echo Hidden command').then(result => {
  console.log('✅ 退出码:', result.code);
  console.log('✅ 输出:', result.stdout.trim());
});

// 4. 检查命令是否存在
console.log('\n4. 检查命令');
console.log('─────────────────────────────');

console.log('✅ node 存在:', cli.exists('node'));
console.log('✅ python 存在:', cli.exists('python'));
console.log('✅ 不存在的命令:', cli.exists('nonexistent'));

// 5. 获取命令路径
console.log('\n5. 获取命令路径');
console.log('─────────────────────────────');

const nodePath = cli.which('node');
console.log('✅ node 路径:', nodePath);

const cmdPath = cli.which('cmd');
console.log('✅ cmd 路径:', cmdPath);

// 6. PowerShell 脚本
console.log('\n6. PowerShell 脚本');
console.log('─────────────────────────────');

const psResult = cli.runPowerShell('Get-Date -Format yyyy-MM-dd');
console.log('✅ 当前日期:', psResult.trim());

const psVersion = cli.runPowerShell('$PSVersionTable.PSVersion.Major');
console.log('✅ PowerShell 版本:', psVersion.trim());

// 7. VBScript
console.log('\n7. VBScript');
console.log('─────────────────────────────');

const vbsScript = `
WScript.Echo "Hello from VBScript"
WScript.Echo "Current time: " & Now()
`;

const vbsResult = cli.runVBScript(vbsScript);
console.log('✅ VBS 输出:');
console.log(vbsResult.trim());

// 8. 批处理
console.log('\n8. 批处理');
console.log('─────────────────────────────');

const fs = require('fs');
const path = require('path');
const batchFile = path.join(__dirname, 'test.bat');

fs.writeFileSync(batchFile, '@echo off\necho Batch file executed\necho Arg1: %1\necho Arg2: %2\n');

const batchResult = cli.runBatch(batchFile, { args: ['Hello', 'World'] });
console.log('✅ 批处理输出:');
console.log(batchResult.trim());

fs.unlinkSync(batchFile);

// 9. 管理员权限（已注释，需要 UAC 提示）
console.log('\n9. 管理员权限');
console.log('─────────────────────────────');
console.log('   (已跳过，取消注释以测试)');

// 取消注释以测试管理员权限
// cli.runAdmin('echo Running as admin > C:\\admin_test.txt', { wait: true });

// 10. 新窗口运行（已注释）
console.log('\n10. 新窗口运行');
console.log('─────────────────────────────');
console.log('   (已跳过，取消注释以测试)');

// 取消注释以在新窗口运行命令
// cli.runInNewWindow('echo Hello && pause', { title: 'Test Window' });

console.log('\n演示完成！');
