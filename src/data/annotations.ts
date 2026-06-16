import type { Annotation, Tour } from '../types/annotation';

export const PRESET_ANNOTATIONS: Annotation[] = [
  {
    id: 'anno-heart-1',
    organId: 'heart',
    title: '心脏的位置',
    content: '心脏位于胸腔中纵隔内，约2/3在正中线左侧，1/3在右侧。前方对向胸骨体和第2-6肋软骨，后方平对第5-8胸椎。',
    anchorPoint: [0, 85, 20],
    leaderLineEnd: [60, 120, 60],
    color: '#C41E3A',
    author: 'system',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    tags: ['心脏', '位置', '基础']
  },
  {
    id: 'anno-heart-2',
    organId: 'heart',
    title: '心脏的四个腔室',
    content: '心脏分为左心房、左心室、右心房、右心室四个腔室。左心负责体循环，右心负责肺循环。',
    anchorPoint: [0, 85, 20],
    leaderLineEnd: [-60, 100, 50],
    color: '#1E88E5',
    author: 'system',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    tags: ['心脏', '腔室', '解剖']
  },
  {
    id: 'anno-brain-1',
    organId: 'brain',
    title: '大脑的功能分区',
    content: '大脑皮层分为额叶、顶叶、颞叶和枕叶，分别负责运动、感觉、听觉和视觉等功能。',
    anchorPoint: [0, 170, 20],
    leaderLineEnd: [50, 200, 60],
    color: '#9B59B6',
    author: 'system',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    tags: ['脑', '大脑皮层', '功能']
  },
  {
    id: 'anno-lungs-1',
    organId: 'lungs',
    title: '肺的分叶',
    content: '左肺分为上、下两叶，右肺分为上、中、下三叶。肺的主要功能是进行气体交换。',
    anchorPoint: [-35, 95, 15],
    leaderLineEnd: [-70, 130, 50],
    color: '#4ECDC4',
    author: 'system',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    tags: ['肺', '分叶', '呼吸']
  },
  {
    id: 'anno-liver-1',
    organId: 'liver',
    title: '肝的功能',
    content: '肝脏是人体最大的消化腺，具有分泌胆汁、代谢、解毒、凝血等多种重要功能。',
    anchorPoint: [25, 70, 10],
    leaderLineEnd: [60, 100, 40],
    color: '#8B4513',
    author: 'system',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    tags: ['肝', '功能', '消化']
  },
  {
    id: 'anno-stomach-1',
    organId: 'stomach',
    title: '胃的分部',
    content: '胃分为贲门部、胃底、胃体和幽门部四部分。胃可以容纳约1-2升食物。',
    anchorPoint: [-25, 75, 10],
    leaderLineEnd: [-60, 100, 40],
    color: '#FF8C42',
    author: 'system',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    tags: ['胃', '分部', '消化']
  },
  {
    id: 'anno-skull-1',
    organId: 'skull',
    title: '颅骨的组成',
    content: '颅骨由23块骨组成，分为脑颅和面颅两部分。脑颅8块，面颅15块。',
    anchorPoint: [0, 170, 25],
    leaderLineEnd: [0, 210, 70],
    color: '#E8DCC4',
    author: 'system',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    tags: ['颅骨', '组成', '骨骼']
  },
  {
    id: 'anno-kidneys-1',
    organId: 'kidneys',
    title: '肾的位置',
    content: '肾位于脊柱两侧，紧贴腹后壁。左肾比右肾高1-2cm，因受肝脏影响。',
    anchorPoint: [35, 40, -10],
    leaderLineEnd: [60, 70, 30],
    color: '#8B0000',
    author: 'system',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    tags: ['肾', '位置', '泌尿']
  }
];

