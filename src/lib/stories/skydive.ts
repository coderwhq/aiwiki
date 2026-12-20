import type { Story, StoryLesson } from '../timeline';

const topic = {
  group: 'OpenAI Skydive',
  note: '教学模拟，不读取你的屏幕或麦克风。',
  sources: {
    checked: '2026-12-21',
    links: [
      { label: '发布与原理', url: 'https://openai.com/index/meet-skydive/' },
      { label: '使用与控制', url: 'https://learn.chatgpt.com/docs/features/skydive' }
    ]
  }
};

export const sales = [
  { product: '苹果', count: 86 }, { product: '橙子', count: 42 },
  { product: '草莓', count: 125 }, { product: '西瓜', count: 78 }
];

export function salesTask(option: number) {
  const label = option === 0 ? '最高' : '最低';
  const target = (option === 0 ? Math.max : Math.min)(...sales.map(({ count }) => count));
  const row = sales.findIndex(({ count }) => count === target);
  return { label, target, row, cell: `B${row + 2}`, question: `把销量${label}的数字标黄`, advice: `找出${label}销量，选中它，再点黄色填充。` };
}

export const skydive = {
  ...topic, id: 'skydive', path: '/skydive', name: 'AI 怎么替我点鼠标？', english: 'Skydive 与文字聊天',
  description: '让 AI 把表格里的最高销量标黄，对比未连接工具的 LLM 文字聊天与 OpenAI Skydive 的桌面操作。',
  experiment: '把哪个数字标黄？', options: ['最高销量', '最低销量'],
  build(option: number): Story {
    const { label, target, cell, question, advice } = salesTask(option);
    return {
      lead: '同一句话，谁能改动表格？',
      intro: '大语言模型（LLM）能理解指令。Skydive 是 ChatGPT 桌面应用的一项功能，把模型接到实时桌面和鼠标键盘上。看看它多做了哪几步。',
      example: question,
      steps: [
        { title: '提出同一要求', hint: '两边都只说一句话', place: '你 → ChatGPT', action: '说明目标', output: question, text: '左边只收到一句话，没有表格、图片或工具。右边的 Skydive 还能在你开启共享后看见桌面上的表格。', time: 2600 },
        { title: '文字给出做法', hint: '看不到表里的数字', place: '纯文字聊天', action: '写出操作建议', output: advice, text: '模型知道怎么标黄，却不知道表里的数据，也无法操作这张表。其他接入图片或工具的聊天也能有更多能力。', time: 3400, live: ({fraction}) => advice.slice(0, Math.ceil(fraction * 1.25 * advice.length)) },
        { title: '在屏幕上找数', hint: '读出销量，定位单元格', place: '桌面画面 → 模型', action: `比较四行，找${label}值`, output: `${cell} · ${target}`, text: `Skydive 使用 GPT-6 系列模型。模型结合指令和桌面画面，找到销量列里${label}的数字 ${target}，对应单元格 ${cell}。`, time: 3400, reveal: .78 },
        { title: '移动鼠标填色', hint: '选中数字，再点击填充', place: '模型 → 桌面软件', action: '移动、点击', output: `选中 ${cell} → 黄色填充`, text: '模型决定下一步做什么，连接电脑的软件执行鼠标操作。这里先选中数字，再点击工具栏里的黄色填充。', time: 4100, stops: 2, reveal: .88 },
        { title: '看结果再判断', hint: '屏幕变了吗？', place: '新画面 → 模型', action: '检查操作结果', output: `${cell} 的 ${target} 已标黄`, text: '点击之后，画面还在传回。看到目标单元格变黄，才有依据判断是否完成。应用卡住或点偏时，点击本身并不代表成功。', time: 2800, reveal: .55 }
      ]
    };
  }
} as const satisfies StoryLesson;

