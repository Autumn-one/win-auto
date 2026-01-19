/**
 * 录制和回放模块
 * 录制鼠标键盘操作并回放
 */

const fs = require('fs');
const listener = require('./hook');
const mouse = require('./mouse');
const keyboard = require('./keyboard');

class Recorder {
  constructor() {
    this.recording = false;
    this.events = [];
    this.startTime = 0;
    this.keyboardHandler = null;
    this.mouseHandler = null;
  }

  /**
   * 开始录制
   */
  start() {
    if (this.recording) {
      throw new Error('Already recording');
    }

    this.recording = true;
    this.events = [];
    this.startTime = Date.now();

    // 键盘事件处理
    this.keyboardHandler = (event) => {
      if (this.recording) {
        this.events.push({
          type: 'keyboard',
          action: event.type,
          key: event.key,
          vkCode: event.vkCode,
          timestamp: Date.now() - this.startTime
        });
      }
    };

    // 鼠标事件处理
    this.mouseHandler = (event) => {
      if (this.recording) {
        const eventData = {
          type: 'mouse',
          action: event.type,
          x: event.x,
          y: event.y,
          timestamp: Date.now() - this.startTime
        };

        if (event.button) {
          eventData.button = event.button;
        }

        if (event.delta !== undefined) {
          eventData.delta = event.delta;
        }

        this.events.push(eventData);
      }
    };

    // 注册监听器
    listener.keyboard.on(this.keyboardHandler);
    listener.mouse.on(this.mouseHandler);

    console.log('Recording started...');
  }

  /**
   * 停止录制
   * @returns {Array} 录制的事件列表
   */
  stop() {
    if (!this.recording) {
      throw new Error('Not recording');
    }

    this.recording = false;

    // 移除监听器
    if (this.keyboardHandler) {
      listener.keyboard.off(this.keyboardHandler);
      this.keyboardHandler = null;
    }

    if (this.mouseHandler) {
      listener.mouse.off(this.mouseHandler);
      this.mouseHandler = null;
    }

    console.log(`Recording stopped. Captured ${this.events.length} events.`);
    return this.events;
  }

  /**
   * 保存录制到文件
   * @param {string} filename - 文件名
   */
  save(filename) {
    if (this.recording) {
      throw new Error('Cannot save while recording');
    }

    const data = {
      version: '1.0',
      duration: this.events.length > 0 ? this.events[this.events.length - 1].timestamp : 0,
      eventCount: this.events.length,
      events: this.events
    };

    fs.writeFileSync(filename, JSON.stringify(data, null, 2));
    console.log(`Recording saved to ${filename}`);
  }

  /**
   * 从文件加载录制
   * @param {string} filename - 文件名
   */
  load(filename) {
    const data = JSON.parse(fs.readFileSync(filename, 'utf8'));
    this.events = data.events || [];
    console.log(`Loaded ${this.events.length} events from ${filename}`);
  }

  /**
   * 回放录制
   * @param {Object} options - 选项 { speed, skipMouse, skipKeyboard }
   */
  async play(options = {}) {
    if (this.recording) {
      throw new Error('Cannot play while recording');
    }

    if (this.events.length === 0) {
      throw new Error('No events to play');
    }

    const speed = options.speed || 1.0;
    const skipMouse = options.skipMouse || false;
    const skipKeyboard = options.skipKeyboard || false;

    console.log(`Playing ${this.events.length} events at ${speed}x speed...`);

    let lastTimestamp = 0;

    for (const event of this.events) {
      // 等待到事件时间
      const delay = (event.timestamp - lastTimestamp) / speed;
      if (delay > 0) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }
      lastTimestamp = event.timestamp;

      // 执行事件
      try {
        if (event.type === 'mouse' && !skipMouse) {
          await this.playMouseEvent(event);
        } else if (event.type === 'keyboard' && !skipKeyboard) {
          await this.playKeyboardEvent(event);
        }
      } catch (error) {
        console.error('Error playing event:', error);
      }
    }

    console.log('Playback completed.');
  }

  /**
   * 回放鼠标事件
   * @param {Object} event - 事件对象
   */
  async playMouseEvent(event) {
    switch (event.action) {
      case 'move':
        mouse.move(event.x, event.y);
        break;
      case 'down':
        mouse.down(event.button);
        break;
      case 'up':
        mouse.up(event.button);
        break;
      case 'wheel':
        mouse.scroll(event.delta / 120); // 转换为滚动单位
        break;
    }
  }

  /**
   * 回放键盘事件
   * @param {Object} event - 事件对象
   */
  async playKeyboardEvent(event) {
    switch (event.action) {
      case 'keydown':
        keyboard.down(event.key);
        break;
      case 'keyup':
        keyboard.up(event.key);
        break;
    }
  }

  /**
   * 获取录制统计信息
   * @returns {Object}
   */
  getStats() {
    const stats = {
      totalEvents: this.events.length,
      mouseEvents: 0,
      keyboardEvents: 0,
      duration: 0
    };

    if (this.events.length > 0) {
      stats.duration = this.events[this.events.length - 1].timestamp;
      
      for (const event of this.events) {
        if (event.type === 'mouse') {
          stats.mouseEvents++;
        } else if (event.type === 'keyboard') {
          stats.keyboardEvents++;
        }
      }
    }

    return stats;
  }

  /**
   * 清空录制
   */
  clear() {
    if (this.recording) {
      throw new Error('Cannot clear while recording');
    }
    this.events = [];
  }

  /**
   * 是否正在录制
   * @returns {boolean}
   */
  isRecording() {
    return this.recording;
  }
}

// 创建默认实例
const defaultRecorder = new Recorder();

module.exports = {
  Recorder,
  start: () => defaultRecorder.start(),
  stop: () => defaultRecorder.stop(),
  save: (filename) => defaultRecorder.save(filename),
  load: (filename) => defaultRecorder.load(filename),
  play: (options) => defaultRecorder.play(options),
  getStats: () => defaultRecorder.getStats(),
  clear: () => defaultRecorder.clear(),
  isRecording: () => defaultRecorder.isRecording()
};
