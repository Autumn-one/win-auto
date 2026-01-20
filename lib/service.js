/**
 * Windows 服务管理模块
 * 使用 Windows API (advapi32.dll) 实现
 */

const koffi = require('koffi');

// 加载 DLL
const advapi32 = koffi.load('advapi32.dll');

// 定义常量
const SC_MANAGER_ALL_ACCESS = 0xF003F;
const SERVICE_ALL_ACCESS = 0xF01FF;
const SERVICE_QUERY_STATUS = 0x0004;
const SERVICE_START = 0x0010;
const SERVICE_STOP = 0x0020;

// 服务状态
const SERVICE_STOPPED = 0x00000001;
const SERVICE_START_PENDING = 0x00000002;
const SERVICE_STOP_PENDING = 0x00000003;
const SERVICE_RUNNING = 0x00000004;
const SERVICE_CONTINUE_PENDING = 0x00000005;
const SERVICE_PAUSE_PENDING = 0x00000006;
const SERVICE_PAUSED = 0x00000007;

// 服务启动类型
const SERVICE_AUTO_START = 0x00000002;
const SERVICE_DEMAND_START = 0x00000003;
const SERVICE_DISABLED = 0x00000004;

// 定义结构体
const SERVICE_STATUS = koffi.struct('SERVICE_STATUS', {
  dwServiceType: 'uint32',
  dwCurrentState: 'uint32',
  dwControlsAccepted: 'uint32',
  dwWin32ExitCode: 'uint32',
  dwServiceSpecificExitCode: 'uint32',
  dwCheckPoint: 'uint32',
  dwWaitHint: 'uint32'
});

// 定义 Windows API
const OpenSCManagerW = advapi32.func('OpenSCManagerW', 'void*', ['str16', 'str16', 'uint32']);
const CloseServiceHandle = advapi32.func('CloseServiceHandle', 'bool', ['void*']);
const OpenServiceW = advapi32.func('OpenServiceW', 'void*', ['void*', 'str16', 'uint32']);
const StartServiceW = advapi32.func('StartServiceW', 'bool', ['void*', 'uint32', 'void*']);
const ControlService = advapi32.func('ControlService', 'bool', ['void*', 'uint32', SERVICE_STATUS]);
const QueryServiceStatus = advapi32.func('QueryServiceStatus', 'bool', ['void*', SERVICE_STATUS]);

const SERVICE_CONTROL_STOP = 0x00000001;
const SERVICE_CONTROL_PAUSE = 0x00000002;
const SERVICE_CONTROL_CONTINUE = 0x00000003;

/**
 * 获取服务状态名称
 */
function getStatusName(state) {
  const states = {
    [SERVICE_STOPPED]: 'stopped',
    [SERVICE_START_PENDING]: 'starting',
    [SERVICE_STOP_PENDING]: 'stopping',
    [SERVICE_RUNNING]: 'running',
    [SERVICE_CONTINUE_PENDING]: 'resuming',
    [SERVICE_PAUSE_PENDING]: 'pausing',
    [SERVICE_PAUSED]: 'paused'
  };
  return states[state] || 'unknown';
}

/**
 * 启动服务
 * @param {string} serviceName - 服务名称
 * @returns {boolean}
 */
function start(serviceName) {
  const scManager = OpenSCManagerW(null, null, SC_MANAGER_ALL_ACCESS);
  if (!scManager) return false;

  try {
    const service = OpenServiceW(scManager, serviceName, SERVICE_START);
    if (!service) return false;

    try {
      return StartServiceW(service, 0, null);
    } finally {
      CloseServiceHandle(service);
    }
  } finally {
    CloseServiceHandle(scManager);
  }
}

/**
 * 停止服务
 * @param {string} serviceName - 服务名称
 * @returns {boolean}
 */
function stop(serviceName) {
  const scManager = OpenSCManagerW(null, null, SC_MANAGER_ALL_ACCESS);
  if (!scManager) return false;

  try {
    const service = OpenServiceW(scManager, serviceName, SERVICE_STOP);
    if (!service) return false;

    try {
      const status = {};
      return ControlService(service, SERVICE_CONTROL_STOP, status);
    } finally {
      CloseServiceHandle(service);
    }
  } finally {
    CloseServiceHandle(scManager);
  }
}

