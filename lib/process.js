/**
 * 进程管理模块
 * 支持列出、启动、终止进程
 */

const koffi = require('koffi');
const { exec, spawn } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

// 加载 DLL
const kernel32 = koffi.load('kernel32.dll');
const psapi = koffi.load('psapi.dll');

// 常量
const PROCESS_QUERY_INFORMATION = 0x0400;
const PROCESS_VM_READ = 0x0010;
const PROCESS_TERMINATE = 0x0001;
const MAX_PATH = 260;

// Windows API
const OpenProcess = kernel32.func('OpenProcess', 'void*', ['uint32', 'bool', 'uint32']);
const CloseHandle = kernel32.func('CloseHandle', 'bool', ['void*']);
const TerminateProcess = kernel32.func('TerminateProcess', 'bool', ['void*', 'uint']);
const GetProcessImageFileNameW = psapi.func('GetProcessImageFileNameW', 'uint32', ['void*', 'str16', 'uint32']);

/**
 * 获取所有进程列表
 * @returns {Promise<Array>} 进程列表
 */
async function getAll() {
  try {
    const { stdout } = await execAsync('tasklist /FO CSV /NH', { encoding: 'utf8' });
    const lines = stdout.trim().split('\n');
    
    const processes = lines.map(line => {
      // 解析 CSV 格式
      const matches = line.match(/"([^"]*)"/g);
      if (!matches || matches.length < 5) return null;
      
      return {
        name: matches[0].replace(/"/g, ''),
        pid: parseInt(matches[1].replace(/"/g, '')),
        sessionName: matches[2].replace(/"/g, ''),
        sessionNumber: parseInt(matches[3].replace(/"/g, '')),
        memUsage: matches[4].replace(/"/g, '')
      };
    }).filter(p => p !== null);

    return processes;
  } catch (error) {
    console.error('Failed to get process list:', error);
    return [];
  }
}

/**
 * 根据名称查找进程
 * @param {string} name - 进程名称（支持部分匹配）
 * @returns {Promise<Array>} 匹配的进程列表
 */
async function find(name) {
  const processes = await getAll();
  const lowerName = name.toLowerCase();
  return processes.filter(p => p.name.toLowerCase().includes(lowerName));
}

/**
 * 根据 PID 查找进程
 * @param {number} pid - 进程 ID
 * @returns {Promise<Object|null>} 进程信息
 */
async function findByPid(pid) {
  const processes = await getAll();
  return processes.find(p => p.pid === pid) || null;
}

/**
 * 终止进程
 * @param {number} pid - 进程 ID
 * @param {boolean} force - 是否强制终止
 * @returns {boolean} 是否成功
 */
function kill(pid, force = false) {
  try {
    const hProcess = OpenProcess(PROCESS_TERMINATE, false, pid);
    if (!hProcess) {
      return false;
    }

    const result = TerminateProcess(hProcess, 1);
    CloseHandle(hProcess);
    return result;
  } catch (error) {
    console.error('Failed to kill process:', error);
    return false;
  }
}

/**
 * 根据名称终止进程
 * @param {string} name - 进程名称
 * @param {boolean} force - 是否强制终止
 * @returns {Promise<number>} 终止的进程数量
 */
async function killByName(name, force = false) {
  const processes = await find(name);
  let count = 0;
  
  for (const proc of processes) {
    if (kill(proc.pid, force)) {
      count++;
    }
  }
  
  return count;
}

/**
 * 启动进程
 * @param {string} command - 命令
 * @param {Object} options - 选项
 * @returns {Object} 子进程对象
 */
function start(command, options = {}) {
  const args = options.args || [];
  const cwd = options.cwd || process.cwd();
  const detached = options.detached !== false;

  const child = spawn(command, args, {
    cwd,
    detached,
    stdio: options.stdio || 'ignore',
    shell: true
  });

  if (detached) {
    child.unref();
  }

  return {
    pid: child.pid,
    process: child,
    kill: (force = false) => {
      if (force) {
        return kill(child.pid, true);
      } else {
        child.kill();
        return true;
      }
    }
  };
}

/**
 * 检查进程是否存在
 * @param {number} pid - 进程 ID
 * @returns {Promise<boolean>}
 */
async function exists(pid) {
  const proc = await findByPid(pid);
  return proc !== null;
}

/**
 * 检查进程是否正在运行
 * @param {string} name - 进程名称
 * @returns {Promise<boolean>}
 */
async function isRunning(name) {
  const processes = await find(name);
  return processes.length > 0;
}

/**
 * 获取进程详细信息（使用 wmic）
 * @param {number} pid - 进程 ID
 * @returns {Promise<Object|null>}
 */
async function getInfo(pid) {
  try {
    const { stdout } = await execAsync(
      `wmic process where ProcessId=${pid} get Name,ProcessId,ExecutablePath,CommandLine,WorkingSetSize /format:csv`,
      { encoding: 'utf8' }
    );
    
    const lines = stdout.trim().split('\n').filter(line => line.trim());
    if (lines.length < 2) return null;

    const headers = lines[0].split(',').map(h => h.trim());
    const values = lines[1].split(',');

    const info = {};
    headers.forEach((header, index) => {
      if (header && values[index] !== undefined) {
        info[header] = values[index].trim();
      }
    });

    return {
      pid: parseInt(info.ProcessId),
      name: info.Name,
      path: info.ExecutablePath,
      commandLine: info.CommandLine,
      memoryUsage: parseInt(info.WorkingSetSize) || 0
    };
  } catch (error) {
    return null;
  }
}

module.exports = {
  getAll,
  find,
  findByPid,
  kill,
  killByName,
  start,
  exists,
  isRunning,
  getInfo
};
