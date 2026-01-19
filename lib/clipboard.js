/**
 * 剪贴板操作模块
 * 使用 PowerShell 和临时文件实现，支持中文
 */

const { exec, execSync } = require('child_process');
const { promisify } = require('util');
const fs = require('fs');
const path = require('path');
const os = require('os');

const execAsync = promisify(exec);

/**
 * 读取剪贴板文本
 * @returns {Promise<string|null>} 剪贴板文本，失败返回 null
 */
async function getText() {
  try {
    const tempFile = path.join(os.tmpdir(), `clipboard_read_${Date.now()}.txt`);
    const script = `Get-Clipboard | Out-File -FilePath "${tempFile}" -Encoding UTF8`;
    
    await execAsync(`powershell.exe -Command "${script}"`, {
      timeout: 5000
    });

    if (fs.existsSync(tempFile)) {
      const content = fs.readFileSync(tempFile, 'utf8');
      fs.unlinkSync(tempFile);
      // 移除 BOM 和尾部空白
      return content.replace(/^\uFEFF/, '').trimEnd();
    }
    return null;
  } catch (error) {
    console.error('Failed to get clipboard text:', error.message);
    return null;
  }
}

/**
 * 写入文本到剪贴板
 * @param {string} text - 要写入的文本
 * @returns {Promise<boolean>} 是否成功
 */
async function setText(text) {
  if (typeof text !== 'string') {
    throw new TypeError('text must be a string');
  }

  try {
    const tempFile = path.join(os.tmpdir(), `clipboard_write_${Date.now()}.txt`);
    // 写入文件时使用 UTF8 编码
    fs.writeFileSync(tempFile, text, 'utf8');
    
    const script = `Get-Content -Path "${tempFile}" -Raw -Encoding UTF8 | Set-Clipboard`;
    await execAsync(`powershell.exe -Command "${script}"`, {
      timeout: 5000
    });

    // 清理临时文件
    if (fs.existsSync(tempFile)) {
      fs.unlinkSync(tempFile);
    }
    
    return true;
  } catch (error) {
    console.error('Failed to set clipboard text:', error.message);
    return false;
  }
}

/**
 * 清空剪贴板
 * @returns {Promise<boolean>} 是否成功
 */
async function clear() {
  try {
    await execAsync('powershell.exe -Command "Set-Clipboard -Value $null"', {
      timeout: 5000
    });
    return true;
  } catch (error) {
    console.error('Failed to clear clipboard:', error.message);
    return false;
  }
}

/**
 * 检查剪贴板是否有文本
 * @returns {Promise<boolean>}
 */
async function hasText() {
  const text = await getText();
  return text !== null && text.length > 0;
}

/**
 * 同步读取剪贴板
 * @returns {string|null}
 */
function getTextSync() {
  try {
    const tempFile = path.join(os.tmpdir(), `clipboard_read_sync_${Date.now()}.txt`);
    const script = `Get-Clipboard | Out-File -FilePath "${tempFile}" -Encoding UTF8`;
    
    execSync(`powershell.exe -Command "${script}"`, {
      timeout: 5000,
      stdio: 'ignore'
    });

    if (fs.existsSync(tempFile)) {
      const content = fs.readFileSync(tempFile, 'utf8');
      fs.unlinkSync(tempFile);
      return content.replace(/^\uFEFF/, '').trimEnd();
    }
    return null;
  } catch (error) {
    return null;
  }
}

/**
 * 同步写入剪贴板
 * @param {string} text - 要写入的文本
 * @returns {boolean}
 */
function setTextSync(text) {
  if (typeof text !== 'string') {
    throw new TypeError('text must be a string');
  }

  try {
    const tempFile = path.join(os.tmpdir(), `clipboard_write_sync_${Date.now()}.txt`);
    fs.writeFileSync(tempFile, text, 'utf8');
    
    const script = `Get-Content -Path "${tempFile}" -Raw -Encoding UTF8 | Set-Clipboard`;
    execSync(`powershell.exe -Command "${script}"`, {
      timeout: 5000,
      stdio: 'ignore'
    });

    if (fs.existsSync(tempFile)) {
      fs.unlinkSync(tempFile);
    }
    return true;
  } catch (error) {
    console.error('Failed to set clipboard text:', error.message);
    return false;
  }
}

module.exports = {
  getText,
  setText,
  clear,
  hasText,
  getTextSync,
  setTextSync
};
