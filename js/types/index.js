// 题型注册表。新增题型：写一个文件，在这里登记一行。
import choice from './choice.js';
import evidence from './evidence.js';
import input from './input.js';
import order from './order.js';
import write from './write.js';
import speak from './speak.js';
import fluency from './fluency.js';
import angle from './angle.js';
import plot from './plot.js';
import bars from './bars.js';
export const TYPES = { choice, evidence, input, order, write, speak, fluency, angle, plot, bars };
// 这些题型由孩子完成后自查，不自动判对错
export const SELF = ['write', 'speak', 'fluency'];
