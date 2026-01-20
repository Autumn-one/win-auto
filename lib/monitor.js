/**
 * 性能监控模块
 * 提供实时系统性能监控功能
 */

const os = require('os');
const { execSync } = require('child_process');

/**
 * 获取 CPU 使用率（实时）
 * @param {number} interval - 采样间隔（毫秒）
 * @returns {Promise<number>}
 */
async function getCPUUsage(interval = 1000) {
  const startUsage = process.cpuUsage();
  const startTime = Date.now();

  await new Promise(resolve => setTimeout(resolve, interval));

  const endUsage = process.cpuUsage(startUsage);
  const endTime = Date.now();
  const elapsedTime = endTime - startTime;

  const totalUsage = (endUsage.user + endUsage.system) / 1000; // 转换为毫秒
  const usage = (totalUsage / elapsedTime) * 100;

  return Math.min(100, Math.max(0, usage));
}

/**
 * 获取系统 CPU 使用率
 * @returns {Promise<number>}
 */
async function getSystemCPU() {
  try {
    const output = execSync('wmic cpu get loadpercentage /format:csv', {
      encoding: 'utf8',
      windowsHide: true
    });

    const lines = output.split('\n').filter(l => l.trim());
    if (lines.length >= 2) {
      const parts = lines[1].split(',');
      return parseInt(parts[1]) || 0;
    }

    return 0;
  } catch (error) {
    return 0;
  }
}

/**
 * 获取内存使用情况
 * @returns {Object}
 */
function getMemory() {
  const total = os.totalmem();
  const free = os.freemem();
  const used = total - free;
  const usedPercent = ((used / total) * 100).toFixed(2);

  return {
    total,
    free,
    used,
    usedPercent: parseFloat(usedPercent),
    totalGB: (total / 1024 / 1024 / 1024).toFixed(2),
    freeGB: (free / 1024 / 1024 / 1024).toFixed(2),
    usedGB: (used / 1024 / 1024 / 1024).toFixed(2)
  };
}

/**
 * 获取磁盘使用情况
 * @returns {Promise<Array>}
 */
