/**
 * 压缩解压模块
 * 使用 Windows 内置的 PowerShell Compress-Archive 和 Expand-Archive
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

/**
 * 压缩文件或文件夹
 * @param {string|string[]} source - 源文件或文件夹路径
 * @param {string} destination - 目标 ZIP 文件路径
 * @param {Object} options - 选项
 * @returns {boolean}
 */
function compress(source, destination, options = {}) {
  const { force = false } = options;

  try {
    // 确保目标路径是绝对路径
    const destPath = path.resolve(destination);
    
    // 如果目标文件已存在且不强制覆盖，返回 false
    if (fs.existsSync(destPath) && !force) {
      return false;
    }

    // 处理源路径
    let sourcePaths;
    if (Array.isArray(source)) {
      sourcePaths = source.map(s => path.resolve(s));
    } else {
      sourcePaths = [path.resolve(source)];
    }

    // 检查源路径是否存在
    for (const src of sourcePaths) {
      if (!fs.existsSync(src)) {
        throw new Error(`Source not found: ${src}`);
      }
    }

    // 构建 PowerShell 命令
    const pathList = sourcePaths.map(p => `'${p}'`).join(',');
    const forceFlag = force ? ' -Force' : '';
    const psCommand = `Compress-Archive -Path ${pathList} -DestinationPath '${destPath}'${forceFlag}`;

    execSync(`powershell.exe -Command "${psCommand}"`, {
      windowsHide: true,
      stdio: 'pipe'
    });

    return fs.existsSync(destPath);
  } catch (error) {
    return false;
  }
}

/**
 * 解压文件
 * @param {string} source - ZIP 文件路径
 * @param {string} destination - 目标文件夹路径
 * @param {Object} options - 选项
 * @returns {boolean}
 */
function extract(source, destination, options = {}) {
  const { force = false } = options;

  try {
    const srcPath = path.resolve(source);
    const destPath = path.resolve(destination);

    // 检查源文件是否存在
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Source file not found: ${srcPath}`);
    }

    // 如果目标文件夹不存在，创建它
    if (!fs.existsSync(destPath)) {
      fs.mkdirSync(destPath, { recursive: true });
    }

    // 构建 PowerShell 命令
    const forceFlag = force ? ' -Force' : '';
    const psCommand = `Expand-Archive -Path '${srcPath}' -DestinationPath '${destPath}'${forceFlag}`;

    execSync(`powershell.exe -Command "${psCommand}"`, {
      windowsHide: true,
      stdio: 'pipe'
    });

    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 列出 ZIP 文件内容
 * @param {string} zipPath - ZIP 文件路径
 * @returns {Array|null}
 */
function list(zipPath) {
  try {
    const srcPath = path.resolve(zipPath);

    if (!fs.existsSync(srcPath)) {
      return null;
    }

    // 使用 PowerShell 列出内容
    const psCommand = `
$zip = [System.IO.Compression.ZipFile]::OpenRead('${srcPath}')
$zip.Entries | ForEach-Object {
  Write-Output "$($_.FullName)|$($_.Length)|$($_.CompressedLength)"
}
$zip.Dispose()
`;

    const output = execSync(`powershell.exe -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; ${psCommand}"`, {
      encoding: 'utf8',
      windowsHide: true
    });

    const entries = [];
    const lines = output.trim().split('\n');

    for (const line of lines) {
      const parts = line.trim().split('|');
      if (parts.length === 3) {
        entries.push({
          name: parts[0],
          size: parseInt(parts[1]) || 0,
          compressedSize: parseInt(parts[2]) || 0
        });
      }
    }

    return entries;
  } catch (error) {
    return null;
  }
}

/**
 * 检查是否为 ZIP 文件
 * @param {string} filePath - 文件路径
 * @returns {boolean}
 */
function isZip(filePath) {
  if (!fs.existsSync(filePath)) {
    return false;
  }

  try {
    // 检查文件头（ZIP 文件以 PK 开头）
    const fd = fs.openSync(filePath, 'r');
    const buffer = Buffer.alloc(2);
    fs.readSync(fd, buffer, 0, 2, 0);
    fs.closeSync(fd);

    return buffer[0] === 0x50 && buffer[1] === 0x4B; // 'PK'
  } catch (error) {
    return false;
  }
}

/**
 * 添加文件到 ZIP
 * @param {string} zipPath - ZIP 文件路径
 * @param {string|string[]} files - 要添加的文件
 * @returns {boolean}
 */
function add(zipPath, files) {
  try {
    const absZipPath = path.resolve(zipPath);
    
    // 如果 ZIP 不存在，创建新的
    if (!fs.existsSync(absZipPath)) {
      return compress(files, absZipPath);
    }

    // 否则需要先解压，添加文件，再压缩
    const tempDir = path.join(path.dirname(absZipPath), `.temp_${Date.now()}`);
    
    // 解压到临时目录
    if (!extract(absZipPath, tempDir)) {
      return false;
    }

    // 复制新文件到临时目录
    const filesToAdd = Array.isArray(files) ? files : [files];
    for (const file of filesToAdd) {
      const srcPath = path.resolve(file);
      const fileName = path.basename(srcPath);
      const destPath = path.join(tempDir, fileName);
      
      if (fs.existsSync(srcPath)) {
        fs.copyFileSync(srcPath, destPath);
      }
    }

    // 删除原 ZIP
    fs.unlinkSync(absZipPath);

    // 重新压缩
    const result = compress(tempDir, absZipPath);

    // 清理临时目录
    fs.rmSync(tempDir, { recursive: true, force: true });

    return result;
  } catch (error) {
    return false;
  }
}

/**
 * 从 ZIP 中提取单个文件
 * @param {string} zipPath - ZIP 文件路径
 * @param {string} fileName - 文件名
 * @param {string} destination - 目标路径
 * @returns {boolean}
 */
function extractFile(zipPath, fileName, destination) {
  try {
    const tempDir = path.join(path.dirname(zipPath), `.temp_extract_${Date.now()}`);
    
    // 解压整个 ZIP 到临时目录
    if (!extract(zipPath, tempDir)) {
      return false;
    }

    // 查找并复制文件
    const sourcePath = path.join(tempDir, fileName);
    if (fs.existsSync(sourcePath)) {
      fs.copyFileSync(sourcePath, destination);
      
      // 清理临时目录
      fs.rmSync(tempDir, { recursive: true, force: true });
      return true;
    }

    // 清理临时目录
    fs.rmSync(tempDir, { recursive: true, force: true });
    return false;
  } catch (error) {
    return false;
  }
}

module.exports = {
  compress,
  extract,
  list,
  isZip,
  add,
  extractFile
};
