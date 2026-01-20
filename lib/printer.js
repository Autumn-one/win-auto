/**
 * 打印机管理模块
 * 使用 Windows 命令和 PowerShell 实现
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

/**
 * 列出所有打印机
 * @returns {Array}
 */
function list() {
  try {
    const output = execSync('wmic printer get name,default,drivername,portname,printerstatus /format:csv', {
      encoding: 'utf8',
      windowsHide: true
    });

    const lines = output.split('\n').filter(l => l.trim());
    if (lines.length < 2) return [];

    const printers = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',');
      if (parts.length >= 5) {
        printers.push({
          name: parts[2] || '',
          default: parts[1] === 'TRUE',
          driver: parts[3] || '',
          port: parts[4] || '',
          status: parseInt(parts[5]) || 0
        });
      }
    }

    return printers.filter(p => p.name);
  } catch (error) {
    return [];
  }
}

/**
 * 获取默认打印机
 * @returns {string|null}
 */
function getDefault() {
  try {
    const output = execSync('wmic printer where default=true get name /format:csv', {
      encoding: 'utf8',
      windowsHide: true
    });

    const lines = output.split('\n').filter(l => l.trim());
    if (lines.length >= 2) {
      const parts = lines[1].split(',');
      return parts[1] || null;
    }

    return null;
  } catch (error) {
    return null;
  }
}

/**
 * 设置默认打印机
 * @param {string} printerName - 打印机名称
 * @returns {boolean}
 */
function setDefault(printerName) {
  try {
    execSync(`rundll32 printui.dll,PrintUIEntry /y /n "${printerName}"`, {
      windowsHide: true,
      stdio: 'pipe'
    });
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 打印文件
 * @param {string} filePath - 文件路径
 * @param {Object} options - 选项
 * @returns {boolean}
 */
function print(filePath, options = {}) {
  const { printer } = options;

  if (!fs.existsSync(filePath)) {
    return false;
  }

  try {
    const absPath = path.resolve(filePath);
    
    if (printer) {
      // 打印到指定打印机
      execSync(`rundll32 printui.dll,PrintUIEntry /k /n "${printer}" /f "${absPath}"`, {
        windowsHide: true,
        stdio: 'pipe'
      });
    } else {
      // 打印到默认打印机
      const ext = path.extname(absPath).toLowerCase();
      
      if (ext === '.txt') {
        // 文本文件使用 print 命令
        execSync(`print "${absPath}"`, {
          windowsHide: true,
          stdio: 'pipe'
        });
      } else {
        // 其他文件使用默认程序打印
        execSync(`powershell.exe -Command "Start-Process -FilePath '${absPath}' -Verb Print -WindowStyle Hidden"`, {
          windowsHide: true,
          stdio: 'pipe'
        });
      }
    }
    
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 打印文本
 * @param {string} text - 文本内容
 * @param {Object} options - 选项
 * @returns {boolean}
 */
function printText(text, options = {}) {
  const tempFile = path.join(require('os').tmpdir(), `print_${Date.now()}.txt`);
  
  try {
    fs.writeFileSync(tempFile, text, 'utf8');
    const result = print(tempFile, options);
    
    // 延迟删除临时文件
    setTimeout(() => {
      try {
        fs.unlinkSync(tempFile);
      } catch (e) {}
    }, 5000);
    
    return result;
  } catch (error) {
    return false;
  }
}

/**
 * 查找打印机
 * @param {string} name - 打印机名称（支持部分匹配）
 * @returns {Array}
 */
function find(name) {
  const all = list();
  const lowerName = name.toLowerCase();
  return all.filter(p => p.name.toLowerCase().includes(lowerName));
}

/**
 * 检查打印机是否存在
 * @param {string} name - 打印机名称
 * @returns {boolean}
 */
function exists(name) {
  const all = list();
  return all.some(p => p.name === name);
}

/**
 * 获取打印机状态
 * @param {string} name - 打印机名称
 * @returns {Object|null}
 */
function status(name) {
  const all = list();
  return all.find(p => p.name === name) || null;
}

/**
 * 暂停打印机
 * @param {string} name - 打印机名称
 * @returns {boolean}
 */
function pause(name) {
  try {
    execSync(`rundll32 printui.dll,PrintUIEntry /Xg /n "${name}"`, {
      windowsHide: true,
      stdio: 'pipe'
    });
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 恢复打印机
 * @param {string} name - 打印机名称
 * @returns {boolean}
 */
function resume(name) {
  try {
    execSync(`rundll32 printui.dll,PrintUIEntry /Xr /n "${name}"`, {
      windowsHide: true,
      stdio: 'pipe'
    });
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 取消所有打印任务
 * @param {string} name - 打印机名称
 * @returns {boolean}
 */
function cancelAll(name) {
  try {
    execSync(`powershell.exe -Command "Get-Printer -Name '${name}' | Get-PrintJob | Remove-PrintJob"`, {
      windowsHide: true,
      stdio: 'pipe'
    });
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 获取打印任务列表
 * @param {string} name - 打印机名称
 * @returns {Array}
 */
function getJobs(name) {
  try {
    const output = execSync(`powershell.exe -Command "Get-Printer -Name '${name}' | Get-PrintJob | Select-Object Id,DocumentName,UserName,JobStatus | ConvertTo-Csv -NoTypeInformation"`, {
      encoding: 'utf8',
      windowsHide: true
    });

    const lines = output.split('\n').filter(l => l.trim());
    if (lines.length < 2) return [];

    const jobs = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].replace(/"/g, '').split(',');
      if (parts.length >= 4) {
        jobs.push({
          id: parseInt(parts[0]) || 0,
          document: parts[1] || '',
          user: parts[2] || '',
          status: parts[3] || ''
        });
      }
    }

    return jobs;
  } catch (error) {
    return [];
  }
}

module.exports = {
  list,
  getDefault,
  setDefault,
  print,
  printText,
  find,
  exists,
  status,
  pause,
  resume,
  cancelAll,
  getJobs
};
