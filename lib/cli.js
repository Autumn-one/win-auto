/**
 * 命令行增强模块
 * 提供更强大的命令执行功能
 */

const { spawn, execSync, exec } = require('child_process');
const { promisify } = require('util');
const fs = require('fs');
const path = require('path');
const os = require('os');

const execAsync = promisify(exec);

/**
 * 运行命令（同步）
 * @param {string} command - 命令
 * @param {Object} options - 选项
 * @returns {string} 输出
 */
function run(command, options = {}) {
  const { cwd, encoding = 'utf8', timeout } = options;
  
  try {
    const result = execSync(command, {
      cwd,
      encoding,
      timeout,
      windowsHide: true
    });
    return result;
  } catch (error) {
    if (options.throwError !== false) {
      throw error;
    }
    return error.stdout || '';
  }
}

/**
 * 运行命令（异步）
 * @param {string} command - 命令
 * @param {Object} options - 选项
 * @returns {Promise<string>}
 */
async function runAsync(command, options = {}) {
  const { cwd, encoding = 'utf8', timeout } = options;
  
  try {
    const { stdout } = await execAsync(command, {
      cwd,
      encoding,
      timeout,
      windowsHide: true
    });
    return stdout;
  } catch (error) {
    if (options.throwError !== false) {
      throw error;
    }
    return error.stdout || '';
  }
}

/**
 * 以管理员权限运行命令
 * @param {string} command - 命令
 * @param {Object} options - 选项
 * @returns {boolean}
 */
function runAdmin(command, options = {}) {
  const { wait = true } = options;
  
  // 创建临时批处理文件
  const batchFile = path.join(os.tmpdir(), `admin_${Date.now()}.bat`);
  fs.writeFileSync(batchFile, `@echo off\n${command}\n`, 'utf8');
  
  try {
    // 使用 PowerShell 以管理员权限运行
    const psCommand = `Start-Process -FilePath "${batchFile}" -Verb RunAs${wait ? ' -Wait' : ''}`;
    execSync(`powershell.exe -Command "${psCommand}"`, {
      windowsHide: true
    });
    return true;
  } catch (error) {
    return false;
  } finally {
    // 清理临时文件
    setTimeout(() => {
      try {
        fs.unlinkSync(batchFile);
      } catch (e) {}
    }, 1000);
  }
}

/**
 * 隐藏窗口运行命令
 * @param {string} command - 命令
 * @param {Object} options - 选项
 * @returns {Promise<Object>}
 */
function runHidden(command, options = {}) {
  const { cwd } = options;
  
  return new Promise((resolve, reject) => {
    const child = spawn('cmd.exe', ['/c', command], {
      cwd,
      windowsHide: true,
      stdio: 'pipe'
    });
    
    let stdout = '';
    let stderr = '';
    
    child.stdout.on('data', (data) => {
      stdout += data.toString();
    });
    
    child.stderr.on('data', (data) => {
      stderr += data.toString();
    });
    
    child.on('close', (code) => {
      resolve({
        code,
        stdout,
        stderr
      });
    });
    
    child.on('error', reject);
  });
}

/**
 * 以指定用户身份运行命令
 * @param {string} username - 用户名
 * @param {string} password - 密码
 * @param {string} command - 命令
 * @returns {boolean}
 */
function runAs(username, password, command) {
  try {
    // 使用 runas 命令
    const psCommand = `
$password = ConvertTo-SecureString "${password}" -AsPlainText -Force
$credential = New-Object System.Management.Automation.PSCredential("${username}", $password)
Start-Process cmd.exe -ArgumentList "/c ${command}" -Credential $credential
`;
    
    execSync(`powershell.exe -Command "${psCommand}"`, {
      windowsHide: true
    });
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 运行批处理文件
 * @param {string} batchFile - 批处理文件路径
 * @param {Object} options - 选项
 * @returns {string}
 */
function runBatch(batchFile, options = {}) {
  const { args = [], cwd } = options;
  const command = `"${batchFile}" ${args.join(' ')}`;
  return run(command, { cwd });
}

/**
 * 运行 PowerShell 脚本
 * @param {string} script - PowerShell 脚本内容或文件路径
 * @param {Object} options - 选项
 * @returns {string}
 */
function runPowerShell(script, options = {}) {
  const { isFile = false, cwd } = options;
  
  if (isFile) {
    return run(`powershell.exe -ExecutionPolicy Bypass -File "${script}"`, { cwd });
  } else {
    return run(`powershell.exe -Command "${script}"`, { cwd });
  }
}

/**
 * 运行 VBScript
 * @param {string} script - VBScript 内容或文件路径
 * @param {Object} options - 选项
 * @returns {string}
 */
function runVBScript(script, options = {}) {
  const { isFile = false } = options;
  
  if (isFile) {
    return run(`cscript //nologo "${script}"`);
  } else {
    // 创建临时文件
    const tempFile = path.join(os.tmpdir(), `script_${Date.now()}.vbs`);
    fs.writeFileSync(tempFile, script, 'latin1');
    
    try {
      return run(`cscript //nologo "${tempFile}"`);
    } finally {
      try {
        fs.unlinkSync(tempFile);
      } catch (e) {}
    }
  }
}

/**
 * 检查命令是否存在
 * @param {string} command - 命令名
 * @returns {boolean}
 */
function exists(command) {
  try {
    execSync(`where ${command}`, {
      stdio: 'ignore',
      windowsHide: true
    });
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 获取命令路径
 * @param {string} command - 命令名
 * @returns {string|null}
 */
function which(command) {
  try {
    const result = execSync(`where ${command}`, {
      encoding: 'utf8',
      windowsHide: true
    });
    return result.trim().split('\n')[0];
  } catch (error) {
    return null;
  }
}

/**
 * 在新窗口运行命令
 * @param {string} command - 命令
 * @param {Object} options - 选项
 */
function runInNewWindow(command, options = {}) {
  const { title = 'Command', wait = false } = options;
  const waitFlag = wait ? '/wait' : '';
  run(`start "${title}" ${waitFlag} cmd /c "${command}"`);
}

module.exports = {
  run,
  runAsync,
  runAdmin,
  runHidden,
  runAs,
  runBatch,
  runPowerShell,
  runVBScript,
  exists,
  which,
  runInNewWindow
};
