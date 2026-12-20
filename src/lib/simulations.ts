import { labs, type Lab } from './lessons';

function step(title: string, input: string, operation: string, output: string, text: string, detail: string | string[]) {
  return { title, input, operation, output, text, details: Array.isArray(detail) ? detail : [detail] };
}

export const frameIndex = (fraction: number, count: number) => Math.min(Math.floor(fraction * count), count - 1);

export const number = (value: number) => value.toFixed(2);
export const percent = (value: number) => `${(100 * value).toFixed(1)}%`;
const vector = (values: number[]) => `[${values.map(number).join(', ')}]`;
const dot = (left: number[], right: number[]) => left.reduce((sum, value, index) => sum + value * right[index], 0);
function softmax(scores: number[]) {
  const max = Math.max(...scores);
  const weights = scores.map((score) => Math.exp(score - max));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map((weight) => weight / total);
}

const weights = [
  [[1, -0.5, 0.8], [-1, 0.9, -0.3], [0.6, 0.2, 0.5], [-0.5, 0.7, -0.9]],
  [[1, -0.3, 0.4, 0], [-0.2, 1, 0, 0.7], [0.3, 0, 0.8, -0.3], [0.1, 0.4, -0.1, 1]],
  [[1, -0.2, 0.7, 0], [-0.2, 1, 0, 0.8]]
];
const bias = [-0.3, 0.5, -0.2, 0.6];
const relu = (value: number) => Math.max(0, value);

function network(input: number[]) {
  const raw = weights[0].map((row, index) => dot(row, input) + bias[index]);
  const first = raw.map(relu);
  const second = weights[1].map((row) => relu(dot(row, first)));
  const scores = weights[2].map((row) => dot(row, second));
  const probabilities = softmax(scores);
  const classes = ['苹果', '橙子'];
  const suffix = ['₁', '₂', '₃', '₄'];
  return {
    id: 'network' as const, diagram: '网络结构', layers: [input, first, second, probabilities], raw, scores, weights, bias, classes,
    steps: [
      step('输入特征', '红色度、圆润度、光滑度', 'x ∈ [0, 1]³', vector(input), '这个网络根据三个特征区分苹果和橙子。每个输入节点接收一个介于 0 和 1 之间的数。',
        input.map((value, index) => `x${suffix[index]} = ${number(value)}  ${labs.network.controls[index].label}`)),
      step('加权求和', '输入层 → 隐藏层 1', 'z₁ = W₁x + b₁', vector(raw), '每个神经元取权重矩阵中的一行，与输入向量做点积，再加上自己的偏置。',
        raw.map((value, index) => `z₁${suffix[index]} = [${weights[0][index].join(', ')}] · x\n    + (${bias[index]}) = ${number(value)}`)),
      step('非线性激活', '隐藏层 1', 'h₁ = ReLU(z₁)', vector(first), 'ReLU 保留正数，把负数变为零。非线性激活让多层网络能学习更复杂的分类边界。',
        first.map((value, index) => `h₁${suffix[index]} = max(0, ${number(raw[index])})\n    = ${number(value)}`)),
      step('特征组合', '隐藏层 1 → 隐藏层 2', 'h₂ = ReLU(W₂h₁)', vector(second), '第二层重新组合第一层的激活值。这里省略了偏置，权重为零的连接不传递信号。',
        second.map((value, index) => `W₂[${index + 1}] = [${weights[1][index].join(', ')}]\nh₂${suffix[index]} = ReLU(W₂[${index + 1}] · h₁) = ${number(value)}`)),
      step('类别打分', '隐藏层 2 → 输出层', 's = W₃h₂', vector(scores), '输出层为每种水果计算一个分数。分数可为负，两个分数的差决定概率比。',
        scores.map((value, index) => `s${suffix[index]} = [${weights[2][index].join(', ')}] · h₂\n   = ${number(value)}  ${classes[index]}`)),
      step('概率归一化', '类别得分', 'p = Softmax(s)', probabilities.map(percent).join(' / '), 'Softmax 将分数转换成总和为 1 的概率。这里使用手工权重，结果只用于演示。',
        probabilities.map((value, index) => `p${suffix[index]} = exp(s${suffix[index]}) / Σ exp(sⱼ)\n   = ${percent(value)}  ${classes[index]}`))
    ]
  };
}

