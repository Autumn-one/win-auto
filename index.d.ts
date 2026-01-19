/**
 * TypeScript definitions for win-auto
 */

// ========== Mouse Module ==========

export namespace mouse {
  /**
   * 获取当前鼠标位置
   */
  export function position(): { x: number; y: number };

  /**
   * 移动鼠标到指定位置
   * @param x - X 坐标
   * @param y - Y 坐标
   */
  export function move(x: number, y: number): void;

  /**
   * 平滑移动鼠标
   * @param x - 目标 X 坐标
   * @param y - 目标 Y 坐标
   * @param duration - 移动时长（毫秒），默认 500ms
   */
  export function moveTo(x: number, y: number, duration?: number): Promise<void>;

  /**
   * 鼠标点击
   * @param button - 按钮类型: 'left', 'right', 'middle'
   * @param x - X 坐标（可选）
   * @param y - Y 坐标（可选）
   */
  export function click(button?: 'left' | 'right' | 'middle', x?: number, y?: number): void;

  /**
   * 鼠标双击
   * @param button - 按钮类型: 'left', 'right', 'middle'
   * @param x - X 坐标（可选）
   * @param y - Y 坐标（可选）
   */
  export function doubleClick(button?: 'left' | 'right' | 'middle', x?: number, y?: number): void;

  /**
   * 鼠标按下
   * @param button - 按钮类型: 'left', 'right', 'middle'
   */
  export function down(button?: 'left' | 'right' | 'middle'): void;

  /**
   * 鼠标释放
   * @param button - 按钮类型: 'left', 'right' | 'middle'
   */
  export function up(button?: 'left' | 'right' | 'middle'): void;

  /**
   * 鼠标拖拽
   * @param x - 目标 X 坐标
   * @param y - 目标 Y 坐标
   * @param button - 按钮类型: 'left', 'right', 'middle'
   * @param duration - 拖拽时长（毫秒），默认 500ms
   */
  export function drag(x: number, y: number, button?: 'left' | 'right' | 'middle', duration?: number): Promise<void>;

  /**
   * 鼠标滚轮滚动
   * @param clicks - 滚动量，正数向上，负数向下
   */
  export function scroll(clicks: number): void;
}

// ========== Keyboard Module ==========

export namespace keyboard {
  /**
   * 按下键
   * @param key - 键名
   */
  export function down(key: string): void;

  /**
   * 释放键
   * @param key - 键名
   */
  export function up(key: string): void;

  /**
   * 按键（按下并释放）
   * @param key - 键名
   * @param delay - 按下和释放之间的延迟（毫秒），默认 50ms
   */
  export function press(key: string, delay?: number): Promise<void>;

  /**
   * 组合键（热键）
   * @param keys - 键名列表，例如 hotkey('ctrl', 'c')
   */
  export function hotkey(...keys: string[]): Promise<void>;

  /**
   * 输入文本
   * @param text - 要输入的文本
   * @param interval - 每个字符之间的间隔（毫秒），默认 50ms
   */
  export function type(text: string, interval?: number): Promise<void>;

  /**
   * 快速输入文本（无延迟）
   * @param text - 要输入的文本
   */
  export function write(text: string): Promise<void>;

  /**
   * 虚拟键码映射表
   */
  export const VK_CODES: Record<string, number>;
}

// ========== Window Module ==========

export namespace window {
  /**
   * 窗口类
   */
  export class Window {
    constructor(hwnd: any);

    /**
     * 获取窗口标题
     */
    getTitle(): string;

    /**
     * 获取窗口位置和大小
     */
    getRect(): { x: number; y: number; width: number; height: number };

    /**
     * 激活窗口（置于前台）
     */
    activate(): void;

    /**
     * 移动窗口
     * @param x - X 坐标
     * @param y - Y 坐标
     */
    move(x: number, y: number): void;

    /**
     * 调整窗口大小
     * @param width - 宽度
     * @param height - 高度
     */
    resize(width: number, height: number): void;

    /**
     * 移动并调整窗口大小
     * @param x - X 坐标
     * @param y - Y 坐标
     * @param width - 宽度
     * @param height - 高度
     */
    setRect(x: number, y: number, width: number, height: number): void;

    /**
     * 最大化窗口
     */
    maximize(): void;

    /**
     * 最小化窗口
     */
    minimize(): void;

