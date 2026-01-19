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

/**
 * 复制文件到剪贴板
 * @param {string|string[]} filePaths - 文件路径或路径数组
 * @returns {Promise<boolean>}
 */
async function setFiles(filePaths) {
  try {
    const paths = Array.isArray(filePaths) ? filePaths : [filePaths];
    
    // 验证所有文件是否存在
    for (const filePath of paths) {
      if (!fs.existsSync(filePath)) {
        throw new Error(`File not found: ${filePath}`);
      }
    }

    // 转换为绝对路径
    const absolutePaths = paths.map(p => path.resolve(p));
    
    // 使用 Set-Clipboard -Path
    const pathList = absolutePaths.map(p => `'${p}'`).join(',');
    const script = `Set-Clipboard -Path ${pathList}`;
    
    await execAsync(`powershell.exe -Command "${script}"`, {
      timeout: 5000
    });
    
    return true;
  } catch (error) {
    console.error('Failed to set clipboard files:', error.message);
    return false;
  }
}

/**
 * 获取剪贴板中的文件列表
 * @returns {Promise<string[]|null>}
 */
async function getFiles() {
  try {
    const tempFile = path.join(os.tmpdir(), `clipboard_files_${Date.now()}.txt`);
    const script = `
$files = Get-Clipboard -Format FileDropList
if ($files) {
  $files | ForEach-Object { $_.FullName } | Out-File -FilePath "${tempFile}" -Encoding UTF8
}
`;
    
    await execAsync(`powershell.exe -Command "${script}"`, {
      timeout: 5000
    });
    
    if (fs.existsSync(tempFile)) {
      const content = fs.readFileSync(tempFile, 'utf8');
      fs.unlinkSync(tempFile);
      
      if (!content.trim()) {
        return null;
      }
      
      const files = content
        .replace(/^\uFEFF/, '')
        .trim()
        .split('\n')
        .map(f => f.trim())
        .filter(f => f);
      
      return files.length > 0 ? files : null;
    }
    
    return null;
  } catch (error) {
    console.error('Failed to get clipboard files:', error.message);
    return null;
  }
}

/**
 * 检查剪贴板是否包含文件
 * @returns {Promise<boolean>}
 */
async function hasFiles() {
  const files = await getFiles();
  return files !== null && files.length > 0;
}

/**
 * 复制文件（同步）
 * @param {string|string[]} filePaths - 文件路径或路径数组
 * @returns {boolean}
 */
function setFilesSync(filePaths) {
  try {
    const paths = Array.isArray(filePaths) ? filePaths : [filePaths];
    
    // 验证所有文件是否存在
    for (const filePath of paths) {
      if (!fs.existsSync(filePath)) {
        throw new Error(`File not found: ${filePath}`);
      }
    }

    // 转换为绝对路径
    const absolutePaths = paths.map(p => path.resolve(p));
    
    // 使用 Set-Clipboard -Path
    const pathList = absolutePaths.map(p => `'${p}'`).join(',');
    const script = `Set-Clipboard -Path ${pathList}`;
    
    execSync(`powershell.exe -Command "${script}"`, {
      timeout: 5000,
      stdio: 'ignore'
    });
    
    return true;
  } catch (error) {
    console.error('Failed to set clipboard files:', error.message);
    return false;
  }
}

/**
 * 获取剪贴板内容类型
 * @returns {Promise<string>} 'text', 'files', 'image', 'empty'
 */
async function getType() {
  try {
    // 先检查是否有文件
    const hasFilesResult = await hasFiles();
    if (hasFilesResult) {
      return 'files';
    }

    // 检查是否有文本
    const hasTextResult = await hasText();
    if (hasTextResult) {
      return 'text';
    }

    // 检查是否有图片
    const script = `
$img = Get-Clipboard -Format Image
if ($img) { "true" } else { "false" }
`;
    const { stdout } = await execAsync(`powershell.exe -Command "${script}"`, {
      encoding: 'utf8',
      timeout: 5000
    });
    
    if (stdout.trim() === 'true') {
      return 'image';
    }

    return 'empty';
  } catch (error) {
    return 'empty';
  }
}

/**
 * 获取剪贴板中的图片（保存为文件）
 * @param {string} outputPath - 输出文件路径
 * @returns {Promise<boolean>}
 */
async function getImage(outputPath) {
  try {
    const script = `
$img = Get-Clipboard -Format Image
if ($img) {
  $img.Save("${outputPath}")
  "success"
} else {
  "no image"
}
`;
    
    const { stdout } = await execAsync(`powershell.exe -Command "${script}"`, {
      encoding: 'utf8',
      timeout: 10000
    });
    
    return stdout.trim() === 'success';
  } catch (error) {
    console.error('Failed to get clipboard image:', error.message);
    return false;
  }
}

/**
 * 复制图片到剪贴板
 * @param {string} imagePath - 图片文件路径
 * @returns {Promise<boolean>}
 */
async function setImage(imagePath) {
  try {
    if (!fs.existsSync(imagePath)) {
      throw new Error(`Image file not found: ${imagePath}`);
    }

    const absolutePath = path.resolve(imagePath);
    const script = `
Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile("${absolutePath}")
[Windows.Forms.Clipboard]::SetImage($img)
$img.Dispose()
`;
    
    await execAsync(`powershell.exe -Command "Add-Type -AssemblyName System.Windows.Forms; ${script}"`, {
      timeout: 10000
    });
    
    return true;
  } catch (error) {
    console.error('Failed to set clipboard image:', error.message);
    return false;
  }
}

module.exports = {
  // 文本操作
  getText,
  setText,
  getTextSync,
  setTextSync,
  hasText,
  
  // 文件操作
  getFiles,
  setFiles,
  setFilesSync,
  hasFiles,
  
  // 图片操作
  getImage,
  setImage,
  
  // 通用操作
  clear,
  getType
};
