import type { AnatomicalSystem, CameraPreset } from '../types/system';

export const SYSTEMS: AnatomicalSystem[] = [
  {
    id: 'skeletal',
    name: '骨骼系统',
    nameLatin: 'Systema skeletale',
    icon: 'bone',
    color: '#E8DCC4',
    description: '人体的骨架结构，由206块骨组成，提供支持、保护和运动功能。',
    organs: ['skull', 'vertebrae_cervical', 'vertebrae_thoracic', 'vertebrae_lumbar', 'sacrum', 'sternum', 'ribs', 'scapula', 'clavicle', 'humerus', 'radius', 'ulna', 'carpals', 'metacarpals', 'phalanges_hand', 'pelvis', 'femur', 'tibia', 'fibula', 'patella', 'tarsals', 'metatarsals', 'phalanges_foot'],
    visible: true,
    opacity: 1.0,
    focused: false,
    loadingState: 'loaded',
    loadingProgress: 100
  },
  {
    id: 'muscular',
    name: '肌肉系统',
    nameLatin: 'Systema musculare',
    icon: 'muscle',
    color: '#C41E3A',
    description: '由骨骼肌、平滑肌和心肌组成，负责身体运动和维持姿势。',
    organs: ['pectoralis_major', 'latissimus_dorsi', 'biceps', 'triceps', 'deltoid', 'trapezius', 'rectus_abdominis', 'obliques', 'quadriceps', 'hamstrings', 'gastrocnemius', 'gluteus_maximus'],
    visible: false,
    opacity: 0.8,
    focused: false,
    loadingState: 'idle',
    loadingProgress: 0
  },
  {
    id: 'circulatory',
    name: '循环系统',
    nameLatin: 'Systema circulatorium',
    icon: 'heart',
    color: '#8B0000',
    description: '由心脏、血管和血液组成，负责运输氧气、营养物质和代谢废物。',
    organs: ['heart', 'aorta', 'pulmonary_artery', 'pulmonary_vein', 'vena_cava_superior', 'vena_cava_inferior', 'carotid_artery', 'jugular_vein'],
    visible: false,
    opacity: 0.9,
    focused: false,
    loadingState: 'idle',
    loadingProgress: 0
  },
  {
    id: 'nervous',
    name: '神经系统',
    nameLatin: 'Systema nervosum',
    icon: 'brain',
    color: '#FFD700',
    description: '由脑、脊髓和周围神经组成，控制和协调身体各部分的活动。',
    organs: ['brain', 'cerebrum', 'cerebellum', 'brainstem', 'spinal_cord', 'optic_nerve', 'facial_nerve', 'vagus_nerve'],
    visible: false,
    opacity: 0.9,
    focused: false,
    loadingState: 'idle',
    loadingProgress: 0
  },
  {
    id: 'digestive',
    name: '消化系统',
    nameLatin: 'Systema digestorium',
    icon: 'utensils',
    color: '#FF8C42',
    description: '由消化管和消化腺组成，负责食物的消化吸收和废物排泄。',
    organs: ['oral_cavity', 'pharynx', 'esophagus', 'stomach', 'small_intestine', 'large_intestine', 'liver', 'gallbladder', 'pancreas', 'appendix'],
    visible: false,
    opacity: 0.85,
    focused: false,
    loadingState: 'idle',
    loadingProgress: 0
  },
  {
    id: 'respiratory',
    name: '呼吸系统',
    nameLatin: 'Systema respiratorium',
    icon: 'wind',
    color: '#4ECDC4',
    description: '由呼吸道和肺组成，负责气体交换，吸入氧气排出二氧化碳。',
    organs: ['nasal_cavity', 'pharynx_resp', 'larynx', 'trachea', 'bronchi', 'lungs', 'diaphragm'],
    visible: false,
    opacity: 0.85,
    focused: false,
    loadingState: 'idle',
    loadingProgress: 0
  },
  {
    id: 'urinary',
    name: '泌尿系统',
    nameLatin: 'Systema urinarium',
    icon: 'droplets',
    color: '#4A90D9',
    description: '由肾、输尿管、膀胱和尿道组成，负责排泄代谢废物和调节水电解质平衡。',
    organs: ['kidneys', 'ureters', 'bladder', 'urethra'],
    visible: false,
    opacity: 0.85,
    focused: false,
    loadingState: 'idle',
    loadingProgress: 0
  },
  {
    id: 'endocrine',
    name: '内分泌系统',
    nameLatin: 'Systema endocrinum',
    icon: 'activity',
    color: '#9B59B6',
    description: '由内分泌腺组成，分泌激素调节身体的生长、代谢和生殖等功能。',
    organs: ['pituitary', 'thyroid', 'parathyroid', 'adrenal', 'pancreas_endocrine', 'ovaries', 'testes'],
    visible: false,
    opacity: 0.9,
    focused: false,
    loadingState: 'idle',
    loadingProgress: 0
  }
];

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'anterior',
    name: '前视图',
    shortName: '前',
    description: '从前方观察人体',
    position: [0, 50, 350],
    target: [0, 50, 0],
    cameraPosition: [0, 50, 350],
    cameraTarget: [0, 50, 0],
    icon: 'arrow-up'
  },
  {
    id: 'posterior',
    name: '后视图',
    shortName: '后',
    description: '从后方观察人体',
    position: [0, 50, -350],
    target: [0, 50, 0],
    cameraPosition: [0, 50, -350],
    cameraTarget: [0, 50, 0],
    icon: 'arrow-down'
  },
  {
    id: 'sagittal_left',
    name: '左侧矢状面',
    shortName: '左',
    description: '从左侧观察人体',
    position: [350, 50, 0],
    target: [0, 50, 0],
    cameraPosition: [350, 50, 0],
    cameraTarget: [0, 50, 0],
    icon: 'arrow-right'
  },
  {
    id: 'sagittal_right',
    name: '右侧矢状面',
    shortName: '右',
    description: '从右侧观察人体',
    position: [-350, 50, 0],
    target: [0, 50, 0],
    cameraPosition: [-350, 50, 0],
    cameraTarget: [0, 50, 0],
    icon: 'arrow-left'
  },
  {
    id: 'coronal',
    name: '冠状面',
    shortName: '冠',
    description: '从上方观察人体',
    position: [0, 350, 0],
    target: [0, 50, 0],
    cameraPosition: [0, 350, 0],
    cameraTarget: [0, 50, 0],
    icon: 'arrow-up-from-line'
  },
  {
    id: 'oblique',
    name: '斜视图',
    shortName: '斜',
    description: '四分之三视图',
    position: [200, 150, 250],
    target: [0, 50, 0],
    cameraPosition: [200, 150, 250],
    cameraTarget: [0, 50, 0],
    icon: 'box'
  }
];

export const getSystemById = (id: string): AnatomicalSystem | undefined => {
  return SYSTEMS.find(s => s.id === id);
};

export const getSystemColor = (systemId: string): string => {
  return getSystemById(systemId)?.color || '#888888';
};
