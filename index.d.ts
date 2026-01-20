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
  export function getText(): string | null;

  /**
   * 写入文本到剪贴板
   */
  export function setText(text: string): boolean;

  /**
   * 清空剪贴板
   */
  export function clear(): boolean;

  /**
   * 检查剪贴板是否有文本
   */
  export function hasText(): boolean;

  /**
   * 复制文件到剪贴板
   */
  export function setFiles(filePaths: string | string[]): boolean;

  /**
   * 获取剪贴板中的文件列表
   */
  export function getFiles(): string[] | null;

  /**
   * 检查剪贴板是否包含文件
   */
  export function hasFiles(): boolean;

  /**
   * 检查剪贴板是否包含图片
   */
  export function hasImage(): boolean;

  /**
   * 获取剪贴板内容类型
   */
  export function getType(): 'text' | 'files' | 'image' | 'empty';

  /**
   * 获取剪贴板中的图片（保存为 BMP 文件）
   */
  export function getImage(outputPath: string): boolean;

  /**
   * 复制图片到剪贴板（仅支持 BMP 格式）
   */
  export function setImage(imagePath: string): boolean;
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

// ========== FS Module (极简文件系统) ==========

export namespace fs {
  export interface FileInfo {
    path: string;
    name: string;
    ext: string;
    dir: string;
    size: number;
    isFile: boolean;
    isDir: boolean;
    modified: Date;
    created: Date;
  }

  export interface TreeOptions {
    dirs?: boolean;
    filter?: (path: string) => boolean;
  }

  export interface ChainAPI {
    // 读写
    read(): string;
    write(content: string): ChainAPI;
    append(content: string): ChainAPI;
    del(): ChainAPI;
    
    // 复制移动
    copy(dest: string): ChainAPI;
    move(dest: string): ChainAPI;
    
    // JSON
    json(): any;
    saveJson(data: any, pretty?: boolean): ChainAPI;
    
    // 目录
    ls(): string[];
    lsPath(): string[];
    lsInfo(): FileInfo[];
    tree(options?: TreeOptions): string[];
    mkdir(): ChainAPI;
    rmdir(): ChainAPI;
    
    // 信息
    exists(): boolean;
    info(): FileInfo | null;
    isFile(): boolean;
    isDir(): boolean;
    size(): number;
    formatSize(): string;
    
    // 搜索
    find(pattern: string | RegExp): string[];
    findByExt(ext: string): string[];
    
    // 路径
    name(withExt?: boolean): string;
    ext(): string;
    dir(): string;
    abs(): string;
    join(...paths: string[]): ChainAPI;
    
    // 原始路径
    path: string;
  }

  // 文件操作
  export function read(p: string): string;
  export function write(p: string, content: string): void;
  export function append(p: string, content: string): void;
  export function del(p: string): void;
  export function copy(src: string, dest: string): void;
  export function move(src: string, dest: string): void;
  export function exists(p: string): boolean;

  // JSON 操作
  export function json(p: string): any;
  export function saveJson(p: string, data: any, pretty?: boolean): void;

  // 目录操作
  export function ls(p: string): string[];
  export function lsPath(p: string): string[];
  export function lsInfo(p: string): FileInfo[];
  export function tree(p: string, options?: TreeOptions): string[];
  export function mkdir(p: string): void;
  export function rmdir(p: string): void;

  // 信息
  export function info(p: string): FileInfo | null;
  export function isFile(p: string): boolean;
  export function isDir(p: string): boolean;
  export function size(p: string): number;
  export function formatSize(bytes: number): string;

  // 搜索
  export function find(p: string, pattern: string | RegExp): string[];
  export function findByExt(p: string, ext: string): string[];

  // 路径
  export function join(...paths: string[]): string;
  export function abs(p: string): string;
  export function name(p: string, withExt?: boolean): string;
  export function ext(p: string): string;
  export function dir(p: string): string;

  // 链式 API
  export function $(p: string): ChainAPI;
}

// ========== Registry Module (注册表操作) ==========

export namespace registry {
  export interface RegistryValue {
    name: string;
    type: 'string' | 'expand_string' | 'binary' | 'dword' | 'qword' | 'unknown';
  }

  /**
   * 读取注册表值
   */
  export function read(path: string, name: string): any;

  /**
   * 写入注册表值
   */
  export function write(path: string, name: string, value: any, type?: 'string' | 'dword' | 'qword' | 'binary'): boolean;

  /**
   * 删除注册表值
   */
  export function deleteValue(path: string, name: string): boolean;

  /**
   * 删除注册表键
   */
  export function deleteKey(path: string): boolean;