function gradient([start, rate]: number[]) {
  const points = [start];
  for (let iteration = 0; iteration < 5; iteration++) {
    const current = points[iteration];
    points.push(current - rate * 2 * current);
  }
  return {
    id: 'gradient' as const, diagram: '损失曲线', points,
    steps: points.map((point, index) => {
      const previous = points[index - 1];
      const loss = `L = ${number(point ** 2)}`;
      if (!index) return step('初始损失', `w₀ = ${number(start)}`, 'L(w) = w²', loss, '曲线最低点在 w = 0。当前位置的斜率给出了损失增长的方向。', `L′(w₀) = 2w₀ = ${number(2 * start)}`);
      const change = !start ? '初始值已在最低点。' : rate === 1 ? '参数在两个位置往返，损失不变。' : rate > 1 ? '步长过大，参数振荡发散。' : rate === 0.5 ? '一步就能到达这条曲线的最低点。' : rate > 0.5 ? '参数在零点两侧交替，损失逐步下降。' : '越接近最低点，梯度越小，步长也越小。';
      return step(`迭代 ${index}`, `w = ${number(previous)}  ∇L = ${number(2 * previous)}`, 'w ← w − η∇L', `w = ${number(point)}   ${loss}`, `沿负梯度方向更新参数。${change}`, `Δw = −${number(rate)} × (${number(2 * previous)})\n   = ${number(point - previous)}`);
    })
  };
}

const dictionary = ['喜欢', '人工', '智能', '语言', '模型', '写诗', '机器', '学习', '有趣'];
const sentences = labs.tokens.controls[0].options;
const characters = [...new Set(sentences.join(''))];

function tokenize([sentenceIndex, mode]: number[]) {
  const sentence = sentences[sentenceIndex];
  const vocabulary = mode ? characters : [...characters, ...dictionary];
  const tokens = [];
  for (let position = 0; position < sentence.length;) {
    const pair = sentence.slice(position, position + 2);
    const token = vocabulary.includes(pair) ? pair : sentence[position];
    tokens.push(token);
    position += token.length;
  }
  const ids = tokens.map((token) => vocabulary.indexOf(token) + 1);
  return {
    id: 'tokens' as const, diagram: '分词流程', sentence, tokens, ids,
    steps: [
      step('读取文本', sentence, '逐字扫描', `${sentence.length} 个汉字`, '这个示例只处理汉字。词表决定哪些连续的字可以合并成一个词元。', `词表大小 ${vocabulary.length}`),
      step('匹配词表', `${sentence.length} 个字`, '最长匹配', tokens.join(' | '), '从左到右，优先匹配双字词，匹配不到就保留单字。真实模型也常用 BPE 或 Unigram。', `${tokens.length} 个 Token`),
      step('词元编码', `${tokens.length} 个 Token`, '查询词表索引', `[${ids.join(', ')}]`, '编号标识词表中的位置。编号接近的两个词，语义未必接近。', `${tokens[0]} → ${ids[0]}    ${tokens[1]} → ${ids[1]}`),
      step('文本还原', `${ids.length} 个 ID`, '反查并拼接', ids.map((id) => vocabulary[id - 1]).join(''), '按顺序查回每个片段。切换词表后，同一句话可能占用不同数量的 Token。', `解码长度 ${sentence.length} 个字`)
    ]
  };
}