    /**
     * 恢复窗口
     */
    restore(): void;

    /**
     * 隐藏窗口
     */
    hide(): void;

    /**
     * 显示窗口
     */
    show(): void;

    /**
     * 判断窗口是否可见
     */
    isVisible(): boolean;
  }

  /**
   * 查找窗口
   * @param title - 窗口标题（支持部分匹配）
   */
  export function find(title: string): Window | null;

  /**
   * 获取所有窗口
   */
  export function getAll(): Window[];

  /**
   * 获取当前活动窗口
   */
  export function getActive(): Window | null;
}

// ========== Screen Module ==========

export namespace screen {
  /**
   * 获取屏幕尺寸
   */
  export function size(): { width: number; height: number };

  /**
   * 获取屏幕宽度
   */
  export function width(): number;

  /**
   * 获取屏幕高度
   */
  export function height(): number;
}


// ========== Listener Module ==========

export namespace listener {
  /**
   * 键盘事件
   */
  export interface KeyboardEvent {
    /** 事件类型 */
    type: 'keydown' | 'keyup';
    /** 键名 */
    key: string;
    /** 虚拟键码 */
    vkCode: number;
    /** 扫描码 */
    scanCode: number;
    /** 时间戳 */
    time: number;
  }

  /**
   * 鼠标事件
   */
  export interface MouseEvent {
    /** 事件类型 */
    type: 'move' | 'down' | 'up' | 'wheel';
    /** 鼠标按钮 */
    button?: 'left' | 'right' | 'middle';
    /** X 坐标 */
    x: number;
    /** Y 坐标 */
    y: number;
    /** 滚轮增量（仅 wheel 事件） */
    delta?: number;
    /** 时间戳 */
    time: number;
  }

  /**
   * 键盘监听器
   */
  export namespace keyboard {
    /**
     * 添加键盘事件监听器
     * @param callback - 回调函数，返回 false 可阻止事件传播
     */
    export function on(callback: (event: KeyboardEvent) => boolean | void): void;

    /**
     * 移除键盘事件监听器
     */
    export function off(callback: (event: KeyboardEvent) => boolean | void): void;

    /**
     * 启动监听
     */
    export function start(): void;

    /**
     * 停止监听
     */
    export function stop(): void;
  }

  /**
   * 鼠标监听器
   */
  export namespace mouse {
    /**
     * 添加鼠标事件监听器
     * @param callback - 回调函数，返回 false 可阻止事件传播
     */
    export function on(callback: (event: MouseEvent) => boolean | void): void;

    /**
     * 移除鼠标事件监听器
     */
    export function off(callback: (event: MouseEvent) => boolean | void): void;

    /**
     * 启动监听
     */
    export function start(): void;

    /**
     * 停止监听
     */
    export function stop(): void;
  }
}

// ========== Clipboard Module ==========

export namespace clipboard {
  /**
   * 读取剪贴板文本
   */
  export function getText(): Promise<string | null>;

  /**
   * 写入文本到剪贴板
   */
  export function setText(text: string): Promise<boolean>;

  /**
   * 清空剪贴板
   */
  export function clear(): Promise<boolean>;

  /**
   * 检查剪贴板是否有文本
   */
  export function hasText(): Promise<boolean>;

  /**
   * 同步读取剪贴板
   */
  export function getTextSync(): string | null;

  /**
   * 同步写入剪贴板
   */
  export function setTextSync(text: string): boolean;

  /**
   * 复制文件到剪贴板
   */
  export function setFiles(filePaths: string | string[]): Promise<boolean>;

  /**
   * 获取剪贴板中的文件列表
   */
  export function getFiles(): Promise<string[] | null>;

  /**
   * 检查剪贴板是否包含文件
   */
  export function hasFiles(): Promise<boolean>;

  /**
   * 复制文件（同步）
   */
  export function setFilesSync(filePaths: string | string[]): boolean;

  /**
   * 获取剪贴板内容类型
   */
  export function getType(): Promise<'text' | 'files' | 'image' | 'empty'>;

  /**
   * 获取剪贴板中的图片
   */
  export function getImage(outputPath: string): Promise<boolean>;

  /**
   * 复制图片到剪贴板
   */
  export function setImage(imagePath: string): Promise<boolean>;
}