  /**
   * 检查键是否存在
   */
  export function exists(path: string): boolean;

  /**
   * 列出键下的所有值
   */
  export function listValues(path: string): RegistryValue[];

  // 常量
  export const HKEY_CLASSES_ROOT: number;
  export const HKEY_CURRENT_USER: number;
  export const HKEY_LOCAL_MACHINE: number;
  export const HKEY_USERS: number;
  export const HKEY_CURRENT_CONFIG: number;
}

// ========== Env Module (环境变量) ==========

export namespace env {
  export interface EnvOptions {
    user?: boolean;
    system?: boolean;
    separator?: string;
    broadcast?: boolean;
  }

  /**
   * 获取环境变量
   */
  export function get(name: string, options?: EnvOptions): string | null;

  /**
   * 设置环境变量
   */
  export function set(name: string, value: string, options?: EnvOptions): boolean;

  /**
   * 删除环境变量
   */
  export function del(name: string, options?: EnvOptions): boolean;

  /**
   * 追加到环境变量
   */
  export function append(name: string, value: string, options?: EnvOptions): boolean;

  /**
   * 从环境变量中移除值
   */
  export function remove(name: string, value: string, options?: EnvOptions): boolean;

  /**
   * 检查环境变量是否存在
   */
  export function exists(name: string, options?: EnvOptions): boolean;

  /**
   * 列出所有环境变量
   */
  export function list(options?: EnvOptions): { [key: string]: string };

  /**
   * 展开环境变量
   */
  export function expand(str: string): string;
}

// ========== Power Module (电源管理) ==========

export namespace power {
  export interface PreventSleepOptions {
    display?: boolean;
  }

  /**
   * 关机
   */
  export function shutdown(force?: boolean): boolean;

  /**
   * 重启
   */
  export function restart(force?: boolean): boolean;

  /**
   * 注销
   */
  export function logoff(force?: boolean): boolean;

  /**
   * 锁定工作站
   */
  export function lock(): boolean;

  /**
   * 睡眠
   */
  export function sleep(hibernate?: boolean, force?: boolean): boolean;

  /**
   * 休眠
   */
  export function hibernate(force?: boolean): boolean;

  /**
   * 阻止系统休眠
   */
  export function preventSleep(options?: PreventSleepOptions): number;

  /**
   * 允许系统休眠
   */
  export function allowSleep(): number;
}

// ========== Shortcut Module (快捷方式) ==========

export namespace shortcut {
  export interface ShortcutOptions {
    target: string;
    args?: string;
    workingDir?: string;
    description?: string;
    icon?: string;
    iconIndex?: number;
    windowStyle?: 1 | 3 | 7;  // 1=正常, 3=最大化, 7=最小化
    hotkey?: string;
  }

  export interface ShortcutInfo {
    target: string;
    args: string;
    workingDir: string;
    description: string;
    icon: string;
    iconIndex: number;
    windowStyle: number;
    hotkey: string;
  }

  export const SpecialFolders: {
    DESKTOP: string;
    PROGRAMS: string;
    STARTUP: string;
    RECENT: string;
    SENDTO: string;
    STARTMENU: string;
    FAVORITES: string;
    APPDATA: string;
    FONTS: string;
    MYDOCUMENTS: string;
  };

  /**
   * 创建快捷方式
   */
  export function create(linkPath: string, options: ShortcutOptions): boolean;

  /**
   * 读取快捷方式信息
   */
  export function read(linkPath: string): ShortcutInfo | null;

  /**
   * 删除快捷方式
   */
  export function remove(linkPath: string): boolean;

  /**
   * 检查是否为快捷方式
   */
  export function isShortcut(linkPath: string): boolean;

  /**
   * 获取特殊文件夹路径
   */
  export function getSpecialFolder(folder: string): string | null;

  /**
   * 在桌面创建快捷方式
   */
  export function createOnDesktop(name: string, options: ShortcutOptions): boolean;

  /**
   * 在开始菜单创建快捷方式
   */
  export function createInStartMenu(name: string, options: ShortcutOptions): boolean;
}

// ========== CLI Module (命令行增强) ==========

export namespace cli {
  export interface RunOptions {
    cwd?: string;
    encoding?: string;
    timeout?: number;
    throwError?: boolean;
  }

  export interface RunResult {
    code: number;
    stdout: string;
    stderr: string;
  }

  export interface BatchOptions {
    args?: string[];
    cwd?: string;
  }

  export interface ScriptOptions {
    isFile?: boolean;
    cwd?: string;
  }

  export interface WindowOptions {
    title?: string;
    wait?: boolean;
  }