function embedding([left, right]: number[]) {
  const coordinates = [[2, 3], [-3, 1], [1, -3], [1, 3], [-3, 2], [2, -2]];
  const words = labs.embedding.controls.flatMap((control) => control.options);
  const pair = [left, right + 3];
  const [first, second] = pair.map((index) => coordinates[index]);
  const product = dot(first, second);
  const norm = Math.hypot(...first) * Math.hypot(...second);
  const similarity = product / norm;
  const angle = Math.acos(similarity);
  return {
    id: 'embedding' as const, diagram: '向量空间', words, pair, coordinates, angle,
    steps: [
      step('查找向量', pair.map((index) => words[index]).join(' / '), '嵌入表查找', `[${first}]   [${second}]`, '图中是人工设定的二维坐标。真实嵌入通常在训练中学习，包含更多维度。', `a = [${first}]   b = [${second}]`),
      step('计算点积', '向量 a, b', 'a · b = Σ aᵢbᵢ', `${product}`, '逐项相乘再求和。方向和长度都会影响点积。', `(${first[0]})×(${second[0]}) + (${first[1]})×(${second[1]}) = ${product}`),
      step('长度归一化', `点积 ${product}`, 'cos θ = a · b / (‖a‖ ‖b‖)', number(similarity), '点积除以向量的长度之积，消除长度影响。方向越接近，结果越接近 1。', `${product} / ${number(norm)} ≈ ${number(similarity)}`),
      step('计算夹角', `cos θ ≈ ${number(similarity)}`, 'θ = arccos(cos θ)', `${(angle * 180 / Math.PI).toFixed(1)}°`, '相同方向的夹角为 0°，垂直时为 90°。相似度的含义依赖嵌入空间。', `余弦相似度 ${number(similarity)}`)
    ]
  };
}

function attention([query, temperature]: number[]) {
  const words = labs.attention.controls[0].options;
  const scores = [[2, 1, 0], [2, 0, 1], [0, 2, 1]][query];
  const values = [0.2, 0.9, 0.5];
  const weights = softmax(scores.map((score) => score / temperature));
  const output = dot(weights, values);
  return {
    id: 'attention' as const, diagram: '注意力分配', words, query, scores, weights, values, output,
    steps: [
      step('选择查询词', words.join(' '), '选取查询向量 Q', words[query], '双向自注意力允许查询位置访问全部词，包括自己。因果注意力则会屏蔽未来位置。', `Q ← ${words[query]}`),
      step('相关性打分', `Q(${words[query]}), K`, 's = QKᵀ / √d', `[${scores.join(', ')}]`, '查询向量与每个键向量做缩放点积。这里直接使用预设的得分。', words.map((word, index) => `${word} ${scores[index]}`).join('  ')),
      step('分配权重', `T = ${number(temperature)}`, 'α = Softmax(s / T)', weights.map(percent).join('  '), '温度越低，权重越集中在高分词上。所有权重之和为 1。', `s / T = ${vector(scores.map((score) => score / temperature))}`),
      step('加权汇总', vector(values), 'Σ αᵢVᵢ', number(output), '把每个值乘以对应的注意力权重，再求和。为方便观察，这里的值只有一维。', `V = ${vector(values)}\n输出 ≈ ${number(output)}`)
    ]
  };
}

function retrieve([query, threshold]: number[]) {
  const questions = ['图书馆几点开门？', '每本书能借多久？', '办借书证要收费吗？'];
  const sources = ['每日 9 点开门', '借期为 30 天', '首次办证免费'];
  const scores = [[0.92, 0.36, 0.21], [0.27, 0.86, 0.44], [0.19, 0.41, 0.79]][query];
  const matched = scores[query] >= threshold;
  const answer = matched ? ['每天上午 9 点。', '可以借 30 天。', '首次办证免费。'][query] : '缺少资料，无法确认。';
  const context = matched ? sources[query] : '无匹配资料';
  return {
    id: 'rag' as const, diagram: '检索路径', question: questions[query], query, scores, sources, matched, answer,
    steps: [
      step('查询编码', questions[query], '问题向量化', '查询向量 q', '把问题与馆规放入同一个向量空间。这里用预设的相关度模拟检索。', '资料库 3 条馆规'),
      step('向量检索', 'q 与 3 条馆规', '相似度排序', vector(scores), '分别给三条馆规打分，只取最高分的一条作为候选。', `最高分 ${number(scores[query])}  ${sources[query]}`),
      step('筛选上下文', `门槛 ${number(threshold)}`, '最高分 ≥ 门槛', context, '只有达到门槛的资料才会随问题一起传入生成模型。模型参数保持不变。', `${number(scores[query])} ${matched ? '≥' : '<'} ${number(threshold)}`),
      step('生成回答', context, '依据原文作答', answer, '这里用固定答句演示。没有匹配资料时拒绝猜测，有资料时也需要对照原文核查。', answer)
    ]
  };
}

export function simulate(id: Lab['id'], values: number[]) {
  return { network, gradient, tokens: tokenize, embedding, attention, rag: retrieve }[id](values);
}

export type Simulation = ReturnType<typeof simulate>;
