import type { QuizQuestion, QuizSettings, QuizQuestionType, QuizDifficulty } from '../types/quiz';

export const QUIZ_TYPE_LABELS: Record<QuizQuestionType, string> = {
  'identify-organ': '识别器官',
  'name-to-location': '名称定位',
  'latin-to-name': '拉丁名',
  'function-to-organ': '功能识别'
};

export const QUIZ_DIFFICULTY_LABELS: Record<QuizDifficulty, string> = {
  'easy': '简单',
  'medium': '中等',
  'hard': '困难'
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-heart-1',
    type: 'identify-organ',
    question: '请点击心脏的位置',
    correctOrganId: 'heart',
    difficulty: 'easy',
    hint: '它位于胸腔中部偏左，是循环系统的核心',
    explanation: '心脏位于胸腔中部偏左下方，约2/3在正中线左侧。它是循环系统的动力器官，负责泵血。',
    points: 10,
    systemIds: ['circulatory']
  },
  {
    id: 'q-heart-2',
    type: 'latin-to-name',
    question: '「Cor」对应的中文器官名称是？',
    correctOrganId: 'heart',
    options: ['心', '肝', '脾', '肺'],
    difficulty: 'medium',
    hint: '这是循环系统最重要的器官',
    explanation: 'Cor 是心脏的拉丁名。在解剖学中，每个器官都有其标准的拉丁学名。',
    points: 15,
    systemIds: ['circulatory']
  },
  {
    id: 'q-brain-1',
    type: 'identify-organ',
    question: '请点击大脑的位置',
    correctOrganId: 'brain',
    difficulty: 'easy',
    hint: '它位于颅骨内，是神经系统的最高级中枢',
    explanation: '大脑位于颅腔内，是中枢神经系统的最高级部分，控制和调节全身各器官的活动。',
    points: 10,
    systemIds: ['nervous']
  },
  {
    id: 'q-brain-2',
    type: 'name-to-location',
    question: '「大脑」的拉丁学名是？',
    correctOrganId: 'brain',
    options: ['Cerebrum', 'Cerebellum', 'Medulla oblongata', 'Spinalis'],
    difficulty: 'medium',
    hint: '注意区分大脑和小脑的拉丁名',
    explanation: 'Cerebrum 是大脑的拉丁名，Cerebellum 是小脑，Medulla oblongata 是延髓。',
    points: 15,
    systemIds: ['nervous']
  },
  {
    id: 'q-lungs-1',
    type: 'identify-organ',
    question: '请点击肺的位置',
    correctOrganId: 'lungs',
    difficulty: 'easy',
    hint: '它们位于胸腔两侧，负责气体交换',
    explanation: '肺位于胸腔内，左右各一，是呼吸系统的主要器官，负责吸入氧气排出二氧化碳。',
    points: 10,
    systemIds: ['respiratory']
  },
  {
    id: 'q-liver-1',
    type: 'identify-organ',
    question: '请点击肝脏的位置',
    correctOrganId: 'liver',
    difficulty: 'easy',
    hint: '它位于右上腹部，是人体最大的消化腺',
    explanation: '肝脏位于右上腹部，是人体最大的消化腺，具有分泌胆汁、代谢、解毒等多种功能。',
    points: 10,
    systemIds: ['digestive']
  },
  {
    id: 'q-stomach-1',
    type: 'identify-organ',
    question: '请点击胃的位置',
    correctOrganId: 'stomach',
    difficulty: 'easy',
    hint: '它位于左上腹部，是消化道最膨大的部分',
    explanation: '胃位于左上腹部，是消化道最膨大的部分，具有储存食物和初步消化的功能。',
    points: 10,
    systemIds: ['digestive']
  },
  {
    id: 'q-kidney-1',
    type: 'identify-organ',
    question: '请点击肾脏的位置',
    correctOrganId: 'kidneys',
    difficulty: 'easy',
    hint: '它们位于脊柱两侧，腰部后方',
    explanation: '肾位于脊柱两侧，紧贴腹后壁，是泌尿系统的主要器官，负责生成尿液。',
    points: 10,
    systemIds: ['urinary']
  },
  {
    id: 'q-skull-1',
    type: 'identify-organ',
    question: '请点击颅骨的位置',
    correctOrganId: 'skull',
    difficulty: 'easy',
    hint: '它是头部的骨性结构，保护脑',
    explanation: '颅骨由23块骨组成，围成颅腔保护脑，并构成面部的骨性基础。',
    points: 10,
    systemIds: ['skeletal']
  },
  {
    id: 'q-heart-3',
    type: 'function-to-organ',
    question: '哪个器官具有「推动血液循环，为组织供氧和营养」的功能？',
    correctOrganId: 'heart',
    options: ['肺', '心脏', '肝脏', '肾脏'],
    difficulty: 'easy',
    hint: '它是循环系统的动力器官',
    explanation: '心脏的主要功能是推动血液循环，将氧气和营养物质输送到全身各组织器官。',
    points: 10,
    systemIds: ['circulatory']
  },
  {
    id: 'q-liver-2',
    type: 'function-to-organ',
    question: '哪个器官具有「分泌胆汁、解毒、代谢」的功能？',
    correctOrganId: 'liver',
    options: ['胃', '胰腺', '肝脏', '脾脏'],
    difficulty: 'medium',
    hint: '它是人体最大的消化腺',
    explanation: '肝脏是人体最大的消化腺，分泌胆汁帮助脂肪消化，同时具有解毒、代谢、储存糖原等重要功能。',
    points: 15,
    systemIds: ['digestive']
  },
  {
    id: 'q-lungs-2',
    type: 'function-to-organ',
    question: '哪个器官负责「吸入氧气，排出二氧化碳」？',
    correctOrganId: 'lungs',
    options: ['鼻', '气管', '肺', '膈'],
    difficulty: 'easy',
    hint: '它是呼吸系统的主要器官',
    explanation: '肺是呼吸系统的主要器官，通过肺泡进行气体交换，吸入氧气排出二氧化碳。',
    points: 10,
    systemIds: ['respiratory']
  },
  {
    id: 'q-kidney-2',
    type: 'function-to-organ',
    question: '哪个器官负责「生成尿液，排泄代谢废物」？',
    correctOrganId: 'kidneys',
    options: ['膀胱', '肾脏', '输尿管', '尿道'],
    difficulty: 'easy',
    hint: '它是泌尿系统最重要的器官',
    explanation: '肾脏是泌尿系统的主要器官，通过滤过和重吸收生成尿液，排泄代谢废物，调节水电解质平衡。',
    points: 10,
    systemIds: ['urinary']
  },
  {
    id: 'q-pancreas-1',
    type: 'identify-organ',
    question: '请点击胰腺的位置',
    correctOrganId: 'pancreas',
    difficulty: 'medium',
    hint: '它位于胃的后方，兼有内外分泌功能',
    explanation: '胰腺位于胃后方，是一个重要的消化腺和内分泌腺，分泌胰液帮助消化，分泌胰岛素调节血糖。',
    points: 15,
    systemIds: ['digestive', 'endocrine']
  },
  {
    id: 'q-spleen-1',
    type: 'identify-organ',
    question: '请点击脾脏的位置',
    correctOrganId: 'spleen',
    difficulty: 'hard',
    hint: '它位于左上腹部，胃的左侧',
    explanation: '脾脏位于左上腹部，是人体最大的周围淋巴器官，具有储血、造血、滤血和免疫功能。',
    points: 20,
    systemIds: ['circulatory']
  },
  {
    id: 'q-gallbladder-1',
    type: 'identify-organ',
    question: '请点击胆囊的位置',
    correctOrganId: 'gallbladder',
    difficulty: 'medium',
    hint: '它位于肝脏下方，储存胆汁',
    explanation: '胆囊位于肝脏下方的胆囊窝内，储存和浓缩胆汁，进食时收缩排出胆汁帮助脂肪消化。',
    points: 15,
    systemIds: ['digestive']
  },
  {
    id: 'q-bladder-1',
    type: 'identify-organ',
    question: '请点击膀胱的位置',
    correctOrganId: 'bladder',
    difficulty: 'easy',
    hint: '它位于盆腔前部，储存尿液',
    explanation: '膀胱位于盆腔前部，是一个囊状肌性器官，具有储存尿液和排尿的功能。',
    points: 10,
    systemIds: ['urinary']
  },
  {
    id: 'q-trachea-1',
    type: 'identify-organ',
    question: '请点击气管的位置',
    correctOrganId: 'trachea',
    difficulty: 'easy',
    hint: '它位于颈部前方，连接喉和支气管',
    explanation: '气管位于颈部前方，食管前方，由14-16个C形软骨环构成，是空气进出肺的通道。',
    points: 10,
    systemIds: ['respiratory']
  },
  {
    id: 'q-esophagus-1',
    type: 'identify-organ',
    question: '请点击食管的位置',
    correctOrganId: 'esophagus',
    difficulty: 'medium',
    hint: '它位于气管后方，连接咽和胃',
    explanation: '食管是连接咽和胃的肌性管道，位于气管后方，全长约25cm，是食物进入胃的通道。',
    points: 15,
    systemIds: ['digestive']
  },
  {
    id: 'q-thyroid-1',
    type: 'identify-organ',
    question: '请点击甲状腺的位置',
    correctOrganId: 'thyroid',
    difficulty: 'medium',
    hint: '它位于颈前部，形似蝴蝶',
    explanation: '甲状腺位于颈前部，喉和气管的两侧，是人体最大的内分泌腺，分泌甲状腺激素调节代谢。',
    points: 15,
    systemIds: ['endocrine']
  },
  {
    id: 'q-aorta-1',
    type: 'identify-organ',
    question: '请点击主动脉的位置',
    correctOrganId: 'aorta',
    difficulty: 'hard',
    hint: '它是人体最大的动脉，从左心室发出',
    explanation: '主动脉是人体最大的动脉，从左心室发出，向上、向后、向下走行，向全身各器官输送富氧血。',
    points: 20,
    systemIds: ['circulatory']
  },
  {
    id: 'q-diaphragm-1',
    type: 'identify-organ',
    question: '请点击膈的位置',
    correctOrganId: 'diaphragm',
    difficulty: 'medium',
    hint: '它是分隔胸腔和腹腔的扁肌',
    explanation: '膈是分隔胸腔和腹腔的穹窿形扁肌，是主要的呼吸肌，收缩时胸腔扩大吸气，舒张时呼气。',
    points: 15,
    systemIds: ['respiratory']
  },
  {
    id: 'q-small-intestine-1',
    type: 'identify-organ',
    question: '请点击小肠的位置',
    correctOrganId: 'small_intestine',
    difficulty: 'easy',
    hint: '它盘曲在腹腔内，是营养吸收的主要场所',
    explanation: '小肠长约5-7米，盘曲在腹腔内，分为十二指肠、空肠和回肠，是消化吸收的主要场所。',
    points: 10,
    systemIds: ['digestive']
  },
  {
    id: 'q-large-intestine-1',
    type: 'identify-organ',
    question: '请点击大肠的位置',
    correctOrganId: 'large_intestine',
    difficulty: 'easy',
    hint: '它围绕在小肠周围，吸收水分形成粪便',
    explanation: '大肠长约1.5米，围绕在小肠周围，分为盲肠、结肠和直肠，主要吸收水分，形成和储存粪便。',
    points: 10,
    systemIds: ['digestive']
  },
  {
    id: 'q-femur-1',
    type: 'latin-to-name',
    question: '「Femur」对应的中文骨名是？',
    correctOrganId: 'femur',
    options: ['胫骨', '股骨', '腓骨', '肱骨'],
    difficulty: 'medium',
    hint: '它是人体最长最粗壮的骨',
    explanation: 'Femur 是股骨的拉丁名，是人体最长最粗壮的骨，位于大腿部。',
    points: 15,
    systemIds: ['skeletal']
  },
  {
    id: 'q-heart-4',
    type: 'function-to-organ',
    question: '哪个器官的疾病会出现「心绞痛、心肌梗死」等表现？',
    correctOrganId: 'heart',
    options: ['肺', '心脏', '胃', '肝'],
    difficulty: 'medium',
    hint: '这些都是循环系统的常见疾病',
    explanation: '冠状动脉粥样硬化性心脏病（冠心病）会导致心绞痛，严重时发生心肌梗死，是心脏的常见疾病。',
    points: 15,
    systemIds: ['circulatory']
  },
  {
    id: 'q-appendix-1',
    type: 'latin-to-name',
    question: '「Appendix vermiformis」指的是哪个器官？',
    correctOrganId: 'appendix',
    options: ['阑尾', '盲肠', '结肠', '直肠'],
    difficulty: 'hard',
    hint: '它是大肠的一个盲端突起，容易发炎',
    explanation: 'Appendix vermiformis 是阑尾的拉丁学名，是一条细长的盲管，位于盲肠末端，容易发生炎症即阑尾炎。',
    points: 20,
    systemIds: ['digestive']
  }
];

