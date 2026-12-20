import { chat } from './dialogue';
import { history, sampling } from './stories/conversation';
import { control, skydive, stream } from './stories/skydive';

const stories = [chat, history, sampling, skydive, stream, control] as const;

export const labs = {
  network: {
    id: 'network', path: '/neural-network', group: '进阶实验', name: '神经网络', english: 'Neural Network',
    description: '前馈网络根据颜色、形状和表面特征区分苹果与橙子。权重由人工设定。',
    controls: [
      { label: '红色程度', min: 0, max: 1, step: 0.01, initial: 0.85 },
      { label: '圆润程度', min: 0, max: 1, step: 0.01, initial: 0.6 },
      { label: '表面光滑度', min: 0, max: 1, step: 0.01, initial: 0.75 }
    ]
  },
  gradient: {
    id: 'gradient', path: '/gradient-descent', group: '进阶实验', name: '梯度下降', english: 'Gradient Descent',
    description: '用梯度下降最小化平方损失，比较不同学习率下的收敛速度。',
    controls: [
      { label: '初始参数', min: -3, max: 3, step: 0.1, initial: -2.8 },
      { label: '学习率', min: 0.05, max: 1.1, step: 0.05, initial: 0.2 }
    ]
  },
  tokens: {
    id: 'tokens', path: '/tokenization', group: '语言和知识', name: '一句话算几个 Token？', english: '分词 · Tokenization',
    description: '用两种示例词表分割中文句子，再把词元映射为整数。',
    controls: [
      { label: '输入文本', options: ['我喜欢人工智能', '语言模型会写诗', '机器学习很有趣'], initial: 0 },
      { label: '示例词表', options: ['包含常用词', '仅含单字'], initial: 0 }
    ]
  },
  embedding: {
    id: 'embedding', path: '/embedding', group: '语言和知识', name: '猫和狗有多像？', english: '词嵌入 · Embedding',
    description: '用二维示例向量计算词语间的余弦相似度。',
    controls: [
      { label: '第一个词', options: ['猫', '汽车', '苹果'], initial: 0 },
      { label: '第二个词', options: ['狗', '火车', '橙子'], initial: 0 }
    ]
  },
  attention: {
    id: 'attention', path: '/attention', group: '语言和知识', name: '哪些词更重要？', english: '注意力机制 · Attention',
    description: '从预设的相关性分数出发，计算双向自注意力的权重与加权和。',
    controls: [
      { label: '查询词', options: ['小猫', '吃', '鱼'], initial: 2 },
      { label: '温度', min: 0.2, max: 2, step: 0.1, initial: 1 }
    ]
  },
  rag: {
    id: 'rag', path: '/rag', group: '语言和知识', name: 'AI 怎么查资料？', english: '检索增强生成 · RAG',
    description: '从模拟图书馆的馆规中检索资料，依据检索结果选择答句。',
    controls: [
      { label: '查询主题', options: ['开放时间', '借阅期限', '办卡费用'], initial: 0 },
      { label: '相似度门槛', min: 0, max: 1, step: 0.01, initial: 0.7 }
    ]
  }
} as const;

export type StoryId = (typeof stories)[number]['id'];
export type Lab = (typeof labs)[keyof typeof labs];
export const lessons = [...stories, labs.tokens, labs.embedding, labs.attention, labs.rag, labs.network, labs.gradient];
export const groups = [...new Set(lessons.map((lesson) => lesson.group))];
