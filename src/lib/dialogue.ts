import type { Conversation } from './lessons';

const weather = [
  { item: '雨伞', measure: '一把' },
  { item: '遮阳帽', measure: '一顶' },
  { item: '手套', measure: '一双' }
];

function example(lesson: Conversation, option: number, draw: number) {
  if (lesson.id === 'history') {
    const included = option === 0;
    return {
      history: '我家小猫叫汤圆。', included,
      tokens: ['它', '叫', '什么', '？'], clues: [0, 1],
      choices: included ? ['它', '汤圆', '小猫'] : ['你', '请问', '我'],
      chances: included ? [72, 18, 10] : [50, 35, 15], selected: 0,
      reply: included ? ['它', '叫', '汤圆', '。'] : ['你', '指的', '是', '谁', '？'],
      lead: '另开一个聊天窗口，它还知道小猫的名字吗？',
      intro: '你在屏幕上看到的记录，和应用这次发给模型的内容，可能不一样。切换下面的选项，问两次同一个问题。',
      sent: included ? '聊天应用把上一句和新问题一起发出。模型这次能看到两句话。' : '旧消息还留在屏幕上。应用只发送了新问题，模型这次看不到小猫的名字。',
      clue: included ? '前文里有「小猫叫汤圆」。结合这句话，模型能把「它」和小猫联系起来，找到名字。' : '只看「它叫什么？」，连「它」指谁都不清楚。模型可能反问，也可能猜错。',
      focus: included ? '它 → 小猫 → 汤圆' : '它 → 缺少前文',
      choice: included ? '有了名字这条线索，模型更容易接出一句直接的回答。这里选中「它」，后面还能继续补出名字。' : '没有名字可用，示例中更可能出现一句追问。先选出「你」，再接着写。',
      conclusion: '这次的“记忆”来自随问题一起发送的聊天记录。应用还可以另存信息、以后再取用，那是另一种机制。',
      next: included ? '试试「只发这句」，看看名字还在不在。' : '试试「带上前文」，让模型看到名字。'
    };
  }
  if (lesson.id === 'sampling') {
    const selected = option === 1 || draw < 50 ? 0 : draw < 80 ? 1 : 2;
    const choices = ['布丁', '奶糖', '雪球'];
    return {
      history: '', included: false,
      tokens: ['给', '小猫', '起', '个', '名字'], clues: [1, 4],
      choices, chances: [50, 30, 20], selected,
      reply: [choices[selected], '，', ['软糯', '甜甜', '圆滚滚'][selected], '又', '可爱', '。'],
      lead: '同一个问题，为什么重问一遍就变了？',
      intro: '给小猫起个名字，合适的答案有好几个。试着抽几次，再切换到总选最高分，看看结果有何不同。',
      sent: '每次都发送相同的请求，连标点也不改。我们只改变挑选下一块文字的方法。',
      clue: '「小猫」和「名字」缩小了范围。布丁、奶糖、雪球听起来都像宠物名，问题里没规定必须选谁。',
      focus: '小猫 + 名字 → 多个选择',
      choice: option === 0 ? `把 100 张签分给三个名字。布丁拿 1–50，奶糖拿 51–80，雪球拿 81–100。这次抽到第 ${draw + 1} 张。` : '忽略抽签，每次都选分数最高的名字。只要分数不变，每次都会从「布丁」开始。',
      conclusion: '抽签可能重复，也可能换个开头。第一块变了，后面可接的内容也跟着变。真实模型可以在许多位置做这种选择。',
      next: '换一种选法，比较两次的开头。'
    };
  }
  const condition = lesson.options[option];
  const { item, measure } = weather[option];
  return {
    history: '', included: false,
    tokens: [condition, '出门', '带', '什么', '？'], clues: [0, 2],
    choices: ['带上', '可以', '记得'], chances: [64, 23, 13], selected: 0,
    reply: ['带上', measure, item, '。'],
    lead: 'AI 会先想好整句话吗？',
    intro: '大语言模型（LLM）先根据你的问题预测下一小块文字。每写出一块，就把它也算进前文，再预测下一块。',
    sent: `输入「${condition}出门带什么？」后，聊天应用把文字发给运行模型的服务。模型先拿到的是你的问题。`,
    clue: `「带什么」说明你要的是一件物品。「${condition}」限定了使用场景。模型把这些线索联系起来，${item}就比无关的东西更合适。`,
    focus: `${condition} + 带什么 → 出门用品`,
    choice: '根据前面的文字，模型给能接在后面的每一块文字打分。这里把选择简化为三个，先取概率最高的「带上」。此时后半句还没生成。',
    conclusion: '收到结束标记后，应用停止接收新文字。你看到的整句回答，是一次次预测接起来的。读起来通顺的回答也可能有事实错误。',
    next: `换个天气，看看「${item}」会不会换成别的物品。`
  };
}

