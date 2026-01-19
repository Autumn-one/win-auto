/**
 * 系统信息模块
 * 获取 CPU、内存、磁盘等系统信息
 */

const os = require('os');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

/**
 * 获取 CPU 信息
 * @returns {Object}
 */
function getCPUInfo() {
  const cpus = os.cpus();
  
  return {
    model: cpus[0].model,
    speed: cpus[0].speed,
    cores: cpus.length,
    architecture: os.arch()
  };
}

/**
 * 获取 CPU 使用率
 * @param {number} interval - 采样间隔（毫秒）
 * @returns {Promise<number>} CPU 使用率百分比
 */
async function getCPUUsage(interval = 1000) {
  const startUsage = process.cpuUsage();
  const startTime = Date.now();

  await new Promise(resolve => setTimeout(resolve, interval));

  const endUsage = process.cpuUsage(startUsage);
  const endTime = Date.now();

  const elapsedTime = (endTime - startTime) * 1000; // 转换为微秒
  const totalUsage = endUsage.user + endUsage.system;

  return Math.min(100, (totalUsage / elapsedTime) * 100);
}

/**
 * 获取系统 CPU 使用率（使用 wmic）
 * @returns {Promise<number>}
 */
async function getSystemCPUUsage() {
  try {
    const { stdout } = await execAsync('wmic cpu get loadpercentage', { encoding: 'utf8' });
    const lines = stdout.trim().split('\n');
    if (lines.length >= 2) {
      return parseInt(lines[1].trim());
    }
    return 0;
  } catch (error) {
    return 0;
  }
}

/**
 * 获取内存信息
 * @returns {Object}
 */
function getMemoryInfo() {
  const total = os.totalmem();
  const free = os.freemem();
  const used = total - free;

  return {
    total,
    free,
    used,
    usedPercent: ((used / total) * 100).toFixed(2),
    totalGB: (total / 1024 / 1024 / 1024).toFixed(2),
    freeGB: (free / 1024 / 1024 / 1024).toFixed(2),
    usedGB: (used / 1024 / 1024 / 1024).toFixed(2)
  };
}

/**
 * 获取磁盘信息
 * @returns {Promise<Array>}
 */
async function getDiskInfo() {
  try {
    const { stdout } = await execAsync('wmic logicaldisk get caption,freespace,size,volumename /format:csv', { encoding: 'utf8' });
    const lines = stdout.trim().split('\n').filter(line => line.trim());
    
    if (lines.length < 2) return [];

    const disks = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map(p => p.trim());
      if (parts.length >= 4 && parts[1]) {
        const size = parseInt(parts[3]) || 0;
        const free = parseInt(parts[2]) || 0;
        const used = size - free;

        disks.push({
          drive: parts[1],
          volumeName: parts[4] || '',
          total: size,
          free: free,
          used: used,
          usedPercent: size > 0 ? ((used / size) * 100).toFixed(2) : 0,
          totalGB: (size / 1024 / 1024 / 1024).toFixed(2),
          freeGB: (free / 1024 / 1024 / 1024).toFixed(2),
          usedGB: (used / 1024 / 1024 / 1024).toFixed(2)
        });
      }
    }

    return disks;
  } catch (error) {
    return [];
  }
}

/**
 * 获取系统信息
 * @returns {Object}
 */
function getSystemInfo() {
  return {
    platform: os.platform(),
    type: os.type(),
    release: os.release(),
    version: os.version(),
    hostname: os.hostname(),
    arch: os.arch(),
    uptime: os.uptime(),
    uptimeFormatted: formatUptime(os.uptime())
  };
}

/**
 * 格式化运行时间
 * @param {number} seconds - 秒数
 * @returns {string}
 */
function formatUptime(seconds) {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  const parts = [];
  if (days > 0) parts.push(`${days}天`);
  if (hours > 0) parts.push(`${hours}小时`);
  if (minutes > 0) parts.push(`${minutes}分钟`);
  if (secs > 0 || parts.length === 0) parts.push(`${secs}秒`);

  return parts.join(' ');
}

/**
 * 获取网络接口信息
 * @returns {Array}
 */
function getNetworkInfo() {
  const interfaces = os.networkInterfaces();
  const result = [];

  for (const [name, addrs] of Object.entries(interfaces)) {
    const ipv4 = addrs.find(addr => addr.family === 'IPv4');
    const ipv6 = addrs.find(addr => addr.family === 'IPv6');

    if (ipv4 || ipv6) {
      result.push({
        name,
        ipv4: ipv4 ? ipv4.address : null,
        ipv6: ipv6 ? ipv6.address : null,
        mac: ipv4 ? ipv4.mac : (ipv6 ? ipv6.mac : null),
        internal: ipv4 ? ipv4.internal : (ipv6 ? ipv6.internal : false)
      });
    }
  }

  return result;
}

/**
 * 获取用户信息
 * @returns {Object}
 */
function getUserInfo() {
  const userInfo = os.userInfo();
  return {
    username: userInfo.username,
    homedir: userInfo.homedir,
    shell: userInfo.shell,
    uid: userInfo.uid,
    gid: userInfo.gid
  };
}

/**
 * 获取完整的系统状态
 * @returns {Promise<Object>}
 */
async function getStatus() {
  const [diskInfo, cpuUsage] = await Promise.all([
    getDiskInfo(),
    getSystemCPUUsage()
  ]);

  return {
    system: getSystemInfo(),
    cpu: {
      ...getCPUInfo(),
      usage: cpuUsage
    },
    memory: getMemoryInfo(),
    disks: diskInfo,
    network: getNetworkInfo(),
    user: getUserInfo()
  };
}

module.exports = {
  getCPUInfo,
  getCPUUsage,
  getSystemCPUUsage,
  getMemoryInfo,
  getDiskInfo,
  getSystemInfo,
  getNetworkInfo,
  getUserInfo,
  getStatus
};