  /**
   * 运行命令（同步）
   */
  export function run(command: string, options?: RunOptions): string;

  /**
   * 运行命令（异步）
   */
  export function runAsync(command: string, options?: RunOptions): Promise<string>;

  /**
   * 以管理员权限运行
   */
  export function runAdmin(command: string, options?: { wait?: boolean }): boolean;

  /**
   * 隐藏窗口运行
   */
  export function runHidden(command: string, options?: { cwd?: string }): Promise<RunResult>;

  /**
   * 以指定用户身份运行
   */
  export function runAs(username: string, password: string, command: string): boolean;

  /**
   * 运行批处理文件
   */
  export function runBatch(batchFile: string, options?: BatchOptions): string;

  /**
   * 运行 PowerShell 脚本
   */
  export function runPowerShell(script: string, options?: ScriptOptions): string;

  /**
   * 运行 VBScript
   */
  export function runVBScript(script: string, options?: ScriptOptions): string;

  /**
   * 检查命令是否存在
   */
  export function exists(command: string): boolean;

  /**
   * 获取命令路径
   */
  export function which(command: string): string | null;

  /**
   * 在新窗口运行命令
   */
  export function runInNewWindow(command: string, options?: WindowOptions): void;
}

// ========== Service Module (服务管理) ==========

export namespace service {
  export interface ServiceInfo {
    name: string;
    displayName?: string;
    state: string;
  }

  export interface ServiceStatus {
    state: string;
    stateCode: number;
    running: boolean;
  }

  /**
   * 启动服务
   */
  export function start(serviceName: string): boolean;

  /**
   * 停止服务
   */
  export function stop(serviceName: string): boolean;

  /**
   * 暂停服务
   */
  export function pause(serviceName: string): boolean;

  /**
   * 恢复服务
   */
  export function resume(serviceName: string): boolean;

  /**
   * 重启服务
   */
  export function restart(serviceName: string): boolean;

  /**
   * 查询服务状态
   */
  export function status(serviceName: string): ServiceStatus | null;

  /**
   * 检查服务是否运行
   */
  export function isRunning(serviceName: string): boolean;

  /**
   * 列出所有服务
   */
  export function list(): ServiceInfo[];

  /**
   * 查找服务
   */
  export function find(name: string): ServiceInfo[];
}

// ========== Scheduler Module (任务计划程序) ==========

export namespace scheduler {
  export interface TaskInfo {
    name: string;
    nextRun: string;
    status: string;
    lastRun: string;
    lastResult: string;
    author: string;
    taskToRun: string;
    startIn: string;
    comment: string;
  }

  export interface CreateOptions {
    command: string;
    trigger?: 'once' | 'daily' | 'weekly' | 'monthly' | 'onstart' | 'onlogon' | 'onidle' | 'minute';
    startTime?: string;
    startDate?: string;
    interval?: number;
    days?: string;
    runLevel?: 'limited' | 'highest';
    user?: string;
    password?: string;
  }

  /**
   * 创建任务
   */
  export function create(name: string, options: CreateOptions): boolean;

  /**
   * 删除任务
   */
  export function remove(name: string): boolean;

  /**
   * 运行任务
   */
  export function run(name: string): boolean;

  /**
   * 停止任务
   */
  export function stop(name: string): boolean;

  /**
   * 启用任务
   */
  export function enable(name: string): boolean;

  /**
   * 禁用任务
   */
  export function disable(name: string): boolean;

  /**
   * 列出所有任务
   */
  export function list(): TaskInfo[];

  /**
   * 查找任务
   */
  export function find(name: string): TaskInfo[];

  /**
   * 检查任务是否存在
   */
  export function exists(name: string): boolean;

  /**
   * 创建每日任务
   */
  export function daily(name: string, command: string, time: string): boolean;

  /**
   * 创建每周任务
   */
  export function weekly(name: string, command: string, days: string, time: string): boolean;

  /**
   * 创建开机启动任务
   */
  export function onStartup(name: string, command: string): boolean;

  /**
   * 创建登录时任务
   */
  export function onLogon(name: string, command: string): boolean;

  /**
   * 创建间隔任务
   */
  export function interval(name: string, command: string, minutes: number): boolean;
}

// ========== Zip Module (压缩解压) ==========

export namespace zip {
  export interface ZipEntry {
    name: string;
    size: number;
    compressedSize: number;
  }

  export interface ZipOptions {
    force?: boolean;
  }

  /**
   * 压缩文件或文件夹
   */
  export function compress(source: string | string[], destination: string, options?: ZipOptions): boolean;

  /**
   * 解压文件
   */
  export function extract(source: string, destination: string, options?: ZipOptions): boolean;

