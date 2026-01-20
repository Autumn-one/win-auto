/**
 * 打印机管理示例
 */

const { printer } = require('..');

console.log('=== 打印机管理示例 ===\n');

// 1. 列出所有打印机
console.log('1. 列出所有打印机:');
const printers = printer.list();
if (printers.length > 0) {
  printers.forEach(p => {
    console.log(`  - ${p.name}`);
    console.log(`    默认: ${p.default ? '是' : '否'}`);
    console.log(`    驱动: ${p.driver}`);
    console.log(`    端口: ${p.port}`);
    console.log(`    状态: ${p.status === 0 ? '就绪' : '错误'}`);
    console.log();
  });
} else {
  console.log('  未找到打印机');
}

// 2. 获取默认打印机
console.log('2. 默认打印机:');
const defaultPrinter = printer.getDefault();
if (defaultPrinter) {
  console.log(`  ${defaultPrinter}`);
} else {
  console.log('  未设置默认打印机');
}
console.log();

// 3. 查找打印机
console.log('3. 查找打印机（包含 "PDF"）:');
const found = printer.find('PDF');
if (found.length > 0) {
  found.forEach(p => {
    console.log(`  - ${p.name}`);
  });
} else {
  console.log('  未找到匹配的打印机');
}
console.log();

// 4. 检查打印机是否存在
if (printers.length > 0) {
  const testPrinter = printers[0].name;
  console.log('4. 检查打印机是否存在:');
  console.log(`  ${testPrinter}: ${printer.exists(testPrinter) ? '存在' : '不存在'}`);
  console.log();

  // 5. 获取打印机状态
  console.log('5. 获取打印机状态:');
  const status = printer.status(testPrinter);
  if (status) {
    console.log(`  名称: ${status.name}`);
    console.log(`  默认: ${status.default ? '是' : '否'}`);
    console.log(`  驱动: ${status.driver}`);
    console.log(`  端口: ${status.port}`);
  }
  console.log();

  // 6. 获取打印任务
  console.log('6. 获取打印任务:');
  const jobs = printer.getJobs(testPrinter);
  if (jobs.length > 0) {
    jobs.forEach(job => {
      console.log(`  - 任务 ${job.id}: ${job.document}`);
      console.log(`    用户: ${job.user}`);
      console.log(`    状态: ${job.status}`);
    });
  } else {
    console.log('  无打印任务');
  }
  console.log();
}

// 7. 打印示例
console.log('7. 打印功能:');
console.log('  使用 printer.print(filePath) 打印文件');
console.log('  使用 printer.printText(text) 打印文本');
console.log('  使用 printer.print(filePath, { printer: "打印机名称" }) 指定打印机');
console.log();

console.log('注意：某些操作可能需要管理员权限');
