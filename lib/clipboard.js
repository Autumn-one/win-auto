/**
 * 剪贴板操作模块
 * 使用 Windows API (user32.dll, kernel32.dll) 直接实现
 */

const koffi = require('koffi');

// 加载 DLL
const user32 = koffi.load('user32.dll');
const kernel32 = koffi.load('kernel32.dll');

// 剪贴板格式
const CF_TEXT = 1;
const CF_UNICODETEXT = 13;
const CF_HDROP = 15;  // 文件列表格式

// 全局内存标志
const GMEM_MOVEABLE = 0x0002;
const GMEM_ZEROINIT = 0x0040;
const GHND = GMEM_MOVEABLE | GMEM_ZEROINIT;

// 定义 Windows API
const OpenClipboard = user32.func('OpenClipboard', 'bool', ['void*']);
const CloseClipboard = user32.func('CloseClipboard', 'bool', []);
const EmptyClipboard = user32.func('EmptyClipboard', 'bool', []);
const SetClipboardData = user32.func('SetClipboardData', 'void*', ['uint', 'void*']);
const GetClipboardData = user32.func('GetClipboardData', 'void*', ['uint']);
const IsClipboardFormatAvailable = user32.func('IsClipboardFormatAvailable', 'bool', ['uint']);

const GlobalAlloc = kernel32.func('GlobalAlloc', 'void*', ['uint', 'size_t']);
const GlobalLock = kernel32.func('GlobalLock', 'void*', ['void*']);
const GlobalUnlock = kernel32.func('GlobalUnlock', 'bool', ['void*']);
const GlobalSize = kernel32.func('GlobalSize', 'size_t', ['void*']);
const GlobalFree = kernel32.func('GlobalFree', 'void*', ['void*']);

// RtlMoveMemory for copying memory
const RtlMoveMemory = kernel32.func('RtlMoveMemory', 'void', ['void*', 'void*', 'size_t']);

/**
 * 读取剪贴板文本
 * @returns {string|null} 剪贴板文本，失败返回 null
 */
function getText() {
  // 尝试多次打开剪贴板（可能被其他程序占用）
  let retries = 3;
  while (retries > 0) {
    if (OpenClipboard(null)) {
      break;
    }
    retries--;
    if (retries > 0) {
      // 等待 10ms 后重试
      const start = Date.now();
      while (Date.now() - start < 10) {}
    }
  }
  
  if (retries === 0) {
    return null;
  }

  try {
    // 优先尝试 Unicode 文本
    if (IsClipboardFormatAvailable(CF_UNICODETEXT)) {
      const hData = GetClipboardData(CF_UNICODETEXT);
      if (!hData) {
        return null;
      }

      const pData = GlobalLock(hData);
      if (!pData) {
        return null;
      }

      try {
        // 读取 Unicode 字符串
        const size = GlobalSize(hData);
        
        // 创建 buffer 并从内存复制
        const buffer = Buffer.alloc(size);
        RtlMoveMemory(buffer, pData, size);
        
        // 转换为字符串，移除 null 终止符
        const text = buffer.toString('utf16le').replace(/\0.*$/, '');
        return text;
      } finally {
        GlobalUnlock(hData);
      }
    }

    return null;
  } finally {
    CloseClipboard();
  }
}

/**
 * 写入文本到剪贴板
 * @param {string} text - 要写入的文本
 * @returns {boolean} 是否成功
 */
function setText(text) {
  if (typeof text !== 'string') {
    throw new TypeError('text must be a string');
  }

  // 尝试多次打开剪贴板（可能被其他程序占用）
  let retries = 3;
  while (retries > 0) {
    if (OpenClipboard(null)) {
      break;
    }
    retries--;
    if (retries > 0) {
      // 等待 10ms 后重试
      const start = Date.now();
      while (Date.now() - start < 10) {}
    }
  }
  
  if (retries === 0) {
    return false;
  }

  try {
    if (!EmptyClipboard()) {
      return false;
    }

    // 转换为 UTF-16LE Buffer (包含 null 终止符)
    const buffer = Buffer.from(text + '\0', 'utf16le');
    const byteLength = buffer.length;
    
    // 分配全局内存
    const hMem = GlobalAlloc(GHND, byteLength);
    if (!hMem) {
      return false;
    }

    // 锁定内存并复制文本
    const pMem = GlobalLock(hMem);
    if (!pMem) {
      GlobalFree(hMem);
      return false;
    }

    try {
      // 将 buffer 复制到全局内存
      RtlMoveMemory(pMem, buffer, byteLength);
    } finally {
      GlobalUnlock(hMem);
    }

    // 设置剪贴板数据
    const result = SetClipboardData(CF_UNICODETEXT, hMem);
    if (!result) {
      GlobalFree(hMem);
      return false;
    }
    
    // 注意：成功后不要释放 hMem，剪贴板会接管所有权
    return true;
  } finally {
    CloseClipboard();
  }
}

/**
 * 清空剪贴板
 * @returns {boolean} 是否成功
 */
function clear() {
  if (!OpenClipboard(null)) {
    return false;
  }

  try {
    return EmptyClipboard();
  } finally {
    CloseClipboard();
  }
}

/**
 * 检查剪贴板是否有文本
 * @returns {boolean}
 */
function hasText() {
  return IsClipboardFormatAvailable(CF_UNICODETEXT) || 
         IsClipboardFormatAvailable(CF_TEXT);
}

/**
 * 检查剪贴板是否有文件
 * @returns {boolean}
 */
function hasFiles() {
  return IsClipboardFormatAvailable(CF_HDROP);
}

/**
 * 获取剪贴板内容类型
 * @returns {string} 'text', 'files', 'empty'
 */
function getType() {
  if (hasFiles()) {
    return 'files';
  }
  if (hasText()) {
    return 'text';
  }
  return 'empty';
}

// ========== 文件操作（使用 PowerShell 辅助）==========

const { exec } = require('child_process');
const { promisify } = require('util');
const fs = require('fs');
const path = require('path');
const os = require('os');

const execAsync = promisify(exec);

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
    
    // 使用 PowerShell 的 Set-Clipboard -Path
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
Add-Type -AssemblyName System.Windows.Forms
$img = [System.Drawing.Image]::FromFile("${absolutePath}")
[System.Windows.Forms.Clipboard]::SetImage($img)
$img.Dispose()
`;
    
    await execAsync(`powershell.exe -Command "${script}"`, {
      timeout: 10000
    });
    
    return true;
  } catch (error) {
    console.error('Failed to set clipboard image:', error.message);
    return false;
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
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Windows.Forms
$img = [System.Windows.Forms.Clipboard]::GetImage()
if ($img) {
  $img.Save("${outputPath}")
  $img.Dispose()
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

module.exports = {
  // 文本操作（使用 Windows API）
  getText,
  setText,
  hasText,
  
  // 文件操作（使用 PowerShell）
  setFiles,
  getFiles,
  hasFiles,
  
  // 图片操作（使用 PowerShell）
  setImage,
  getImage,
  
  // 通用操作
  clear,
  getType
};