async function getDisk() {
  try {
    const output = execSync('wmic logicaldisk get caption,freespace,size,volumename /format:csv', {
      encoding: 'utf8',
      windowsHide: true
    });

    const lines = output.split('\n').filter(l => l.trim());
    if (lines.length < 2) return [];

    const disks = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',');
      if (parts.length >= 4 && parts[1]) {
        const total = parseInt(parts[3]) || 0;
        const free = parseInt(parts[2]) || 0;
        const used = total - free;
        const usedPercent = total > 0 ? ((used / total) * 100).toFixed(2) : '0';

        disks.push({
          drive: parts[1],
          volumeName: parts[4] || '',
          total,
          free,
          used,
          usedPercent: parseFloat(usedPercent),
          totalGB: (total / 1024 / 1024 / 1024).toFixed(2),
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
 * 获取网络流量
 * @returns {Promise<Object>}
 */
async function getNetwork() {
  try {
    const output = execSync('netstat -e', {
      encoding: 'utf8',
      windowsHide: true
    });

    const lines = output.split('\n');
    let bytesReceived = 0;
    let bytesSent = 0;

    for (const line of lines) {
      if (line.includes('Bytes')) {
        const parts = line.trim().split(/\s+/);
        if (parts.length >= 3) {
          bytesReceived = parseInt(parts[1]) || 0;
          bytesSent = parseInt(parts[2]) || 0;
        }
        break;
      }
    }

    return {
      received: bytesReceived,
      sent: bytesSent,
      receivedMB: (bytesReceived / 1024 / 1024).toFixed(2),
      sentMB: (bytesSent / 1024 / 1024).toFixed(2),
      receivedGB: (bytesReceived / 1024 / 1024 / 1024).toFixed(2),
      sentGB: (bytesSent / 1024 / 1024 / 1024).toFixed(2)
    };
  } catch (error) {
    return {
      received: 0,
      sent: 0,
      receivedMB: '0',
      sentMB: '0',
      receivedGB: '0',
      sentGB: '0'
    };
  }
}

/**
 * 获取进程数量
 * @returns {number}
 */
function getProcessCount() {
  try {
    const output = execSync('tasklist', {
      encoding: 'utf8',
      windowsHide: true
    });

    const lines = output.split('\n').filter(l => l.trim() && !l.startsWith('='));
    return Math.max(0, lines.length - 3); // 减去标题行
  } catch (error) {
    return 0;
  }
}

/**
 * 获取系统运行时间
 * @returns {Object}
 */
function getUptime() {
  const uptime = os.uptime();
  const days = Math.floor(uptime / 86400);
  const hours = Math.floor((uptime % 86400) / 3600);
  const minutes = Math.floor((uptime % 3600) / 60);
  const seconds = Math.floor(uptime % 60);

  return {
    seconds: uptime,
    formatted: `${days}天 ${hours}小时 ${minutes}分钟 ${seconds}秒`,
    days,
    hours,
    minutes
  };
}

/**
 * 获取完整的系统快照
 * @returns {Promise<Object>}
 */
async function snapshot() {
  const [cpu, memory, disk, network] = await Promise.all([
    getSystemCPU(),
    Promise.resolve(getMemory()),
    getDisk(),
    getNetwork()
  ]);

  return {
    timestamp: new Date().toISOString(),
    cpu: {
      usage: cpu,
      cores: os.cpus().length,
      model: os.cpus()[0].model
    },
    memory,
    disk,
    network,
    uptime: getUptime(),
    processCount: getProcessCount()
  };
}

/**
 * 监控类 - 持续监控系统性能
 */
class Monitor {
  constructor(interval = 1000) {
    this.interval = interval;
    this.running = false;
    this.timer = null;
    this.callbacks = [];
    this.history = [];
    this.maxHistory = 100;
  }

  /**
   * 开始监控
   */
  start() {
    if (this.running) return;

    this.running = true;
    this.timer = setInterval(async () => {
      const data = await snapshot();
      
      // 保存历史记录
      this.history.push(data);
      if (this.history.length > this.maxHistory) {
        this.history.shift();
      }

      // 触发回调
      this.callbacks.forEach(cb => {
        try {
          cb(data);
        } catch (error) {
          // 忽略回调错误
        }
      });
    }, this.interval);
  }

  /**
   * 停止监控
   */
  stop() {
    if (!this.running) return;

    this.running = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  /**
   * 添加监控回调
   */
  on(callback) {
    this.callbacks.push(callback);
  }

  /**
   * 移除监控回调
   */
  off(callback) {
    const index = this.callbacks.indexOf(callback);
    if (index > -1) {
      this.callbacks.splice(index, 1);
    }
  }

  /**
   * 获取历史记录
   */
  getHistory() {
    return this.history;
  }

  /**
   * 清空历史记录
   */
  clearHistory() {
    this.history = [];
  }

  /**
   * 设置最大历史记录数
   */
  setMaxHistory(max) {
    this.maxHistory = max;
    while (this.history.length > this.maxHistory) {
      this.history.shift();
    }
  }

  /**
   * 是否正在运行
   */
  isRunning() {
    return this.running;
  }
}

// 默认监控实例
const defaultMonitor = new Monitor();

module.exports = {
  getCPUUsage,
  getSystemCPU,
  getMemory,
  getDisk,
  getNetwork,
  getProcessCount,
  getUptime,
  snapshot,
  Monitor,
  
  // 默认实例方法
  start: () => defaultMonitor.start(),
  stop: () => defaultMonitor.stop(),
  on: (callback) => defaultMonitor.on(callback),
  off: (callback) => defaultMonitor.off(callback),
  getHistory: () => defaultMonitor.getHistory(),
  clearHistory: () => defaultMonitor.clearHistory(),
  isRunning: () => defaultMonitor.isRunning()
};
