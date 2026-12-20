import type { Story, StoryLesson } from '../timeline';

export const historyLines = ['我家小猫叫汤圆。', '它叫什么？'];
export const answerFor = (option: number) => option === 0 ? '它叫汤圆。' : '你指的是谁？';

export const history = {
  id: 'history', path: '/context', group: '和 AI 聊天', name: '它怎么记得上一句？', english: '对话上下文 · Context',
  description: '同样问「它叫什么？」，试试带上和不带上聊天记录，看看 AI 能看到哪些线索。',
  experiment: '发送哪些消息', options: ['带上前文', '只发这句'], note: '这里关闭了跨对话记忆，回答为教学示例。',
  build(option: number): Story {
    const included = option === 0;
    const answer = answerFor(option);
    return {
      lead: '屏幕上有两句话，AI 能看到几句？',
      intro: '你刚告诉 AI 小猫的名字，又问「它叫什么？」。试着只发送最后一句，看线索在哪里丢了。',
      example: historyLines.join('\n'),
      steps: [
        { title: '勾选消息', hint: '屏幕上有两条记录', place: '聊天应用', action: '选择要发的记录', output: included ? '两条都发' : '只发最后一句', text: '聊天窗口保留着你的消息。每次提问，应用都会决定这次给模型看哪些内容。', time: 2400 },
        { title: '送进上下文', hint: '模型这次能读到什么？', place: '应用 → 模型', action: included ? '发送两条' : '发送一条', output: historyLines.slice(option).join(' '), text: included ? '两张消息卡都进了右边的框。模型这次能用的内容叫上下文，里面有小猫的名字。' : '只有新问题进入右边的框。你还能在左边看到「汤圆」，但模型这次没收到它。', time: 3200, reveal: .84 },
        { title: '找「它」指谁', hint: '有没有名字这条线索？', place: '模型可见的内容', action: '对照前文', output: included ? '它 → 小猫 → 汤圆' : '它 → 缺少线索', text: included ? '前一句提到小猫，名字是「汤圆」。两句放在一起，模型就有依据把「它」和小猫联系起来。' : '只凭「它叫什么？」，既不知道「它」指谁，也没有名字可查。模型可能追问，也可能猜错。', time: 3100, reveal: .65 },
        { title: '生成回答', hint: '同一句话，两种结果', place: '模型 → 聊天窗口', action: included ? '回答名字' : '追问对象', output: answer, text: '这里的“记得”来自随问题一起发送的记录。应用也可以把信息另存起来，以后再取用，那是另一种记忆方式。', time: 3000, live: ({ fraction }) => answer.slice(0, Math.round(fraction * 1.5 * answer.length)) }
      ]
    };
  }
} as const satisfies StoryLesson;

export const names = [
  { name: '布丁', weight: 50, tail: '软糯又可爱' },
  { name: '奶糖', weight: 30, tail: '甜甜的' },
  { name: '雪球', weight: 20, tail: '圆滚滚的' }
];
export function pickName(option: number, draw: number) {
  let start = 0;
  const sectors = names.map((item) => {
    const from = start;
    start += item.weight;
    return { ...item, from, to: start };
  });
  const selected = option === 0 ? sectors.findIndex(({ to }) => draw < to)
    : sectors.findIndex(({ weight }) => weight === Math.max(...names.map((item) => item.weight)));
  const result = sectors[selected];
  return { sectors, selected, result, reply: `${result.name}，${result.tail}。` };
}

export const sampling = {
  id: 'sampling', path: '/sampling', group: '和 AI 聊天', name: '为什么每次答案不同？', english: '随机采样 · Sampling',
  description: '让 AI 给小猫起名字，比较按概率抽取和总选最高分会得到什么结果。',
  experiment: '怎么挑名字', options: ['按概率抽取', '总选最高分'], note: '用三个完整名字模拟一次选词，概率为示例。',
  build(option: number, draw: number): Story {
    const { result, reply } = pickName(option, draw);
    const random = option === 0;
    return {
      lead: '每次都问同一句，为什么名字会变？',
      intro: '给小猫起名有好几个合适的答案。让转盘停在一个名字上，再抽几次，看看小概率的名字有没有机会。',
      example: '给小猫起个名字。', redraw: random ? 1 : undefined,
      steps: [
        { title: '分配概率', hint: '面积越大，越容易抽中', place: '候选名字', action: '分成 100 份', output: names.map(({ name, weight }) => `${name} ${weight}%`).join(' · '), text: '模型给接下来的文字分配不同的概率。把转盘分成 100 份，布丁占一半，另外两个名字分掉剩下的一半。', time: 3000 },
        { title: random ? '转动指针' : '比较大小', hint: random ? '随机落在一格' : '直接选最大的色块', place: '选择规则', action: random ? '按概率抽取' : '取最高分', output: random ? `第 ${draw+1} 格 → ${result.name}` : `${result.weight}% → ${result.name}`, text: random ? '指针随机落在 100 格中的一格，每一格机会相同。占的格子越多，名字越容易被选中。连续抽到同一个名字也很正常。' : '只比较概率，直接选最大的色块。只要这三个分数不变，就会一直选中布丁。', time: random ? 4200 : 2500, reveal: .83 },
        { title: '接着写', hint: '开头影响后续措辞', place: '聊天窗口', action: '根据名字续写', output: reply, text: '名字一旦选定，就成了后文的线索。真实模型能在很多位置做选择，开头差一点，后面就可能写出另一句话。', time: 3100, live: ({fraction}) => reply.slice(0, Math.round(fraction * 1.4 * reply.length)) }
      ]
    };
  }
} as const satisfies StoryLesson;