// ========== Screenshot Module ==========

export namespace screenshot {
  /**
   * 全屏截图
   */
  export function captureScreen(): { width: number; height: number; data: Buffer } | null;

  /**
   * 截取屏幕区域
   */
  export function captureRegion(x: number, y: number, width: number, height: number): Buffer | null;

  /**
   * 截图并保存
   */
  export function capture(filename: string, options?: {
    x?: number;
    y?: number;
    width?: number;
    height?: number;
  }): Promise<boolean>;

  /**
   * 保存为 BMP 文件
   */
  export function saveBMP(imageData: Buffer, width: number, height: number, filename: string): void;

  /**
   * 保存为 PNG 文件
   */
  export function savePNG(imageData: Buffer, width: number, height: number, filename: string): Promise<void>;
}

// ========== Process Module ==========

export namespace process {
  export interface ProcessInfo {
    name: string;
    pid: number;
    sessionName: string;
    sessionNumber: number;
    memUsage: string;
  }

  export interface ProcessDetails {
    pid: number;
    name: string;
    path: string;
    commandLine: string;
    memoryUsage: number;
  }

  export interface ChildProcess {
    pid: number;
    process: any;
    kill: (force?: boolean) => boolean;
  }

  /**
   * 获取所有进程列表
   */
  export function getAll(): Promise<ProcessInfo[]>;

  /**
   * 根据名称查找进程
   */
  export function find(name: string): Promise<ProcessInfo[]>;

  /**
   * 根据 PID 查找进程
   */
  export function findByPid(pid: number): Promise<ProcessInfo | null>;

  /**
   * 终止进程
   */
  export function kill(pid: number, force?: boolean): boolean;

  /**
   * 根据名称终止进程
   */
  export function killByName(name: string, force?: boolean): Promise<number>;

  /**
   * 启动进程
   */
  export function start(command: string, options?: {
    args?: string[];
    cwd?: string;
    detached?: boolean;
    stdio?: any;
  }): ChildProcess;

  /**
   * 检查进程是否存在
   */
  export function exists(pid: number): Promise<boolean>;

  /**
   * 检查进程是否正在运行
   */
  export function isRunning(name: string): Promise<boolean>;

  /**
   * 获取进程详细信息
   */
  export function getInfo(pid: number): Promise<ProcessDetails | null>;
}

// ========== System Module ==========

export namespace system {
  export interface CPUInfo {
    model: string;
    speed: number;
    cores: number;
    architecture: string;
  }

  export interface MemoryInfo {
    total: number;
    free: number;
    used: number;
    usedPercent: string;
    totalGB: string;
    freeGB: string;
    usedGB: string;
  }

  export interface DiskInfo {
    drive: string;
    volumeName: string;
    total: number;
    free: number;
    used: number;
    usedPercent: string;
    totalGB: string;
    freeGB: string;
    usedGB: string;
  }

  export interface SystemInfo {
    platform: string;
    type: string;
    release: string;
    version: string;
    hostname: string;
    arch: string;
    uptime: number;
    uptimeFormatted: string;
  }

  export interface NetworkInfo {
    name: string;
    ipv4: string | null;
    ipv6: string | null;
    mac: string | null;
    internal: boolean;
  }

  export interface UserInfo {
    username: string;
    homedir: string;
    shell: string | null;
    uid: number;
    gid: number;
  }

  export interface SystemStatus {
    system: SystemInfo;
    cpu: CPUInfo & { usage: number };
    memory: MemoryInfo;
    disks: DiskInfo[];
    network: NetworkInfo[];
    user: UserInfo;
  }

  /**
   * 获取 CPU 信息
   */
  export function getCPUInfo(): CPUInfo;

  /**
   * 获取 CPU 使用率
   */
  export function getCPUUsage(interval?: number): Promise<number>;

  /**
   * 获取系统 CPU 使用率
   */
  export function getSystemCPUUsage(): Promise<number>;

  /**
   * 获取内存信息
   */
  export function getMemoryInfo(): MemoryInfo;

  /**
   * 获取磁盘信息
   */
  export function getDiskInfo(): Promise<DiskInfo[]>;

  /**
   * 获取系统信息
   */
  export function getSystemInfo(): SystemInfo;

  /**
   * 获取网络接口信息
   */
  export function getNetworkInfo(): NetworkInfo[];

