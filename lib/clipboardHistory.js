/**
 * 剪贴板历史模块
 * 监控并记录剪贴板变化
 */

const clipboard = require('./clipboard');
const fs = require('fs');
const path = require('path');
const os = require('os');

/**
 * 剪贴板历史类
 */
class ClipboardHistory {
  constructor(options = {}) {
    this.maxSize = options.maxSize || 100;
    this.interval = options.interval || 500;
    this.history = [];
    this.running = false;
    this.timer = null;
    this.lastContent = null;
    this.lastType = null;
    this.callbacks = [];
    this.storageFile = options.storageFile || path.join(os.tmpdir(), 'clipboard-history.json');
    
    // 加载历史记录
    this.load();
  }

  /**
   * 开始监控
   */
  start() {
    if (this.running) return;

    this.running = true;
    this.timer = setInterval(() => {
      this.check();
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
   * 检查剪贴板变化
   */
  check() {
    try {
      const type = clipboard.getType();
      
      if (type === 'empty') {
        return;
      }

      let content = null;
      let changed = false;

      if (type === 'text') {
        content = clipboard.getText();
        changed = content !== this.lastContent || type !== this.lastType;
      } else if (type === 'files') {
        content = clipboard.getFiles();
        changed = JSON.stringify(content) !== JSON.stringify(this.lastContent) || type !== this.lastType;
      } else if (type === 'image') {
        // 图片类型只记录类型变化
        changed = type !== this.lastType;
        content = '[Image]';
      }

      if (changed && content) {
        this.add({
          type,
          content,
          timestamp: Date.now()
        });

        this.lastContent = content;
        this.lastType = type;

        // 触发回调
        this.callbacks.forEach(cb => {
          try {
            cb({ type, content, timestamp: Date.now() });
          } catch (error) {
            // 忽略回调错误
          }
        });
      }
    } catch (error) {
      // 忽略检查错误
    }
  }

  /**
   * 添加历史记录
   */
  add(entry) {
    this.history.unshift(entry);
    
    // 限制历史记录大小
    if (this.history.length > this.maxSize) {
      this.history = this.history.slice(0, this.maxSize);
    }

    // 自动保存
    this.save();
  }

  /**
   * 获取历史记录
   */
  getHistory() {
    return this.history;
  }

  /**
   * 获取指定索引的记录
   */
  get(index) {
    return this.history[index] || null;
  }

  /**
   * 清空历史记录
   */
  clear() {
    this.history = [];
    this.lastContent = null;
    this.lastType = null;
    this.save();
  }

  /**
   * 恢复指定记录到剪贴板
   */
  restore(index) {
    const entry = this.get(index);
    if (!entry) return false;

    try {
      if (entry.type === 'text') {
        return clipboard.setText(entry.content);
      } else if (entry.type === 'files') {
        return clipboard.setFiles(entry.content);
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  /**
   * 搜索历史记录
   */
  search(query) {
    const lowerQuery = query.toLowerCase();
    return this.history.filter(entry => {
      if (entry.type === 'text') {
        return entry.content.toLowerCase().includes(lowerQuery);
      } else if (entry.type === 'files') {
        return entry.content.some(f => f.toLowerCase().includes(lowerQuery));
      }
      return false;
    });
  }

  /**
   * 删除指定记录
   */
  remove(index) {
    if (index >= 0 && index < this.history.length) {
      this.history.splice(index, 1);
      this.save();
      return true;
    }
    return false;
  }

  /**
   * 添加变化回调
   */
  on(callback) {
    this.callbacks.push(callback);
  }

  /**
   * 移除变化回调
   */
  off(callback) {
    const index = this.callbacks.indexOf(callback);
    if (index > -1) {
      this.callbacks.splice(index, 1);
    }
  }

  /**
   * 保存历史记录到文件
   */
  save() {
    try {
      const data = JSON.stringify(this.history, null, 2);
      fs.writeFileSync(this.storageFile, data, 'utf8');
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * 从文件加载历史记录
   */
  load() {
    try {
      if (fs.existsSync(this.storageFile)) {
        const data = fs.readFileSync(this.storageFile, 'utf8');
        this.history = JSON.parse(data);
        return true;
      }
      return false;
    } catch (error) {
      this.history = [];
      return false;
    }
  }

  /**
   * 导出历史记录
   */
  export(filePath) {
    try {
      const data = JSON.stringify(this.history, null, 2);
      fs.writeFileSync(filePath, data, 'utf8');
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * 导入历史记录
   */
  import(filePath) {
    try {
      if (fs.existsSync(filePath)) {
        const data = fs.readFileSync(filePath, 'utf8');
        const imported = JSON.parse(data);
        
        // 合并历史记录
        this.history = [...imported, ...this.history];
        
        // 限制大小
        if (this.history.length > this.maxSize) {
          this.history = this.history.slice(0, this.maxSize);
        }
        
        this.save();
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  /**
   * 获取统计信息
   */
  getStats() {
    const textCount = this.history.filter(e => e.type === 'text').length;
    const filesCount = this.history.filter(e => e.type === 'files').length;
    const imageCount = this.history.filter(e => e.type === 'image').length;

    return {
      total: this.history.length,
      text: textCount,
      files: filesCount,
      image: imageCount,
      maxSize: this.maxSize,
      running: this.running
    };
  }

  /**
   * 是否正在运行
   */
  isRunning() {
    return this.running;
  }
}

// 默认实例
const defaultHistory = new ClipboardHistory();

module.exports = {
  ClipboardHistory,
  
  // 默认实例方法
  start: () => defaultHistory.start(),
  stop: () => defaultHistory.stop(),
  getHistory: () => defaultHistory.getHistory(),
  get: (index) => defaultHistory.get(index),
  clear: () => defaultHistory.clear(),
  restore: (index) => defaultHistory.restore(index),
  search: (query) => defaultHistory.search(query),
  remove: (index) => defaultHistory.remove(index),
  on: (callback) => defaultHistory.on(callback),
  off: (callback) => defaultHistory.off(callback),
  save: () => defaultHistory.save(),
  load: () => defaultHistory.load(),
  export: (filePath) => defaultHistory.export(filePath),
  import: (filePath) => defaultHistory.import(filePath),
  getStats: () => defaultHistory.getStats(),
  isRunning: () => defaultHistory.isRunning()
};
