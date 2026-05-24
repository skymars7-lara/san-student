import { Student, PresetReason, PointLog } from './types';

export const PRESET_REASONS: PresetReason[] = [
  // 칭찬점수Presets (Praise)
  { id: 'p1', type: 'praise', category: '기본 생활 인성', text: '정답고 고운 말을 항상 사용하며 바른 인성을 실천함', defaultAmount: 1 },
  { id: 'p2', type: 'praise', category: '예의성실', text: '선생님과 친구들에게 웃는 얼굴로 예의 바르게 인사함', defaultAmount: 1 },
  { id: 'p3', type: 'praise', category: '정직 및 정돈', text: '자기 보관함과 주변 자리를 늘 깨끗하게 스스로 정리정돈함', defaultAmount: 2 },
  { id: 'p4', type: 'praise', category: '정직 및 성실', text: '정직하게 행동하고, 맡겨진 학급 역할이나 1인 1역을 성실히 완수함', defaultAmount: 2 },
  { id: 'p5', type: 'praise', category: '보람 및 준법', text: '질서를 잘 준수하고 고운 언어문화를 선도하는 모범생임', defaultAmount: 3 },

  // 도움점수 Presets (Help)
  { id: 'h1', type: 'help', category: '또래 배려', text: '어려움을 겪는 친구에게 먼저 학습 준비물을 나눠주며 배려함', defaultAmount: 1 },
  { id: 'h2', type: 'help', category: '또래 멘토링', text: '이해하기 어려운 문제나 수행평가 방법을 친구에게 친절하게 가르쳐 줌', defaultAmount: 2 },
  { id: 'h3', type: 'help', category: '학급 자치 봉사', text: '우유 배달, 칠판 닦기, 쓰레기 분리배거 등 학급 미화를 솔선수범함', defaultAmount: 2 },
  { id: 'h4', type: 'help', category: '우정 및 공감', text: '아프거나 슬퍼서 우울해하는 친구의 곁을 지키며 마음을 다해 격려함', defaultAmount: 2 },
  { id: 'h5', type: 'help', category: '스승 도움', text: '선생님의 교구 이동이나 수업 준비 활동을 신속하고 묵묵하게 보좌함', defaultAmount: 3 },

  // 발전점수 Presets (Development)
  { id: 'd1', type: 'development', category: '자기주도 습관', text: '수업 준비 및 개인 배움 기록장 작성을 제때 챙기는 독립적 발전을 보임', defaultAmount: 1 },
  { id: 'd2', type: 'development', category: '도전 정신', text: '어렵고 복잡한 실습이나 탐구 문제에 포기하지 않고 훌륭한 끈기로 재도전함', defaultAmount: 2 },
  { id: 'd3', type: 'development', category: '상향식 참여', text: '소극적인 성향을 극복하고 이전보다 더 큰 용기를 내어 수업 중 당당히 발표함', defaultAmount: 2 },
  { id: 'd4', type: 'development', category: '습관 및 성장', text: '지각이나 잡담, 산만함 등의 버릇을 교정하기 위해 끊임없이 의지적으로 성장함', defaultAmount: 3 },
  { id: 'd5', type: 'development', category: '집중적 향상', text: '학습 태도가 눈에 띄게 차분해졌으며, 약속 시간을 지키기 위해 성의를 나타냄', defaultAmount: 3 },
];

export const STUDENT_EMOJIS = [
  '🐶', '🦊', '🐱', '🦁', '🐻', '🐼', '🐨', '🐸', '🐯', '🐰',
  '🐵', '🐥', '🦕', '🦉', '🦆', '🦖', '🦄', '🐝', '🦁', '🐙'
];

