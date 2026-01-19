/**
 * 音频模块
 * 播放系统声音和音频文件
 */

const { spawn } = require('child_process');
const koffi = require('koffi');

// 加载 winmm.dll (Windows Multimedia API)
const winmm = koffi.load('winmm.dll');

// 定义 PlaySound API
const PlaySoundW = winmm.func('PlaySoundW', 'bool', ['str16', 'void*', 'uint32']);

// PlaySound 标志
const SND_SYNC = 0x0000;      // 同步播放
const SND_ASYNC = 0x0001;     // 异步播放
const SND_NODEFAULT = 0x0002; // 不播放默认声音
const SND_MEMORY = 0x0004;    // 从内存播放
const SND_LOOP = 0x0008;      // 循环播放
const SND_NOSTOP = 0x0010;    // 不停止当前播放
const SND_FILENAME = 0x00020000; // 从文件播放
const SND_ALIAS = 0x00010000;    // 播放系统声音别名

/**
 * 系统声音别名
 */
const SystemSounds = {
  ASTERISK: 'SystemAsterisk',
  EXCLAMATION: 'SystemExclamation',
  HAND: 'SystemHand',
  QUESTION: 'SystemQuestion',
  DEFAULT: 'SystemDefault',
  WELCOME: 'SystemWelcome',
  EXIT: 'SystemExit'
};

/**
 * 播放音频文件
 * @param {string} filePath - 音频文件路径
 * @param {Object} options - 选项
 */
function play(filePath, options = {}) {
  const async = options.async !== false;
  const loop = options.loop || false;
  
  let flags = SND_FILENAME | SND_NODEFAULT;
  if (async) flags |= SND_ASYNC;
  if (loop) flags |= SND_LOOP;
  
  return PlaySoundW(filePath, null, flags);
}

/**
 * 播放系统声音
 * @param {string} soundName - 系统声音名称
 * @param {boolean} async - 是否异步播放
 */
function playSystem(soundName, async = true) {
  let flags = SND_ALIAS | SND_NODEFAULT;
  if (async) flags |= SND_ASYNC;
  
  return PlaySoundW(soundName, null, flags);
}

/**
 * 停止播放
 */
function stop() {
  return PlaySoundW(null, null, 0);
}

/**
 * 播放提示音
 */
function beep(frequency = 800, duration = 200) {
  return new Promise((resolve) => {
    const child = spawn('powershell.exe', [
      '-Command',
      `[console]::beep(${frequency}, ${duration})`
    ], {
      stdio: 'ignore'
    });
    
    child.on('exit', resolve);
  });
}

/**
 * 播放错误声音
 */
function error() {
  return playSystem(SystemSounds.HAND);
}

/**
 * 播放警告声音
 */
function warning() {
  return playSystem(SystemSounds.EXCLAMATION);
}

/**
 * 播放信息声音
 */
function info() {
  return playSystem(SystemSounds.ASTERISK);
}

/**
 * 播放问题声音
 */
function question() {
  return playSystem(SystemSounds.QUESTION);
}

/**
 * 播放默认声音
 */
function defaultSound() {
  return playSystem(SystemSounds.DEFAULT);
}

/**
 * 使用 PowerShell 播放音频（支持更多格式）
 * @param {string} filePath - 音频文件路径
 * @param {boolean} wait - 是否等待播放完成
 */
async function playWithPowerShell(filePath, wait = false) {
  const script = `
Add-Type -AssemblyName presentationCore
$mediaPlayer = New-Object System.Windows.Media.MediaPlayer
$mediaPlayer.Open('${filePath.replace(/\\/g, '\\\\')}')
$mediaPlayer.Play()
${wait ? 'Start-Sleep -Seconds 10' : ''}
`;

  return new Promise((resolve, reject) => {
    const child = spawn('powershell.exe', [
      '-Command',
      script
    ], {
      stdio: 'ignore'
    });
    
    child.on('exit', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Audio playback failed with code ${code}`));
      }
    });
    
    child.on('error', reject);
  });
}

/**
 * 设置系统音量
 * @param {number} volume - 音量 (0-100)
 */
async function setVolume(volume) {
  const vol = Math.max(0, Math.min(100, volume));
  const script = `
$obj = New-Object -ComObject WScript.Shell
1..50 | ForEach-Object { $obj.SendKeys([char]174) }
1..${Math.floor(vol / 2)} | ForEach-Object { $obj.SendKeys([char]175) }
`;

  return new Promise((resolve, reject) => {
    const child = spawn('powershell.exe', [
      '-Command',
      script
    ], {
      stdio: 'ignore'
    });
    
    child.on('exit', resolve);
    child.on('error', reject);
  });
}

/**
 * 静音/取消静音
 * @param {boolean} mute - 是否静音
 */
async function mute(mute = true) {
  const script = `
$obj = New-Object -ComObject WScript.Shell
$obj.SendKeys([char]173)
`;

  return new Promise((resolve, reject) => {
    const child = spawn('powershell.exe', [
      '-Command',
      script
    ], {
      stdio: 'ignore'
    });
    
    child.on('exit', resolve);
    child.on('error', reject);
  });
}

module.exports = {
  play,
  playSystem,
  stop,
  beep,
  error,
  warning,
  info,
  question,
  defaultSound,
  playWithPowerShell,
  setVolume,
  mute,
  SystemSounds
};