/**
 * 暂停服务
 * @param {string} serviceName - 服务名称
 * @returns {boolean}
 */
function pause(serviceName) {
  const scManager = OpenSCManagerW(null, null, SC_MANAGER_ALL_ACCESS);
  if (!scManager) return false;

  try {
    const service = OpenServiceW(scManager, serviceName, SERVICE_ALL_ACCESS);
    if (!service) return false;

    try {
      const status = {};
      return ControlService(service, SERVICE_CONTROL_PAUSE, status);
    } finally {
      CloseServiceHandle(service);
    }
  } finally {
    CloseServiceHandle(scManager);
  }
}

/**
 * 恢复服务
 * @param {string} serviceName - 服务名称
 * @returns {boolean}
 */
function resume(serviceName) {
  const scManager = OpenSCManagerW(null, null, SC_MANAGER_ALL_ACCESS);
  if (!scManager) return false;

  try {
    const service = OpenServiceW(scManager, serviceName, SERVICE_ALL_ACCESS);
    if (!service) return false;

    try {
      const status = {};
      return ControlService(service, SERVICE_CONTROL_CONTINUE, status);
    } finally {
      CloseServiceHandle(service);
    }
  } finally {
    CloseServiceHandle(scManager);
  }
}

/**
 * 查询服务状态
 * @param {string} serviceName - 服务名称
 * @returns {Object|null}
 */
function status(serviceName) {
  const scManager = OpenSCManagerW(null, null, SC_MANAGER_ALL_ACCESS);
  if (!scManager) return null;

  try {
    const service = OpenServiceW(scManager, serviceName, SERVICE_QUERY_STATUS);
    if (!service) return null;

    try {
      const statusStruct = {};
      if (QueryServiceStatus(service, statusStruct)) {
        return {
          state: getStatusName(statusStruct.dwCurrentState),
          stateCode: statusStruct.dwCurrentState,
          running: statusStruct.dwCurrentState === SERVICE_RUNNING
        };
      }
      return null;
    } finally {
      CloseServiceHandle(service);
    }
  } finally {
    CloseServiceHandle(scManager);
  }
}

/**
 * 检查服务是否正在运行
 * @param {string} serviceName - 服务名称
 * @returns {boolean}
 */
function isRunning(serviceName) {
  const st = status(serviceName);
  return st ? st.running : false;
}

/**
 * 重启服务
 * @param {string} serviceName - 服务名称
 * @returns {boolean}
 */
function restart(serviceName) {
  if (!stop(serviceName)) return false;
  
  // 等待服务停止
  for (let i = 0; i < 30; i++) {
    const st = status(serviceName);
    if (st && st.state === 'stopped') break;
    
    // 简单延迟
    const start = Date.now();
    while (Date.now() - start < 1000) {}
  }
  
  return start(serviceName);
}

/**
 * 使用 sc 命令列出所有服务
 * @returns {Array}
 */
function list() {
  const { execSync } = require('child_process');
  
  try {
    const output = execSync('sc query type= service state= all', {
      encoding: 'utf8',
      windowsHide: true
    });
    
    const services = [];
    const lines = output.split('\n');
    let current = {};
    
    for (const line of lines) {
      const trimmed = line.trim();
      
      if (trimmed.startsWith('SERVICE_NAME:')) {
        if (current.name) services.push(current);
        current = { name: trimmed.split(':')[1].trim() };
      } else if (trimmed.startsWith('DISPLAY_NAME:')) {
        current.displayName = trimmed.split(':')[1].trim();
      } else if (trimmed.startsWith('STATE')) {
        const match = trimmed.match(/STATE\s+:\s+\d+\s+(\w+)/);
        if (match) current.state = match[1].toLowerCase();
      }
    }
    
    if (current.name) services.push(current);
    return services;
  } catch (error) {
    return [];
  }
}

/**
 * 查找服务
 * @param {string} name - 服务名称（支持部分匹配）
 * @returns {Array}
 */
function find(name) {
  const all = list();
  const lowerName = name.toLowerCase();
  return all.filter(s => 
    s.name.toLowerCase().includes(lowerName) ||
    (s.displayName && s.displayName.toLowerCase().includes(lowerName))
  );
}

module.exports = {
  start,
  stop,
  pause,
  resume,
  restart,
  status,
  isRunning,
  list,
  find
};