export const INITIAL_STUDENTS: Student[] = [
  { id: 's-1', name: '김시우', number: 1, avatar: '🐶', praisePoints: 12, helpPoints: 8, developmentPoints: 5, notes: '다정학 학습 친구이며 체육 부장을 담당하고 있음.' },
  { id: 's-2', name: '이서연', number: 2, avatar: '🐱', praisePoints: 15, helpPoints: 14, developmentPoints: 8, notes: '조용하지만 학급 봉사에 언제나 1순위로 참여.' },
  { id: 's-3', name: '박민준', number: 3, avatar: '🐯', praisePoints: 6, helpPoints: 4, developmentPoints: 12, notes: '최근 수업 집중력이 탁월해져 큰 성장을 보이는 중.' },
  { id: 's-4', name: '최지우', number: 4, avatar: '🐶', praisePoints: 9, helpPoints: 11, developmentPoints: 6, notes: '그리기와 학급 환경 미화에 소질이 풍부함.' },
  { id: 's-5', name: '정예준', number: 5, avatar: '🦊', praisePoints: 10, helpPoints: 6, developmentPoints: 9, notes: '수학 놀이 시간 또래 멘토로 우수한 리더십 발휘.' },
  { id: 's-6', name: '윤아린', number: 6, avatar: '🐰', praisePoints: 14, helpPoints: 10, developmentPoints: 4, notes: '글쓰기 솜씨가 우수하고 항상 자리를 청결히 유지.' },
  { id: 's-7', name: '강도현', number: 7, avatar: '🦁', praisePoints: 7, helpPoints: 12, developmentPoints: 10, notes: '친구들이 실수를 해도 화내지 않고 너그럽게 포용함.' },
  { id: 's-8', name: '한지민', number: 8, avatar: '🐼', praisePoints: 11, helpPoints: 7, developmentPoints: 7, notes: '책읽기를 좋아하고 독서 전파 활동에 관심이 높음.' },
  { id: 's-9', name: '조우진', number: 9, avatar: '🐨', praisePoints: 5, helpPoints: 5, developmentPoints: 11, notes: '행동이 느렸으나 시각 약속 미션을 최근 완벽히 이행.' },
  { id: 's-10', name: '신서아', number: 10, avatar: '🐥', praisePoints: 13, helpPoints: 9, developmentPoints: 5, notes: '매끄럽고 공감어린 화법으로 교우 관계의 중재자 역할.' }
];

export const INITIAL_LOGS: PointLog[] = [
  {
    id: 'log-1',
    studentId: 's-1',
    studentName: '김시우',
    type: 'praise',
    amount: 2,
    category: '정직 및 정돈',
    reason: '체육 활동이 끝난 후 뒹굴던 교구를 모두가 가버린 운동장에서 혼자 묵묵하게 바구니에 담아 정돈함',
    timestamp: '2026-05-20T02:15:00Z'
  },
  {
    id: 'log-2',
    studentId: 's-2',
    studentName: '이서연',
    type: 'help',
    amount: 3,
    category: '스승 도움',
    reason: '매 쉬는 시간 궂은일도 아랑곳않고 교실 칠판 뒤편 가루를 정리하고, 아침 물걸레질을 도맡아서 수행함',
    timestamp: '2026-05-21T00:30:00Z'
  },
  {
    id: 'log-3',
    studentId: 's-3',
    studentName: '박민준',
    type: 'development',
    amount: 3,
    category: '습관 및 성장',
    reason: '평소 지각이 잦아 고민이었으나 스스로 칭찬 달력을 제작하고, 이번 주 최초로 주 5일 완전 등교에 보람차게 성공함',
    timestamp: '2026-05-22T00:10:00Z'
  },
  {
    id: 'log-4',
    studentId: 's-4',
    studentName: '최지우',
    type: 'help',
    amount: 2,
    category: '또래 배려',
    reason: '다리를 다쳐 깁스한 짝꿍 도현이가 급식식에 갈 때 손을 잡아주며 가방을 대신 들어다 주는 온정을 보임',
    timestamp: '2026-05-22T03:40:00Z'
  },
  {
    id: 'log-5',
    studentId: 's-7',
    studentName: '강도현',
    type: 'development',
    amount: 2,
    category: '상향식 참여',
    reason: '수업 시간 친구들 앞에서 발표하는 데에 부끄러움이 컸으나 적극적으로 손을 들어 수학 풀이 전 과정을 큰 성량으로 끝까지 발표함',
    timestamp: '2026-05-23T05:20:00Z'
  },
  {
    id: 'log-6',
    studentId: 's-6',
    studentName: '윤아린',
    type: 'praise',
    amount: 3,
    category: '보람 및 준법',
    reason: '학교 복도에서 쓰레기 줍기 챌린지를 스스로 개설해 동참하는 등 솔선수범의 환경 사랑을 정석으로 정립함',
    timestamp: '2026-05-23T06:55:00Z'
  }
];