  /**
   * 列出 ZIP 文件内容
   */
  export function list(zipPath: string): ZipEntry[] | null;

  /**
   * 检查是否为 ZIP 文件
   */
  export function isZip(filePath: string): boolean;

  /**
   * 添加文件到 ZIP
   */
  export function add(zipPath: string, files: string | string[]): boolean;

  /**
   * 从 ZIP 中提取单个文件
   */
  export function extractFile(zipPath: string, fileName: string, destination: string): boolean;
}

// ========== Crypto Module (加密解密) ==========

export namespace crypto {
  /**
   * 加密文本
   */
  export function encrypt(text: string, password: string): string;

  /**
   * 解密文本
   */
  export function decrypt(encryptedText: string, password: string): string | null;

  /**
   * 加密文件
   */
  export function encryptFile(inputPath: string, outputPath: string, password: string): Promise<boolean>;

  /**
   * 解密文件
   */
  export function decryptFile(inputPath: string, outputPath: string, password: string): Promise<boolean>;

  /**
   * 计算哈希值
   */
  export function hash(text: string, algorithm?: 'md5' | 'sha1' | 'sha256' | 'sha512'): string;

  /**
   * 计算文件哈希值
   */
  export function hashFile(filePath: string, algorithm?: 'md5' | 'sha1' | 'sha256' | 'sha512'): Promise<string>;

  /**
   * 生成随机字符串
   */
  export function random(length?: number, encoding?: 'hex' | 'base64'): string;

  /**
   * 生成 UUID
   */
  export function uuid(): string;

  /**
   * HMAC 签名
   */
  export function hmac(text: string, secret: string, algorithm?: string): string;

  /**
   * Base64 编码
   */
  export function base64Encode(text: string): string;

  /**
   * Base64 解码
   */
  export function base64Decode(encoded: string): string;

  /**
   * MD5 哈希
   */
  export function md5(text: string): string;

  /**
   * SHA1 哈希
   */
  export function sha1(text: string): string;

  /**
   * SHA256 哈希
   */
  export function sha256(text: string): string;

  /**
   * SHA512 哈希
   */
  export function sha512(text: string): string;

  /**
   * 比较两个哈希值
   */
  export function compareHash(a: string, b: string): boolean;
}

// ========== Printer Module (打印机管理) ==========

export namespace printer {
  export interface PrinterInfo {
    name: string;
    default: boolean;
    driver: string;
    port: string;
    status: number;
  }

  export interface PrintJob {
    id: number;
    document: string;
    user: string;
    status: string;
  }

  export interface PrintOptions {
    printer?: string;
  }

  /**
   * 列出所有打印机
   */
  export function list(): PrinterInfo[];

  /**
   * 获取默认打印机
   */
  export function getDefault(): string | null;

  /**
   * 设置默认打印机
   */
  export function setDefault(printerName: string): boolean;

  /**
   * 打印文件
   */
  export function print(filePath: string, options?: PrintOptions): boolean;

  /**
   * 打印文本
   */
  export function printText(text: string, options?: PrintOptions): boolean;

  /**
   * 查找打印机
   */
  export function find(name: string): PrinterInfo[];

  /**
   * 检查打印机是否存在
   */
  export function exists(name: string): boolean;

  /**
   * 获取打印机状态
   */
  export function status(name: string): PrinterInfo | null;

  /**
   * 暂停打印机
   */
  export function pause(name: string): boolean;

  /**
   * 恢复打印机
   */
  export function resume(name: string): boolean;

  /**
   * 取消所有打印任务
   */
  export function cancelAll(name: string): boolean;

  /**
   * 获取打印任务列表
   */
  export function getJobs(name: string): PrintJob[];
}

// ========== Monitor Module (性能监控) ==========

export namespace monitor {
  export interface CPUInfo {
    usage: number;
    cores: number;
    model: string;
  }

  export interface MemoryInfo {
    total: number;
    free: number;
    used: number;
    usedPercent: number;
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
    usedPercent: number;
    totalGB: string;
    freeGB: string;
    usedGB: string;
  }

  export interface NetworkInfo {
    received: number;
    sent: number;
    receivedMB: string;
    sentMB: string;
    receivedGB: string;
    sentGB: string;
  }

  export interface UptimeInfo {
    seconds: number;
    formatted: string;
    days: number;
    hours: number;
    minutes: number;
  }

  export interface Snapshot {
    timestamp: string;
    cpu: CPUInfo;
    memory: MemoryInfo;
    disk: DiskInfo[];
    network: NetworkInfo;
    uptime: UptimeInfo;
    processCount: number;
  }