export const PRESET_TOURS: Tour[] = [
  {
    id: 'heart-basics',
    title: '心脏结构入门',
    description: '讲解心脏的位置、形态、四个腔室和主要血管连接，适合初学者了解心脏基础解剖。',
    coverImage: '',
    steps: [
      {
        id: 'heart-step-1',
        annotationId: 'anno-heart-1',
        title: '心脏的位置',
        description: '首先让我们了解心脏在人体中的准确位置',
        cameraPosition: [80, 100, 180],
        cameraTarget: [0, 85, -5],
        duration: 6000,
        highlightOrgans: ['heart', 'sternum', 'ribs'],
        showOrgans: ['heart', 'sternum', 'ribs'],
        hideOrgans: ['lungs'],
        narration: '这是心脏，位于胸腔中部偏左下方。它被胸骨和肋骨保护着，前方对向胸骨体和第2-6肋软骨。'
      },
      {
        id: 'heart-step-2',
        annotationId: 'anno-heart-2',
        title: '心脏的四个腔室',
        description: '了解心脏内部的四个腔室及其功能',
        cameraPosition: [0, 100, 150],
        cameraTarget: [0, 85, -5],
        duration: 8000,
        highlightOrgans: ['heart'],
        showOrgans: ['heart'],
        hideOrgans: ['lungs', 'sternum', 'ribs'],
        narration: '心脏分为四个腔室：左心房、左心室、右心房和右心室。左心负责将富氧血泵送到全身，右心负责将缺氧血泵送到肺部。'
      },
      {
        id: 'heart-step-3',
        annotationId: undefined,
        title: '心脏与大血管',
        description: '观察主动脉和肺动脉如何与心脏连接',
        cameraPosition: [50, 90, 150],
        cameraTarget: [5, 85, -10],
        duration: 6000,
        highlightOrgans: ['heart', 'aorta'],
        showOrgans: ['heart', 'aorta'],
        hideOrgans: [],
        narration: '主动脉从左心室发出，将富氧血输送到全身。肺动脉从右心室发出，将缺氧血输送到肺部进行氧合。'
      },
      {
        id: 'heart-step-4',
        annotationId: undefined,
        title: '心脏的毗邻结构',
        description: '了解心脏周围的重要器官',
        cameraPosition: [0, 85, 200],
        cameraTarget: [0, 85, -5],
        duration: 7000,
        highlightOrgans: ['heart', 'lungs', 'trachea', 'esophagus'],
        showOrgans: ['heart', 'lungs', 'trachea', 'esophagus'],
        hideOrgans: ['sternum', 'ribs'],
        narration: '心脏两侧与肺相邻，后方有食管和胸主动脉，上方连接出入心脏的大血管。这些毗邻关系在临床上非常重要。'
      }
    ],
    author: '系统预置',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    category: '循环系统',
    difficulty: 'beginner',
    estimatedDuration: 180,
    tags: ['心脏', '基础', '入门']
  },
  {
    id: 'digestive-system-tour',
    title: '消化系统全貌',
    description: '从口腔到肛门，完整浏览消化系统的各个器官及其功能。',
    coverImage: '',
    steps: [
      {
        id: 'digest-step-1',
        annotationId: undefined,
        title: '消化系统概览',
        description: '了解消化系统的组成和主要功能',
        cameraPosition: [0, 50, 250],
        cameraTarget: [0, 50, 0],
        duration: 5000,
        highlightOrgans: ['stomach', 'small_intestine', 'large_intestine', 'liver', 'pancreas', 'esophagus'],
        showOrgans: ['stomach', 'small_intestine', 'large_intestine', 'liver', 'pancreas', 'esophagus', 'gallbladder'],
        hideOrgans: ['heart', 'lungs', 'kidneys', 'skeletal'],
        narration: '消化系统由消化管和消化腺组成，主要功能是消化食物、吸收营养和排泄废物。让我们从上游到下游逐一了解。'
      },
      {
        id: 'digest-step-2',
        annotationId: undefined,
        title: '食管与胃',
        description: '食物进入消化系统的第一站',
        cameraPosition: [-30, 80, 180],
        cameraTarget: [-20, 75, -10],
        duration: 6000,
        highlightOrgans: ['esophagus', 'stomach'],
        showOrgans: ['esophagus', 'stomach', 'diaphragm'],
        hideOrgans: ['heart', 'lungs'],
        narration: '食管是连接咽和胃的肌性管道，长约25cm。食物通过食管进入胃，胃可以储存和初步消化食物。'
      },
      {
        id: 'digest-step-3',
        annotationId: 'anno-liver-1',
        title: '肝脏与胆囊',
        description: '人体最大的消化腺',
        cameraPosition: [50, 70, 180],
        cameraTarget: [25, 70, -15],
        duration: 7000,
        highlightOrgans: ['liver', 'gallbladder'],
        showOrgans: ['liver', 'gallbladder', 'stomach', 'small_intestine'],
        hideOrgans: [],
        narration: '肝脏是人体最大的消化腺，分泌胆汁帮助脂肪消化。胆囊储存和浓缩胆汁，进食时收缩将胆汁排入十二指肠。'
      },
      {
        id: 'digest-step-4',
        annotationId: undefined,
        title: '胰腺',
        description: '兼有内外分泌功能的重要腺体',
        cameraPosition: [-20, 55, 180],
        cameraTarget: [-10, 55, -18],
        duration: 5000,
        highlightOrgans: ['pancreas'],
        showOrgans: ['pancreas', 'stomach', 'small_intestine', 'liver'],
        hideOrgans: [],
        narration: '胰腺既有外分泌功能，分泌胰液消化三大营养物质；又有内分泌功能，分泌胰岛素和胰高血糖素调节血糖。'
      },
      {
        id: 'digest-step-5',
        annotationId: undefined,
        title: '小肠',
        description: '营养吸收的主要场所',
        cameraPosition: [0, 25, 200],
        cameraTarget: [0, 25, 5],
        duration: 6000,
        highlightOrgans: ['small_intestine'],
        showOrgans: ['small_intestine', 'stomach', 'large_intestine'],
        hideOrgans: ['liver', 'pancreas'],
        narration: '小肠长约5-7米，分为十二指肠、空肠和回肠三部分，是消化吸收的主要场所，营养物质在这里被吸收入血。'
      },
      {
        id: 'digest-step-6',
        annotationId: undefined,
        title: '大肠',
        description: '粪便形成和水分吸收的场所',
        cameraPosition: [0, 10, 220],
        cameraTarget: [0, 10, 5],
        duration: 5000,
        highlightOrgans: ['large_intestine', 'appendix'],
        showOrgans: ['large_intestine', 'small_intestine', 'appendix', 'bladder'],
        hideOrgans: [],
        narration: '大肠长约1.5米，围绕在小肠周围，主要功能是吸收水分和电解质，形成、储存和排泄粪便。'
      }
    ],
    author: '系统预置',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    category: '消化系统',
    difficulty: 'beginner',
    estimatedDuration: 300,
    tags: ['消化', '系统', '全貌']
  },
  {
    id: 'skeletal-overview',
    title: '骨骼系统概览',
    description: '系统了解人体骨骼的组成、分类和功能。',
    coverImage: '',
    steps: [
      {
        id: 'skeletal-step-1',
        annotationId: undefined,
        title: '骨骼系统全貌',
        description: '人体骨骼系统的整体观',
        cameraPosition: [200, 100, 250],
        cameraTarget: [0, 50, 0],
        duration: 5000,
        highlightOrgans: [],
        showOrgans: ['skeletal'],
        hideOrgans: ['muscular', 'circulatory', 'nervous', 'digestive', 'respiratory', 'urinary'],
        narration: '成人有206块骨，按部位分为颅骨、躯干骨和四肢骨三大部分。骨骼系统具有支持、保护、运动、造血和储存矿物质等功能。'
      },
      {
        id: 'skeletal-step-2',
        annotationId: 'anno-skull-1',
        title: '颅骨',
        description: '保护脑的骨性结构',
        cameraPosition: [0, 170, 150],
        cameraTarget: [0, 170, 0],
        duration: 6000,
        highlightOrgans: ['skull'],
        showOrgans: ['skull', 'vertebrae_cervical'],
        hideOrgans: [],
        narration: '颅骨由23块骨组成，分为脑颅和面颅。脑颅围成颅腔容纳和保护脑，面颅构成面部的骨性基础。'
      },
      {
        id: 'skeletal-step-3',
        annotationId: undefined,
        title: '脊柱',
        description: '人体的中轴骨骼',
        cameraPosition: [0, 80, 200],
        cameraTarget: [0, 80, -5],
        duration: 7000,
        highlightOrgans: ['vertebrae_cervical', 'vertebrae_thoracic', 'vertebrae_lumbar', 'sacrum'],
        showOrgans: ['vertebrae_cervical', 'vertebrae_thoracic', 'vertebrae_lumbar', 'sacrum', 'ribs'],
        hideOrgans: ['skull', 'upper_limbs', 'lower_limbs'],
        narration: '脊柱由24块椎骨、1块骶骨和1块尾骨组成。分为颈椎、胸椎、腰椎、骶椎和尾椎五部分，具有四个生理弯曲。'
      },
      {
        id: 'skeletal-step-4',
        annotationId: undefined,
        title: '胸廓',
        description: '保护胸腔脏器的骨性结构',
        cameraPosition: [0, 90, 180],
        cameraTarget: [0, 90, 0],
        duration: 5000,
        highlightOrgans: ['sternum', 'ribs', 'vertebrae_thoracic'],
        showOrgans: ['sternum', 'ribs', 'vertebrae_thoracic'],
        hideOrgans: [],
        narration: '胸廓由12块胸椎、12对肋骨和1块胸骨围成，保护心脏、肺等重要脏器，同时参与呼吸运动。'
      },
      {
        id: 'skeletal-step-5',
        annotationId: undefined,
        title: '上肢骨',
        description: '灵活的上肢骨骼',
        cameraPosition: [150, 80, 150],
        cameraTarget: [65, 50, 0],
        duration: 6000,
        highlightOrgans: ['scapula', 'clavicle', 'humerus', 'radius', 'ulna'],
        showOrgans: ['scapula', 'clavicle', 'humerus', 'radius', 'ulna'],
        hideOrgans: ['skull', 'vertebrae', 'pelvis', 'lower_limbs'],
        narration: '上肢骨包括锁骨、肩胛骨、肱骨、桡骨、尺骨和手骨。由于人类长期进化，上肢骨骼轻巧灵活，适合进行精细动作。'
      },
      {
        id: 'skeletal-step-6',
        annotationId: undefined,
        title: '下肢骨',
        description: '承重的下肢骨骼',
        cameraPosition: [100, -60, 150],
        cameraTarget: [30, -60, 0],
        duration: 6000,
        highlightOrgans: ['pelvis', 'femur', 'tibia', 'fibula', 'patella'],
        showOrgans: ['pelvis', 'femur', 'tibia', 'fibula', 'patella'],
        hideOrgans: ['skull', 'vertebrae', 'upper_limbs'],
        narration: '下肢骨包括髋骨、股骨、髌骨、胫骨、腓骨和足骨。下肢骨粗壮坚固，适合承受体重和进行行走、跑跳等运动。'
      }
    ],
    author: '系统预置',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    category: '骨骼系统',
    difficulty: 'beginner',
    estimatedDuration: 300,
    tags: ['骨骼', '系统', '概览']
  }
];

export const getAnnotationById = (id: string): Annotation | undefined => {
  return PRESET_ANNOTATIONS.find(a => a.id === id);
};

export const getAnnotationsByOrgan = (organId: string): Annotation[] => {
  return PRESET_ANNOTATIONS.filter(a => a.organId === organId);
};

export const getTourById = (id: string): Tour | undefined => {
  return PRESET_TOURS.find(t => t.id === id);
};

export const getToursByCategory = (category: string): Tour[] => {
  return PRESET_TOURS.filter(t => t.category === category);
};