  /**
   * 获取用户信息
   */
  export function getUserInfo(): UserInfo;

  /**
   * 获取完整的系统状态
   */
  export function getStatus(): Promise<SystemStatus>;
}

// ========== Utils Module ==========

export namespace utils {
  export interface Color {
    r: number;
    g: number;
    b: number;
    hex: string;
  }

  export interface Point {
    x: number;
    y: number;
  }

  export interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
  }

  /**
   * 延迟函数
   */
  export function sleep(ms: number): Promise<void>;

  /**
   * 获取指定位置的像素颜色
   */
  export function getPixelColor(x: number, y: number): Color | null;

  /**
   * 获取鼠标当前位置的颜色
   */
  export function getColorAtCursor(): Color | null;

  /**
   * 比较两个颜色是否相似
   */
  export function colorMatch(color1: Color, color2: Color, tolerance?: number): boolean;

  /**
   * 等待指定位置出现指定颜色
   */
  export function waitForColor(x: number, y: number, color: Color, options?: {
    timeout?: number;
    interval?: number;
    tolerance?: number;
  }): Promise<boolean>;

  /**
   * 等待条件满足
   */
  export function waitFor(condition: () => boolean | Promise<boolean>, options?: {
    timeout?: number;
    interval?: number;
  }): Promise<boolean>;

  /**
   * 重试执行函数
   */
  export function retry<T>(fn: () => T | Promise<T>, options?: {
    retries?: number;
    delay?: number;
  }): Promise<T>;

  /**
   * 生成随机延迟
   */
  export function randomSleep(min: number, max: number): Promise<void>;

  /**
   * 计算两点之间的距离
   */
  export function distance(point1: Point, point2: Point): number;

  /**
   * 检查点是否在矩形内
   */
  export function pointInRect(point: Point, rect: Rect): boolean;

  /**
   * 生成随机坐标
   */
  export function randomPoint(rect: Rect): Point;

  /**
   * 颜色转换：十六进制转 RGB
   */
  export function hexToRgb(hex: string): Color | null;

  /**
   * 颜色转换：RGB 转十六进制
   */
  export function rgbToHex(r: number, g: number, b: number): string;
}

// ========== Recorder Module ==========

export namespace recorder {
  export interface RecordEvent {
    type: 'mouse' | 'keyboard';
    action: string;
    timestamp: number;
    [key: string]: any;
  }

  export interface RecordStats {
    totalEvents: number;
    mouseEvents: number;
    keyboardEvents: number;
    duration: number;
  }

  export class Recorder {
    /**
     * 开始录制
     */
    start(): void;

    /**
     * 停止录制
     */
    stop(): RecordEvent[];

    /**
     * 保存录制到文件
     */
    save(filename: string): void;

    /**
     * 从文件加载录制
     */
    load(filename: string): void;

    /**
     * 回放录制
     */
    play(options?: {
      speed?: number;
      skipMouse?: boolean;
      skipKeyboard?: boolean;
    }): Promise<void>;

    /**
     * 获取录制统计信息
     */
    getStats(): RecordStats;

    /**
     * 清空录制
     */
    clear(): void;

    /**
     * 是否正在录制
     */
    isRecording(): boolean;
  }

  /**
   * 开始录制（默认实例）
   */
  export function start(): void;

  /**
   * 停止录制（默认实例）
   */
  export function stop(): RecordEvent[];

  /**
   * 保存录制到文件（默认实例）
   */
  export function save(filename: string): void;

  /**
   * 从文件加载录制（默认实例）
   */
  export function load(filename: string): void;

  /**
   * 回放录制（默认实例）
   */
  export function play(options?: {
    speed?: number;
    skipMouse?: boolean;
    skipKeyboard?: boolean;
  }): Promise<void>;

  /**
   * 获取录制统计信息（默认实例）
   */
  export function getStats(): RecordStats;

  /**
   * 清空录制（默认实例）
   */
  export function clear(): void;

  /**
   * 是否正在录制（默认实例）
   */
  export function isRecording(): boolean;
}

// ========== Enhanced Keyboard Module ==========

declare module './index' {
  namespace keyboard {
    /**
     * 使用剪贴板输入文本（支持中文）
     */
    export function typeWithClipboard(text: string): Promise<void>;

