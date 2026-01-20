/**
 * 任务计划程序模块
 * 使用 schtasks 命令实现
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

/**
 * 创建任务
 * @param {string} name - 任务名称
 * @param {Object} options - 选项
 * @returns {boolean}
 */
function create(name, options = {}) {
  const {
    command,          // 要执行的命令
    trigger = 'once', // 触发器类型: once, daily, weekly, monthly, onstart, onlogon, onidle
    startTime,        // 开始时间 HH:MM
    startDate,        // 开始日期 DD/MM/YYYY
    interval,         // 间隔（分钟）
    days,             // 星期几（weekly）或日期（monthly）
    runLevel = 'limited', // 运行级别: limited, highest
    user,             // 用户名
    password          // 密码
  } = options;

  if (!command) {
    throw new Error('Command is required');
  }

  const args = [
    'schtasks',
    '/create',
    '/tn', `"${name}"`,
    '/tr', `"${command}"`,
    '/sc', trigger
  ];

  // 添加开始时间
  if (startTime) {
    args.push('/st', startTime);
  }

  // 添加开始日期
  if (startDate) {
    args.push('/sd', startDate);
  }

  // 添加间隔
  if (interval) {
    args.push('/ri', interval.toString());
  }

  // 添加天数
  if (days) {
    args.push('/d', days);
  }

  // 添加运行级别
  args.push('/rl', runLevel);

  // 添加用户
  if (user) {
    args.push('/ru', user);
    if (password) {
      args.push('/rp', password);
    }
  }

  // 强制创建（覆盖已存在的任务）
  args.push('/f');

  try {
    execSync(args.join(' '), {
      encoding: 'utf8',
      windowsHide: true
    });
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 删除任务
 * @param {string} name - 任务名称
 * @returns {boolean}
 */
function remove(name) {
  try {
    execSync(`schtasks /delete /tn "${name}" /f`, {
      encoding: 'utf8',
      windowsHide: true
    });
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 运行任务
 * @param {string} name - 任务名称
 * @returns {boolean}
 */
function run(name) {
  try {
    execSync(`schtasks /run /tn "${name}"`, {
      encoding: 'utf8',
      windowsHide: true
    });
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 停止任务
 * @param {string} name - 任务名称
 * @returns {boolean}
 */
function stop(name) {
  try {
    execSync(`schtasks /end /tn "${name}"`, {
      encoding: 'utf8',
      windowsHide: true
    });
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 启用任务
 * @param {string} name - 任务名称
 * @returns {boolean}
 */
function enable(name) {
  try {
    execSync(`schtasks /change /tn "${name}" /enable`, {
      encoding: 'utf8',
      windowsHide: true
    });
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 禁用任务
 * @param {string} name - 任务名称
 * @returns {boolean}
 */
function disable(name) {
  try {
    execSync(`schtasks /change /tn "${name}" /disable`, {
      encoding: 'utf8',
      windowsHide: true
    });
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 列出所有任务
 * @returns {Array}
 */
function list() {
  try {
    const output = execSync('schtasks /query /fo csv /v', {
      encoding: 'utf8',
      windowsHide: true
    });

    const lines = output.split('\n').filter(l => l.trim());
    if (lines.length < 2) return [];

    const tasks = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = parseCsvLine(lines[i]);
      if (parts.length >= 9) {
        tasks.push({
          name: parts[0].replace(/^"(.*)"$/, '$1'),
          nextRun: parts[1].replace(/^"(.*)"$/, '$1'),
          status: parts[2].replace(/^"(.*)"$/, '$1'),
          lastRun: parts[3].replace(/^"(.*)"$/, '$1'),
          lastResult: parts[4].replace(/^"(.*)"$/, '$1'),
          author: parts[5].replace(/^"(.*)"$/, '$1'),
          taskToRun: parts[6].replace(/^"(.*)"$/, '$1'),
          startIn: parts[7].replace(/^"(.*)"$/, '$1'),
          comment: parts[8].replace(/^"(.*)"$/, '$1')
        });
      }
    }

    return tasks;
  } catch (error) {
    return [];
  }
}

/**
 * 解析 CSV 行
 */
function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      inQuotes = !inQuotes;
      current += char;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  if (current) {
    result.push(current);
  }

  return result;
}

/**
 * 查找任务
 * @param {string} name - 任务名称（支持部分匹配）
 * @returns {Array}
 */
function find(name) {
  const all = list();
  const lowerName = name.toLowerCase();
  return all.filter(t => t.name.toLowerCase().includes(lowerName));
}

/**
 * 检查任务是否存在
 * @param {string} name - 任务名称
 * @returns {boolean}
 */
function exists(name) {
  try {
    execSync(`schtasks /query /tn "${name}"`, {
      encoding: 'utf8',
      windowsHide: true,
      stdio: 'pipe'
    });
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 创建每日任务
 * @param {string} name - 任务名称
 * @param {string} command - 命令
 * @param {string} time - 时间 HH:MM
 * @returns {boolean}
 */
function daily(name, command, time) {
  return create(name, {
    command,
    trigger: 'daily',
    startTime: time
  });
}

/**
 * 创建每周任务
 * @param {string} name - 任务名称
 * @param {string} command - 命令
 * @param {string} days - 星期几（如 "MON,WED,FRI"）
 * @param {string} time - 时间 HH:MM
 * @returns {boolean}
 */
function weekly(name, command, days, time) {
  return create(name, {
    command,
    trigger: 'weekly',
    days,
    startTime: time
  });
}

/**
 * 创建开机启动任务
 * @param {string} name - 任务名称
 * @param {string} command - 命令
 * @returns {boolean}
 */
function onStartup(name, command) {
  return create(name, {
    command,
    trigger: 'onstart'
  });
}

/**
 * 创建登录时任务
 * @param {string} name - 任务名称
 * @param {string} command - 命令
 * @returns {boolean}
 */
function onLogon(name, command) {
  return create(name, {
    command,
    trigger: 'onlogon'
  });
}

/**
 * 创建间隔任务（每 N 分钟）
 * @param {string} name - 任务名称
 * @param {string} command - 命令
 * @param {number} minutes - 间隔分钟数
 * @returns {boolean}
 */
function interval(name, command, minutes) {
  return create(name, {
    command,
    trigger: 'minute',
    interval: minutes
  });
}

module.exports = {
  create,
  remove,
  run,
  stop,
  enable,
  disable,
  list,
  find,
  exists,
  daily,
  weekly,
  onStartup,
  onLogon,
  interval
};