  /**
   * 获取 CPU 使用率
   */
  export function getCPUUsage(interval?: number): Promise<number>;

  /**
   * 获取系统 CPU 使用率
   */
  export function getSystemCPU(): Promise<number>;

  /**
   * 获取内存使用情况
   */
  export function getMemory(): MemoryInfo;

  /**
   * 获取磁盘使用情况
   */
  export function getDisk(): Promise<DiskInfo[]>;

  /**
   * 获取网络流量
   */
  export function getNetwork(): Promise<NetworkInfo>;

  /**
   * 获取进程数量
   */
  export function getProcessCount(): number;

  /**
   * 获取系统运行时间
   */
  export function getUptime(): UptimeInfo;

  /**
   * 获取系统快照
   */
  export function snapshot(): Promise<Snapshot>;

  /**
   * 监控类
   */
  export class Monitor {
    constructor(interval?: number);
    start(): void;
    stop(): void;
    on(callback: (data: Snapshot) => void): void;
    off(callback: (data: Snapshot) => void): void;
    getHistory(): Snapshot[];
    clearHistory(): void;
    setMaxHistory(max: number): void;
    isRunning(): boolean;
  }

  /**
   * 开始监控（默认实例）
   */
  export function start(): void;

  /**
   * 停止监控（默认实例）
   */
  export function stop(): void;

  /**
   * 添加监控回调（默认实例）
   */
  export function on(callback: (data: Snapshot) => void): void;

  /**
   * 移除监控回调（默认实例）
   */
  export function off(callback: (data: Snapshot) => void): void;

  /**
   * 获取历史记录（默认实例）
   */
  export function getHistory(): Snapshot[];

  /**
   * 清空历史记录（默认实例）
   */
  export function clearHistory(): void;

  /**
   * 是否正在运行（默认实例）
   */
  export function isRunning(): boolean;
}

// ========== ClipboardHistory Module (剪贴板历史) ==========

export namespace clipboardHistory {
  export interface HistoryEntry {
    type: 'text' | 'files' | 'image';
    content: any;
    timestamp: number;
  }

  export interface HistoryStats {
    total: number;
    text: number;
    files: number;
    image: number;
    maxSize: number;
    running: boolean;
  }

  export interface HistoryOptions {
    maxSize?: number;
    interval?: number;
    storageFile?: string;
  }

  /**
   * 剪贴板历史类
   */
  export class ClipboardHistory {
    constructor(options?: HistoryOptions);
    start(): void;
    stop(): void;
    check(): void;
    add(entry: HistoryEntry): void;
    getHistory(): HistoryEntry[];
    get(index: number): HistoryEntry | null;
    clear(): void;
    restore(index: number): boolean;
    search(query: string): HistoryEntry[];
    remove(index: number): boolean;
    on(callback: (entry: HistoryEntry) => void): void;
    off(callback: (entry: HistoryEntry) => void): void;
    save(): boolean;
    load(): boolean;
    export(filePath: string): boolean;
    import(filePath: string): boolean;
    getStats(): HistoryStats;
    isRunning(): boolean;
  }

  /**
   * 开始监控（默认实例）
   */
  export function start(): void;

  /**
   * 停止监控（默认实例）
   */
  export function stop(): void;

  /**
   * 获取历史记录（默认实例）
   */
  export function getHistory(): HistoryEntry[];

  /**
   * 获取指定记录（默认实例）
   */
  export function get(index: number): HistoryEntry | null;

  /**
   * 清空历史记录（默认实例）
   */
  export function clear(): void;

  /**
   * 恢复记录到剪贴板（默认实例）
   */
  export function restore(index: number): boolean;

  /**
   * 搜索历史记录（默认实例）
   */
  export function search(query: string): HistoryEntry[];

  /**
   * 删除指定记录（默认实例）
   */
  export function remove(index: number): boolean;

  /**
   * 添加变化回调（默认实例）
   */
  export function on(callback: (entry: HistoryEntry) => void): void;

  /**
   * 移除变化回调（默认实例）
   */
  export function off(callback: (entry: HistoryEntry) => void): void;

  /**
   * 保存历史记录（默认实例）
   */
  export function save(): boolean;

  /**
   * 加载历史记录（默认实例）
   */
  export function load(): boolean;

  /**
   * 导出历史记录（默认实例）
   */
  export function _export(filePath: string): boolean;

  /**
   * 导入历史记录（默认实例）
   */
  export function _import(filePath: string): boolean;

  /**
   * 获取统计信息（默认实例）
   */
  export function getStats(): HistoryStats;

  /**
   * 是否正在运行（默认实例）
   */
  export function isRunning(): boolean;
}
