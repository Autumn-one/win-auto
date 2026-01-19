/**
 * 音频功能演示
 */

const { audio, utils } = require('..');

async function demo() {
  console.log('=== 音频功能演示 ===\n');

  // 1. 播放系统声音
  console.log('1. 播放系统声音...\n');

  console.log('   播放信息声音');
  audio.info();
  await utils.sleep(1000);

  console.log('   播放警告声音');
  audio.warning();
  await utils.sleep(1000);

  console.log('   播放错误声音');
  audio.error();
  await utils.sleep(1000);

  console.log('   播放问题声音');
  audio.question();
  await utils.sleep(1000);

  // 2. 播放提示音
  console.log('\n2. 播放提示音...');
  
  console.log('   低音 (400Hz)');
  await audio.beep(400, 200);
  await utils.sleep(300);

  console.log('   中音 (800Hz)');
  await audio.beep(800, 200);
  await utils.sleep(300);

  console.log('   高音 (1200Hz)');
  await audio.beep(1200, 200);
  await utils.sleep(300);

  // 3. 播放旋律
  console.log('\n3. 播放简单旋律...');
  const melody = [
    { freq: 523, dur: 200 }, // C
    { freq: 587, dur: 200 }, // D
    { freq: 659, dur: 200 }, // E
    { freq: 698, dur: 200 }, // F
    { freq: 784, dur: 200 }, // G
    { freq: 880, dur: 200 }, // A
    { freq: 988, dur: 200 }, // B
    { freq: 1047, dur: 400 } // C
  ];

  for (const note of melody) {
    await audio.beep(note.freq, note.dur);
    await utils.sleep(50);
  }

  // 4. 播放音频文件（如果有）
  console.log('\n4. 播放音频文件...');
  console.log('   注意：需要提供 .wav 文件路径');
  
  // 示例（需要实际的音频文件）
  // const audioFile = 'C:\\Windows\\Media\\notify.wav';
  // if (require('fs').existsSync(audioFile)) {
  //   console.log(`   播放: ${audioFile}`);
  //   audio.play(audioFile);
  //   await utils.sleep(2000);
  // }

  // 5. 音量控制演示
  console.log('\n5. 音量控制...');
  console.log('   注意：这会改变系统音量');
  console.log('   跳过音量控制演示（取消注释以启用）');
  
  // await audio.setVolume(50);
  // console.log('   音量设置为 50%');
  // await utils.sleep(1000);

  console.log('\n演示完成！');
}

demo().catch(console.error);
