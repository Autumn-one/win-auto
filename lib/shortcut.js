/**
 * 快捷方式操作模块
 * 使用 Windows Script Host (WSH) 实现
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const os = require('os');

/**
 * 创建快捷方式
 * @param {string} linkPath - 快捷方式路径（.lnk）
 * @param {Object} options - 选项
 * @returns {boolean}
 */
function create(linkPath, options = {}) {
  const {
    target,           // 目标路径
    args = '',        // 参数
    workingDir = '',  // 工作目录
    description = '', // 描述
    icon = '',        // 图标路径
    iconIndex = 0,    // 图标索引
    windowStyle = 1,  // 窗口样式：1=正常, 3=最大化, 7=最小化
    hotkey = ''       // 快捷键（如 "Ctrl+Alt+F"）
  } = options;

  if (!target) {
    throw new Error('Target is required');
  }

  // 确保路径是绝对路径
  const absLinkPath = path.resolve(linkPath);
  const absTarget = path.resolve(target);
  const absWorkingDir = workingDir ? path.resolve(workingDir) : path.dirname(absTarget);
  const absIcon = icon ? path.resolve(icon) : '';

  // 创建 VBScript
  const vbsScript = `
Set oWS = WScript.CreateObject("WScript.Shell")
Set oLink = oWS.CreateShortcut("${absLinkPath.replace(/\\/g, '\\\\')}")
oLink.TargetPath = "${absTarget.replace(/\\/g, '\\\\')}"
oLink.Arguments = "${args.replace(/"/g, '""')}"
oLink.WorkingDirectory = "${absWorkingDir.replace(/\\/g, '\\\\')}"
oLink.Description = "${description.replace(/"/g, '""')}"
${absIcon ? `oLink.IconLocation = "${absIcon.replace(/\\/g, '\\\\')},${iconIndex}"` : ''}
oLink.WindowStyle = ${windowStyle}
${hotkey ? `oLink.Hotkey = "${hotkey}"` : ''}
oLink.Save
`;

  // 写入临时 VBS 文件（使用 ANSI 编码）
  const tempVbs = path.join(os.tmpdir(), `shortcut_${Date.now()}.vbs`);
  fs.writeFileSync(tempVbs, vbsScript, 'latin1');

  try {
    // 执行 VBS
    execSync(`cscript //nologo "${tempVbs}"`, {
      stdio: 'pipe',
      windowsHide: true,
      encoding: 'utf8'
    });
    
    // 检查文件是否创建成功
    return fs.existsSync(absLinkPath);
  } catch (error) {
    console.error('Shortcut creation error:', error.message);
    return false;
  } finally {
    // 清理临时文件
    try {
      fs.unlinkSync(tempVbs);
    } catch (e) {}
  }
}

/**
 * 读取快捷方式信息
 * @param {string} linkPath - 快捷方式路径
 * @returns {Object|null}
 */
function read(linkPath) {
  if (!fs.existsSync(linkPath)) {
    return null;
  }

  const absLinkPath = path.resolve(linkPath);
  const outputFile = path.join(os.tmpdir(), `shortcut_info_${Date.now()}.txt`);

  // 创建 VBScript 读取快捷方式信息
  const vbsScript = `
Set oWS = WScript.CreateObject("WScript.Shell")
Set oLink = oWS.CreateShortcut("${absLinkPath.replace(/\\/g, '\\\\')}")
Set fso = CreateObject("Scripting.FileSystemObject")
Set file = fso.CreateTextFile("${outputFile.replace(/\\/g, '\\\\')}", True)
file.WriteLine oLink.TargetPath
file.WriteLine oLink.Arguments
file.WriteLine oLink.WorkingDirectory
file.WriteLine oLink.Description
file.WriteLine oLink.IconLocation
file.WriteLine oLink.WindowStyle
file.WriteLine oLink.Hotkey
file.Close
`;

  const tempVbs = path.join(os.tmpdir(), `read_shortcut_${Date.now()}.vbs`);
  fs.writeFileSync(tempVbs, vbsScript, 'latin1');

  try {
    execSync(`cscript //nologo "${tempVbs}"`, {
      stdio: 'ignore',
      windowsHide: true
    });

    if (fs.existsSync(outputFile)) {
      const content = fs.readFileSync(outputFile, 'utf8');
      const lines = content.split('\n').map(l => l.trim());

      const iconLocation = lines[4] || '';
      const iconParts = iconLocation.split(',');

      return {
        target: lines[0] || '',
        args: lines[1] || '',
        workingDir: lines[2] || '',
        description: lines[3] || '',
        icon: iconParts[0] || '',
        iconIndex: parseInt(iconParts[1]) || 0,
        windowStyle: parseInt(lines[5]) || 1,
        hotkey: lines[6] || ''
      };
    }

    return null;
  } catch (error) {
    return null;
  } finally {
    try {
      fs.unlinkSync(tempVbs);
      if (fs.existsSync(outputFile)) {
        fs.unlinkSync(outputFile);
      }
    } catch (e) {}
  }
}