export function dialogue(lesson: Conversation, option: number, draw: number) {
  const story = example(lesson, option, draw);
  const { tokens, choices, reply, history, included } = story;
  const question = tokens.join('');
  const answer = reply.join('');
  const prefix = included ? history : '';
  const steps = [
    { title: '发送问题', hint: included ? '把前文一起发出去' : '从你的聊天窗口出发', place: '聊天窗口 → AI 服务', action: included ? '发送两条消息' : '发送一条消息', output: prefix + question, text: story.sent, time: 4400 },
    { title: '拆成小块', hint: '每一块叫一个 Token', place: '分词器 → 大语言模型', action: `切成 ${tokens.length} 个 Token`, output: tokens.join(' · '), text: `分词器把新问题切成 ${tokens.length} 块。每一块叫一个 Token，可以是字、词或标点。每块都有编号，模型再把编号转换成一组数字。`, time: 4600 },
    { title: '联系前文', hint: '哪些字要放在一起看？', place: '大语言模型', action: '找出相关线索', output: story.focus, text: story.clue, time: 4400 },
    { title: '预测下一块', hint: '给不同的开头打分', place: '大语言模型', action: lesson.id === 'sampling' && option === 0 ? '按概率抽取' : '选最高分', output: choices.map((word,index) => `${word} ${story.chances[index]}%`).join(' · '), text: story.choice, time: 4400 },
    { title: '逐段发回', hint: '把刚写的也算进去', place: 'AI 服务 → 聊天窗口', action: '接着预测并发送', output: reply.join(' · '), text: `写出「${reply[0]}」后，它也成了下一次预测的依据。模型每选出一块，就用更新后的前文继续预测。应用可以边接收边显示。`, time: reply.length * 1500 },
    { title: '结束回答', hint: '什么时候停笔？', place: '聊天窗口', action: '收到结束信号', output: answer, text: story.conclusion, time: 3500 }
  ];
  let duration = 0;
  const ends = steps.map((entry) => duration += entry.time);
  const stops = ends.flatMap((end, index) => index === 4
    ? reply.map((_, position) => ends[3] + (position + 1) * 1500)
    : end);
  return { ...story, question, prefix, answer, steps, duration, ends, stops };
}

export type Dialogue = ReturnType<typeof dialogue>;

export const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function playback(story: Dialogue, elapsed: number, reduced: boolean) {
  const step = elapsed === 0 ? -1 : story.ends.findIndex((end) => elapsed <= end);
  const progress = step < 0 ? 0 : 1 - (story.ends[step] - elapsed) / story.steps[step].time;
  const fraction = reduced ? 1 : progress;
  const typing = step === 0 ? clamp((fraction - .18) / .42) : 1;
  const typed = story.question.slice(0, Math.round(typing * story.question.length));
  const split = step === 1 ? clamp((fraction - .22) / .38) : Number(step > 1);
  const generated = step === 4 ? progress * story.reply.length : step > 4 ? story.reply.length : 0;
  const received = reduced ? Math.ceil(generated) : Math.floor(generated + .18);
  const response = story.reply.slice(0, received).join('');
  const chosen = step > 3 || (step === 3 && fraction >= .74);
  const message = [story.prefix + typed, story.tokens.slice(0, Math.ceil(split * story.tokens.length)).join(' · '),
    fraction > .55 ? story.focus : '', chosen ? story.steps[3].output : '', story.reply.slice(0, received).join(' · '), story.answer][step];
  return { step, progress, fraction, typed, split, generated, response, next: story.reply[received], chosen, reduced, message };
}

export type Moment = ReturnType<typeof playback>;
