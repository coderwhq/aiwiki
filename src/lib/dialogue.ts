import { clamp, type Frame, type StoryLesson, type Story } from './timeline';

const weather = [
  { condition: '下雨天', item: '雨伞', measure: '一把' },
  { condition: '大晴天', item: '遮阳帽', measure: '一顶' },
  { condition: '下雪天', item: '手套', measure: '一双' }
];

export function dialogue(option: number) {
  const { condition, item, measure } = weather[option];
  const tokens = [condition, '出门', '带', '什么', '？'];
  const reply = ['带上', measure, item, '。'];
  return {
    condition, item, tokens, reply, question: tokens.join(''), answer: reply.join(''),
    clues: [0, 2], choices: ['带上', '可以', '记得'], chances: [64, 23, 13], selected: 0,
    focus: `${condition} + 带什么 → 出门用品`
  };
}

export type Dialogue = ReturnType<typeof dialogue>;

export function playback(story: Dialogue, frame: Frame) {
  const { step, progress, fraction, reduced } = frame;
  const typing = step === 0 ? clamp((fraction - .18) / .42) : 1;
  const typed = story.question.slice(0, Math.round(typing * story.question.length));
  const split = step === 1 ? clamp((fraction - .22) / .38) : Number(step > 1);
  const generated = step === 4 ? progress * story.reply.length : step > 4 ? story.reply.length : 0;
  const received = reduced ? Math.ceil(generated) : Math.floor(generated + .18);
  const response = story.reply.slice(0, received).join('');
  const chosen = step > 3 || (step === 3 && fraction >= .74);
  return { ...frame, typed, split, generated, response, next: story.reply[received], chosen, received };
}

function build(option: number): Story {
  const story = dialogue(option);
  const { condition, item, question, answer, tokens, choices, reply } = story;
  return {
    lead: 'AI 会先想好整句话吗？',
    intro: '大语言模型（LLM）先根据你的问题预测下一小块文字。每写出一块，就把它也算进前文，再预测下一块。',
    example: question,
    next: `换个天气，看看「${item}」会不会换成别的物品。`,
    steps: [
      { title: '发送问题', hint: '从你的聊天窗口出发', place: '聊天窗口 → AI 服务', action: '发送一条消息', output: question, text: `输入「${question}」后，聊天应用把文字发给运行模型的服务。`, time: 4400, live: (frame) => playback(story, frame).typed },
      { title: '拆成小块', hint: '每一块叫一个 Token', place: '分词器 → 大语言模型', action: `切成 ${tokens.length} 个 Token`, output: tokens.join(' · '), text: `分词器把新问题切成 ${tokens.length} 块。每一块叫一个 Token，可以是字、词或标点。每块都有编号，模型再把编号转换成一组数字。`, time: 4600, live: (frame) => tokens.slice(0, Math.ceil(playback(story, frame).split * tokens.length)).join(' · ') },
      { title: '联系前文', hint: '哪些字要放在一起看？', place: '大语言模型', action: '找出相关线索', output: story.focus, text: `「带什么」说明你要的是一件物品。「${condition}」限定了使用场景。模型把这些线索联系起来，${item}就比无关的东西更合适。`, time: 4400, reveal: .55 },
      { title: '预测下一块', hint: '给不同的开头打分', place: '大语言模型', action: '选最高分', output: choices.map((word,index) => `${word} ${story.chances[index]}%`).join(' · '), text: '模型给能接在后面的每一块文字打分。这里把选择简化为三个，先取概率最高的「带上」。此时后半句还没生成。', time: 4400, reveal: .74 },
      { title: '逐段发回', hint: '把刚写的也算进去', place: 'AI 服务 → 聊天窗口', action: '接着预测并发送', output: reply.join(' · '), text: `写出「${reply[0]}」后，它也成了下一次预测的依据。模型每选出一块，就用更新后的前文继续预测。应用可以边接收边显示。`, time: reply.length * 1500, stops: reply.length, live: (frame) => reply.slice(0, playback(story, frame).received).join(' · ') },
      { title: '结束回答', hint: '什么时候停笔？', place: '聊天窗口', action: '收到结束信号', output: answer, text: '收到结束标记后，应用停止接收新文字。你看到的整句回答，是一次次预测接起来的。读起来通顺的回答也可能有事实错误。', time: 3500 }
    ]
  };
}

export const chat = {
  id: 'chat', path: '/', group: '和 AI 聊天', name: 'AI 怎么回答我的问题？', english: '大语言模型 · LLM',
  description: '从一条聊天消息出发，看大语言模型怎么拆分问题、利用上下文、预测下一块文字，再把回答逐段发回屏幕。',
  experiment: '换个天气', options: weather.map(({ condition }) => condition), note: '分词、概率和回答均为教学示例。', build
} as const satisfies StoryLesson;