/**
 * 删除快捷方式
 * @param {string} linkPath - 快捷方式路径
 * @returns {boolean}
 */
function remove(linkPath) {
  try {
    if (fs.existsSync(linkPath)) {
      fs.unlinkSync(linkPath);
      return true;
    }
    return false;
  } catch (error) {
    return false;
  }
}

/**
 * 检查是否为快捷方式
 * @param {string} linkPath - 路径
 * @returns {boolean}
 */
function isShortcut(linkPath) {
  return fs.existsSync(linkPath) && path.extname(linkPath).toLowerCase() === '.lnk';
}

/**
 * 获取特殊文件夹路径
 * @param {string} folder - 文件夹名称
 * @returns {string|null}
 */
function getSpecialFolder(folder) {
  const vbsScript = `
Set oWS = WScript.CreateObject("WScript.Shell")
WScript.Echo oWS.SpecialFolders("${folder}")
`;

  const tempVbs = path.join(os.tmpdir(), `special_folder_${Date.now()}.vbs`);
  fs.writeFileSync(tempVbs, vbsScript, 'latin1');

  try {
    const result = execSync(`cscript //nologo "${tempVbs}"`, {
      encoding: 'utf8',
      windowsHide: true
    });
    return result.trim();
  } catch (error) {
    return null;
  } finally {
    try {
      fs.unlinkSync(tempVbs);
    } catch (e) {}
  }
}

/**
 * 在桌面创建快捷方式
 * @param {string} name - 快捷方式名称
 * @param {Object} options - 选项
 * @returns {boolean}
 */
function createOnDesktop(name, options) {
  const desktop = getSpecialFolder('Desktop');
  if (!desktop) return false;

  const linkPath = path.join(desktop, name.endsWith('.lnk') ? name : `${name}.lnk`);
  return create(linkPath, options);
}

/**
 * 在开始菜单创建快捷方式
 * @param {string} name - 快捷方式名称
 * @param {Object} options - 选项
 * @returns {boolean}
 */
function createInStartMenu(name, options) {
  const startMenu = getSpecialFolder('Programs');
  if (!startMenu) return false;

  const linkPath = path.join(startMenu, name.endsWith('.lnk') ? name : `${name}.lnk`);
  return create(linkPath, options);
}

// 特殊文件夹常量
const SpecialFolders = {
  DESKTOP: 'Desktop',
  PROGRAMS: 'Programs',
  STARTUP: 'Startup',
  RECENT: 'Recent',
  SENDTO: 'SendTo',
  STARTMENU: 'StartMenu',
  FAVORITES: 'Favorites',
  APPDATA: 'AppData',
  FONTS: 'Fonts',
  MYDOCUMENTS: 'MyDocuments'
};

module.exports = {
  create,
  read,
  remove,
  isShortcut,
  getSpecialFolder,
  createOnDesktop,
  createInStartMenu,
  SpecialFolders
};