export const DEFAULT_QUIZ_SETTINGS: QuizSettings = {
  mode: 'practice',
  questionCount: 10,
  difficulty: 'easy',
  timeLimit: 300,
  timePerQuestion: 30,
  showHints: true,
  showExplanations: true,
  systemFilter: [],
  randomize: true,
  questionTypes: ['identify-organ', 'latin-to-name', 'function-to-organ'],
  maxHints: 3
};

export const getQuestionsByDifficulty = (difficulty: QuizQuestion['difficulty']): QuizQuestion[] => {
  return QUIZ_QUESTIONS.filter(q => q.difficulty === difficulty);
};

export const getQuestionsBySystem = (systemId: string): QuizQuestion[] => {
  return QUIZ_QUESTIONS.filter(q => q.systemIds?.includes(systemId));
};

export const getQuestionsByType = (type: QuizQuestion['type']): QuizQuestion[] => {
  return QUIZ_QUESTIONS.filter(q => q.type === type);
};

export const generateQuizQuestions = (
  count: number,
  difficulty?: QuizQuestion['difficulty'],
  systemFilter?: string[]
): QuizQuestion[] => {
  let filtered = [...QUIZ_QUESTIONS];
  
  if (difficulty) {
    filtered = filtered.filter(q => q.difficulty === difficulty);
  }
  
  if (systemFilter && systemFilter.length > 0) {
    filtered = filtered.filter(q => 
      q.systemIds?.some(s => systemFilter.includes(s))
    );
  }
  
  const shuffled = filtered.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
};
