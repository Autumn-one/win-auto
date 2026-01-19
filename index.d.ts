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
