# Changelog

All notable changes to this project will be documented in this file.

## [0.2.0] - 2025-01-19

### Added

#### 新模块
- **clipboard** - 剪贴板操作模块
  - `getText()` - 读取剪贴板文本
  - `setText()` - 写入文本到剪贴板
  - `clear()` - 清空剪贴板
  - `hasText()` - 检查是否有文本

- **screenshot** - 屏幕截图模块
  - `captureScreen()` - 全屏截图
  - `captureRegion()` - 区域截图
  - `capture()` - 截图并保存
  - `saveBMP()` - 保存为 BMP
  - `savePNG()` - 保存为 PNG（需要 sharp）

- **process** - 进程管理模块
  - `getAll()` - 获取所有进程
  - `find()` - 查找进程
  - `findByPid()` - 根据 PID 查找
  - `kill()` - 终止进程
  - `killByName()` - 根据名称终止
  - `start()` - 启动进程
  - `exists()` - 检查进程是否存在
  - `isRunning()` - 检查是否运行
  - `getInfo()` - 获取进程详细信息

- **system** - 系统信息模块
  - `getCPUInfo()` - CPU 信息
  - `getCPUUsage()` - CPU 使用率
  - `getSystemCPUUsage()` - 系统 CPU 使用率
  - `getMemoryInfo()` - 内存信息
  - `getDiskInfo()` - 磁盘信息
  - `getSystemInfo()` - 系统信息
  - `getNetworkInfo()` - 网络接口信息
  - `getUserInfo()` - 用户信息
  - `getStatus()` - 完整系统状态

- **utils** - 实用工具模块
  - `sleep()` - 延迟
  - `randomSleep()` - 随机延迟
  - `getPixelColor()` - 获取像素颜色
  - `getColorAtCursor()` - 获取鼠标位置颜色
  - `colorMatch()` - 颜色匹配
  - `waitForColor()` - 等待颜色出现
  - `waitFor()` - 等待条件满足
  - `retry()` - 重试机制
  - `distance()` - 计算距离
  - `pointInRect()` - 点在矩形内判断
  - `randomPoint()` - 生成随机坐标
  - `hexToRgb()` - 十六进制转 RGB
  - `rgbToHex()` - RGB 转十六进制

- **recorder** - 录制和回放模块
  - `start()` - 开始录制
  - `stop()` - 停止录制
  - `save()` - 保存录制
  - `load()` - 加载录制
  - `play()` - 回放录制
  - `getStats()` - 获取统计信息
  - `clear()` - 清空录制
  - `isRecording()` - 是否正在录制

#### 增强现有功能

**keyboard 模块**
- `typeWithClipboard()` - 使用剪贴板输入（支持中文）
- `typeAuto()` - 智能输入（自动选择最佳方式）

**window 模块**
- `close()` - 关闭窗口
- `setTopmost()` - 设置窗口置顶
- `setOpacity()` - 设置窗口透明度
- `flash()` - 闪烁窗口
- `getProcessId()` - 获取窗口进程 ID
- `isMinimized()` - 判断是否最小化
- `isMaximized()` - 判断是否最大化

#### 新示例
- `clipboard-demo.js` - 剪贴板演示
- `screenshot-demo.js` - 截图演示
- `process-demo.js` - 进程管理演示
- `system-demo.js` - 系统信息演示
- `utils-demo.js` - 实用工具演示
- `recorder-demo.js` - 录制回放演示

### Changed
- 库名称从 `win-automation` 改为 `win-auto`
- 更新了所有文档和示例
- 完善了 TypeScript 类型定义

### Improved
- 更好的中文输入支持
- 更完善的错误处理
- 更详细的文档和示例

## [0.1.0] - 2025-01-19

### Added
- 初始版本发布
- 鼠标控制功能
- 键盘控制功能
- 窗口管理功能
- 屏幕信息功能
- 全局事件监听功能
- TypeScript 类型定义
- 基础示例和文档
