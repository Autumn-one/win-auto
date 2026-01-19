/**
 * 音频模块
 * 播放系统声音和音频文件
 */

const koffi = require('koffi');

// 加载 winmm.dll (Windows Multimedia API)
const winmm = koffi.load('winmm.dll');

// 加载 kernel32.dll (用于 Beep)
const kernel32 = koffi.load('kernel32.dll');

// 定义 PlaySound API
const PlaySoundW = winmm.func('PlaySoundW', 'bool', ['str16', 'void*', 'uint32']);

// 定义 Beep API
const Beep = kernel32.func('Beep', 'bool', ['uint32', 'uint32']);

// 定义 waveOutSetVolume 和 waveOutGetVolume
const waveOutSetVolume = winmm.func('waveOutSetVolume', 'uint32', ['void*', 'uint32']);
const waveOutGetVolume = winmm.func('waveOutGetVolume', 'uint32', ['void*', 'uint32*']);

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
 * 播放提示音（使用 Windows Beep API）
 * @param {number} frequency - 频率 (37-32767 Hz)
 * @param {number} duration - 持续时间（毫秒）
 */
function beep(frequency = 800, duration = 200) {
  // Windows Beep API 的频率范围是 37-32767 Hz
  const freq = Math.max(37, Math.min(32767, frequency));
  return Beep(freq, duration);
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
 * 设置系统音量（使用 waveOutSetVolume API）
 * @param {number} volume - 音量 (0-100)
 * @returns {boolean} 是否成功
 */
function setVolume(volume) {
  // 将 0-100 转换为 0x0000-0xFFFF
  const vol = Math.max(0, Math.min(100, volume));
  const volumeValue = Math.floor((vol / 100) * 0xFFFF);
  
  // 左右声道使用相同音量：高 16 位是右声道，低 16 位是左声道
  const stereoVolume = (volumeValue << 16) | volumeValue;
  
  // WAVE_MAPPER = -1 (0xFFFFFFFF)
  const result = waveOutSetVolume(null, stereoVolume);
  return result === 0; // MMSYSERR_NOERROR = 0
}

/**
 * 获取系统音量
 * @returns {number} 音量 (0-100)
 */
function getVolume() {
  const volumePtr = Buffer.alloc(4);
  const result = waveOutGetVolume(null, volumePtr);
  
  if (result !== 0) {
    return -1;
  }
  
  // 读取左声道音量（低 16 位）
  const volumeValue = volumePtr.readUInt16LE(0);
  return Math.floor((volumeValue / 0xFFFF) * 100);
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
  setVolume,
  getVolume,
  SystemSounds
};