    /**
     * 智能输入文本（自动选择最佳方式）
     */
    export function typeAuto(text: string, interval?: number): Promise<void>;
  }

  namespace window {
    interface Window {
      /**
       * 关闭窗口
       */
      close(): void;

      /**
       * 设置窗口置顶
       */
      setTopmost(topmost?: boolean): void;

      /**
       * 设置窗口透明度
       */
      setOpacity(opacity: number): void;

      /**
       * 闪烁窗口
       */
      flash(count?: number): void;

      /**
       * 获取窗口进程 ID
       */
      getProcessId(): number;

      /**
       * 判断窗口是否最小化
       */
      isMinimized(): boolean;

      /**
       * 判断窗口是否最大化
       */
      isMaximized(): boolean;
    }
  }
}

// ========== WebView Module ==========

export namespace webview {
  /**
   * WebView 类
   */
  export class WebView {
    constructor(options?: {
      title?: string;
      width?: number;
      height?: number;
      resizable?: boolean;
      debug?: boolean;
      html?: string;
      url?: string;
    });

    /**
     * 显示 WebView
     */
    show(content?: string): Promise<void>;

    /**
     * 关闭 WebView
     */
    close(): void;

    /**
     * 等待窗口关闭
     */
    wait(): Promise<void>;
  }

  /**
   * 快速显示 HTML
   */
  export function showHTML(html: string, options?: {
    title?: string;
    width?: number;
    height?: number;
    resizable?: boolean;
    debug?: boolean;
  }): Promise<WebView>;

  /**
   * 快速显示 URL
   */
  export function showURL(url: string, options?: {
    title?: string;
    width?: number;
    height?: number;
    resizable?: boolean;
    debug?: boolean;
  }): Promise<WebView>;

  /**
   * 显示消息框
   */
  export function showMessage(message: string, options?: {
    title?: string;
    width?: number;
    height?: number;
  }): Promise<WebView>;

  /**
   * 显示输入框
   */
  export function showPrompt(prompt: string, options?: {
    title?: string;
    defaultValue?: string;
    width?: number;
    height?: number;
  }): Promise<string | null>;

  /**
   * 显示确认框
   */
  export function showConfirm(message: string, options?: {
    title?: string;
    width?: number;
    height?: number;
  }): Promise<boolean>;
}


// ========== WebView Module ==========

export namespace webview {
  /**
   * WebView 类
   */
  export class WebView {
    constructor(options?: {
      title?: string;
      width?: number;
      height?: number;
      resizable?: boolean;
      debug?: boolean;
      html?: string;
      url?: string;
    });

    /**
     * 显示 WebView
     */
    show(content?: string): Promise<void>;

    /**
     * 关闭 WebView
     */
    close(): void;

    /**
     * 等待窗口关闭
     */
    wait(): Promise<void>;
  }

  /**
   * 快速显示 HTML
   */
  export function showHTML(html: string, options?: {
    title?: string;
    width?: number;
    height?: number;
    resizable?: boolean;
    debug?: boolean;
  }): Promise<WebView>;

  /**
   * 快速显示 URL
   */
  export function showURL(url: string, options?: {
    title?: string;
    width?: number;
    height?: number;
    resizable?: boolean;
    debug?: boolean;
  }): Promise<WebView>;

  /**
   * 显示消息框
   */
  export function showMessage(message: string, options?: {
    title?: string;
    width?: number;
    height?: number;
  }): Promise<WebView>;

  /**
   * 显示输入框
   */
  export function showPrompt(prompt: string, options?: {
    title?: string;
    defaultValue?: string;
    width?: number;
    height?: number;
  }): Promise<string | null>;

  /**
   * 显示确认框
   */
  export function showConfirm(message: string, options?: {
    title?: string;
    width?: number;
    height?: number;
  }): Promise<boolean>;
}


// ========== Notification Module ==========

export namespace notification {
  /**
   * 显示 Windows 通知
   */
  export function show(title: string, message: string, options?: {
    appId?: string;
    icon?: string;
    sound?: boolean;
  }): Promise<void>;

  /**
   * 显示成功通知
   */
  export function success(title: string, message: string, options?: object): Promise<void>;

  /**
   * 显示错误通知
   */
  export function error(title: string, message: string, options?: object): Promise<void>;