export const stream = {
  ...topic, id: 'stream', path: '/skydive-stream', name: '它能边听边改吗？', english: '实时画面与语音',
  description: '对比逐次请求截图和实时音画输入。填色时补一句「换成蓝色」，看指令和画面怎样影响下一步。',
  experiment: '电脑画面怎么传？', options: ['实时音画', '逐次截图'],
  build(option: number): Story {
    const live = option === 0;
    return {
      lead: '鼠标已经在动，还能改口吗？',
      intro: '你先说「给方块涂黄色」，又补了一句「换成蓝色」。沿着三条时间线，看看模型何时收到画面、听到你、调整动作。',
      example: '涂黄色 → 等等，换成蓝色！',
      steps: [
        { title: live ? '持续看屏幕' : '请求一张截图', hint: '模型看见了哪一刻？', place: '桌面 → 模型', action: live ? '传入实时视频' : '请求当前画面', output: live ? '操作中也有新画面' : '只保留截图时的画面', text: live ? 'Skydive 持续接收整个桌面的实时视频。移动鼠标时，模型也能收到新的画面，不用每动一下就重新请求截图。' : '有些 AI 助手先请求一张截图，再决定下一步。这张图只记录截取那一刻，之后的变化要等下一张图。', time: 3100 },
        { title: '听到你改口', hint: '先说黄色，再改蓝色', place: '你 → 模型', action: live ? '语音连续传入' : '补充一条指令', output: '等等，换成蓝色！', text: live ? '使用语音时，声音被表示成一小段一小段的音频 Token，直接流入模型。你说话时，模型仍能看画面、做操作。' : '这里把补充要求放在下一轮处理，方便对照。截图只决定画面何时更新，并不限制系统能否接收语音。', time: 3000, reveal: .58 },
        { title: live ? '半路转向' : '再看一张图', hint: '新线索改变下一步', place: '模型 → 鼠标', action: live ? '调整移动方向' : '读取更新后的画面', output: live ? '转向蓝色按钮' : '看见黄色，改选蓝色', text: live ? '模型根据新要求调整动作。OpenAI 还优化了运行模型和连接电脑的软件，让看到变化、做出反应之间的等待更短。' : '第一轮动作先把方块涂黄。拿到新的截图和补充指令后，下一轮再选择蓝色。这里演示一种分轮流程。', time: 3500, reveal: .52 },
        { title: '等画面更新', hint: '点击和生效有时间差', place: '应用 → 模型', action: '查看填色结果', output: live ? '实时画面出现蓝色' : '新截图出现蓝色', text: '操作还得等应用处理。实时输入能让模型更早看见变化，无法消除应用加载和响应的时间。图中间隔只表示顺序，不是速度测试。', time: 3000, reveal: .62 }
      ]
    };
  }
} as const satisfies StoryLesson;

export const interventions = [
  { title: '改口', instruction: '改成下午四点。', action: '更新草稿', result: '改为 16:00，待复核', text: '你可以补一句新要求。这里模型按新时间修改草稿。复核收件人、时间和内容后，再决定是否发送。' },
  { title: '接管', instruction: '你开始敲键盘', action: '让出键鼠', result: '你在编辑，操作暂停', text: '使用鼠标或键盘时，Skydive 会暂停操作。你停下后它可能继续。如果不希望它继续，请明确停止当前操作。' },
  { title: '停止', instruction: '停止当前操作', action: '取消操作', result: '已停止，保留草稿', text: '点击停止可取消当前操作。也可以在一秒内按两次 Esc，Windows 上需要先离开输入框。停止不会自动撤销已经做出的修改。' }
];

export const control = {
  ...topic, id: 'control', path: '/skydive-control', name: '怎么让它停下来？', english: '改口、接管与停止',
  description: '在模拟的消息草稿里，比较补充指令、用键盘接管与停止操作，了解需要人工复核的时机。',
  experiment: '在发送前介入', options: interventions.map(({title}) => title), controlsInScene: true,
  build(option: number): Story {
    const decision = interventions[option];
    return {
      lead: '写到一半，发现时间错了怎么办？',
      intro: '请 AI 通知小林三点开会，你突然想起会议改到了四点。试试改口、自己接管键盘，或让它停下。',
      example: '发给小林「下午三点开会。」',
      steps: [
        { title: '写入草稿', hint: '先看发给谁、写了什么', place: '桌面消息应用', action: '输入消息', output: '小林 · 今天 15:00 开会。', text: 'Skydive 可以把文字输入应用。画面里的文字只是草稿，输入和发送是两个不同动作。', time: 3400, reveal: .7 },
        { title: '发送前复核', hint: '点击画面上方的介入方式', place: '发送按钮', action: '留出复核时间', output: '发现时间写成了 15:00', text: '在发送消息等部分操作前，Skydive 会短暂停顿，留出复核时间。有些高风险操作也可能直接被阻止。不能假定每一步都要你确认。', time: 4200 },
        { title: `试试${decision.title}`, hint: decision.instruction, place: '你 → Skydive', action: decision.action, output: decision.instruction, text: decision.text, time: 2800 },
        { title: '检查草稿', hint: '现在谁能继续操作？', place: '消息应用', action: '核对状态', output: decision.result, text: ['草稿时间已改，任务还可以继续。这里的教学演示只到复核为止，不会发出消息。', '现在由你编辑。接管适合临时纠正细节，手离开键盘后，任务仍可能继续。', '任务已取消，原来的草稿还在。需要自行修正或删除草稿，这次不会再自动继续。'][option], time: 2700 }
      ]
    };
  }
} as const satisfies StoryLesson;