  /**
   * 显示警告通知
   */
  export function warning(title: string, message: string, options?: object): Promise<void>;

  /**
   * 显示信息通知
   */
  export function info(title: string, message: string, options?: object): Promise<void>;
}

// ========== File Module ==========

export namespace file {
  export interface FileStats {
    size: number;
    created: Date;
    modified: Date;
    accessed: Date;
    isFile: boolean;
    isDirectory: boolean;
  }

  export interface FileInfo extends FileStats {
    name: string;
    path: string;
  }

  /**
   * 读取文件
   */
  export function read(filePath: string, encoding?: string): Promise<string>;

  /**
   * 写入文件
   */
  export function write(filePath: string, content: string, encoding?: string): Promise<void>;

  /**
   * 追加文件
   */
  export function append(filePath: string, content: string, encoding?: string): Promise<void>;

  /**
   * 删除文件
   */
  export function remove(filePath: string): Promise<void>;

  /**
   * 检查文件是否存在
   */
  export function exists(filePath: string): boolean;

  /**
   * 复制文件
   */
  export function copy(src: string, dest: string): Promise<void>;

  /**
   * 移动文件
   */
  export function move(src: string, dest: string): Promise<void>;

  /**
   * 获取文件信息
   */
  export function stat(filePath: string): Promise<FileStats>;

  /**
   * 读取 JSON 文件
   */
  export function readJSON(filePath: string): Promise<any>;

  /**
   * 写入 JSON 文件
   */
  export function writeJSON(filePath: string, data: any, pretty?: boolean): Promise<void>;

  /**
   * 列出目录内容
   */
  export function list(dirPath: string, options?: {
    fullPath?: boolean;
    withStats?: boolean;
  }): Promise<string[] | FileInfo[]>;

  /**
   * 递归列出目录内容
   */
  export function listRecursive(dirPath: string, options?: {
    includeDirs?: boolean;
  }): Promise<string[]>;

  /**
   * 创建目录
   */
  export function mkdir(dirPath: string, recursive?: boolean): Promise<void>;

  /**
   * 确保目录存在
   */
  export function ensureDir(dirPath: string): Promise<void>;

  /**
   * 删除目录
   */
  export function rmdir(dirPath: string, recursive?: boolean): Promise<void>;

  /**
   * 获取文件扩展名
   */
  export function getExtension(filePath: string): string;

  /**
   * 获取文件名（不含扩展名）
   */
  export function getBasename(filePath: string): string;

  /**
   * 获取目录名
   */
  export function getDirname(filePath: string): string;

  /**
   * 连接路径
   */
  export function join(...paths: string[]): string;

  /**
   * 解析路径
   */
  export function resolve(filePath: string): string;

  /**
   * 格式化文件大小
   */
  export function formatSize(bytes: number): string;

  /**
   * 搜索文件
   */
  export function search(dirPath: string, pattern: string | RegExp): Promise<string[]>;
}

// ========== Audio Module ==========

export namespace audio {
  export const SystemSounds: {
    ASTERISK: string;
    EXCLAMATION: string;
    HAND: string;
    QUESTION: string;
    DEFAULT: string;
    WELCOME: string;
    EXIT: string;
  };

  /**
   * 播放音频文件
   */
  export function play(filePath: string, options?: {
    async?: boolean;
    loop?: boolean;
  }): boolean;

  /**
   * 播放系统声音
   */
  export function playSystem(soundName: string, async?: boolean): boolean;

  /**
   * 停止播放
   */
  export function stop(): boolean;

  /**
   * 播放提示音
   */
  export function beep(frequency?: number, duration?: number): Promise<void>;

  /**
   * 播放错误声音
   */
  export function error(): boolean;

  /**
   * 播放警告声音
   */
  export function warning(): boolean;

  /**
   * 播放信息声音
   */
  export function info(): boolean;

  /**
   * 播放问题声音
   */
  export function question(): boolean;

  /**
   * 播放默认声音
   */
  export function defaultSound(): boolean;

  /**
   * 使用 PowerShell 播放音频
   */
  export function playWithPowerShell(filePath: string, wait?: boolean): Promise<void>;

  /**
   * 设置系统音量
   */
  export function setVolume(volume: number): Promise<void>;

  /**
   * 静音/取消静音
   */
  export function mute(mute?: boolean): Promise<void>;
}
