import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import fs from 'fs';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Database file paths
const STUDENTS_FILE = path.join(process.cwd(), 'database_students.json');
const LOGS_FILE = path.join(process.cwd(), 'database_logs.json');

const INITIAL_STUDENTS = [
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

const INITIAL_LOGS = [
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

function readDatabase() {
  let students = INITIAL_STUDENTS;
  let logs = INITIAL_LOGS;

  try {
    if (fs.existsSync(STUDENTS_FILE)) {
      students = JSON.parse(fs.readFileSync(STUDENTS_FILE, 'utf-8'));
    } else {
      fs.writeFileSync(STUDENTS_FILE, JSON.stringify(INITIAL_STUDENTS, null, 2), 'utf-8');
    }
  } catch (err) {
    console.error('Error reading students database file:', err);
  }

  try {
    if (fs.existsSync(LOGS_FILE)) {
      logs = JSON.parse(fs.readFileSync(LOGS_FILE, 'utf-8'));
    } else {
      fs.writeFileSync(LOGS_FILE, JSON.stringify(INITIAL_LOGS, null, 2), 'utf-8');
    }
  } catch (err) {
    console.error('Error reading logs database file:', err);
  }

  return { students, logs };
}

function writeDatabase(students: any, logs: any) {
  try {
    fs.writeFileSync(STUDENTS_FILE, JSON.stringify(students, null, 2), 'utf-8');
    fs.writeFileSync(LOGS_FILE, JSON.stringify(logs, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing database to file:', err);
  }
}

// -------------------------------------------------------------
// Database JSON REST API
// -------------------------------------------------------------

// 1. Get entire database
app.get('/api/database', (req, res) => {
  const db = readDatabase();
  res.json(db);
});

// 2. Award Points (bulk / single)
app.post('/api/database/award', (req, res) => {
  const { studentIds, type, category, reason, amount } = req.body;
  if (!studentIds || !Array.isArray(studentIds) || !type || !category || !reason || !amount) {
    return res.status(400).json({ error: 'Failing fields error: Missing parameters' });
  }

  const db = readDatabase();
  const newLogs: any[] = [];

  const updatedStudents = db.students.map((student: any) => {
    if (studentIds.includes(student.id)) {
      newLogs.push({
        id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        studentId: student.id,
        studentName: student.name,
        type,
        category,
        reason,
        amount,
        timestamp: new Date().toISOString()
      });

      return {
        ...student,
        praisePoints: type === 'praise' ? student.praisePoints + amount : student.praisePoints,
        helpPoints: type === 'help' ? student.helpPoints + amount : student.helpPoints,
        developmentPoints: type === 'development' ? student.developmentPoints + amount : student.developmentPoints,
      };
    }
    return student;
  });

  const combinedLogs = [...newLogs, ...db.logs];
  writeDatabase(updatedStudents, combinedLogs);
  res.json({ students: updatedStudents, logs: combinedLogs });
});

// 3. Register New Student
app.post('/api/students', (req, res) => {
  const { name, number, avatar, notes } = req.body;
  if (!name || !number) {
    return res.status(400).json({ error: 'Name and Roll Number are required' });
  }

  const db = readDatabase();
  const newStudent = {
    id: `s-${Date.now()}`,
    name,
    number: parseInt(number),
    avatar: avatar || '🐶',
    notes: notes || '',
    praisePoints: 0,
    helpPoints: 0,
    developmentPoints: 0
  };

  const updatedStudents = [...db.students, newStudent].sort((a: any, b: any) => a.number - b.number);
  writeDatabase(updatedStudents, db.logs);
  res.json({ students: updatedStudents, logs: db.logs });
});

// 4. Update Student Profile
app.put('/api/students/:id', (req, res) => {
  const { id } = req.params;
  const { name, number, avatar, notes } = req.body;

  const db = readDatabase();
  const updatedStudents = db.students.map((student: any) => {
    if (student.id === id) {
      return {
        ...student,
        name: name || student.name,
        number: number !== undefined ? parseInt(number) : student.number,
        avatar: avatar || student.avatar,
        notes: notes !== undefined ? notes : student.notes
      };
    }
    return student;
  });

  writeDatabase(updatedStudents, db.logs);
  res.json({ students: updatedStudents, logs: db.logs });
});

// 5. Delete Student
app.delete('/api/students/:id', (req, res) => {
  const { id } = req.params;
  const db = readDatabase();

  const updatedStudents = db.students.filter((s: any) => s.id !== id);
  const updatedLogs = db.logs.filter((log: any) => log.studentId !== id);

  writeDatabase(updatedStudents, updatedLogs);
  res.json({ students: updatedStudents, logs: updatedLogs });
});

// 6. Delete single Log history (refund/revert points)
app.delete('/api/logs/:id', (req, res) => {
  const { id } = req.params;
  const db = readDatabase();

  const targetLog = db.logs.find((log: any) => log.id === id);
  if (!targetLog) {
    return res.status(404).json({ error: 'Log transaction matching ID not found' });
  }

  const updatedStudents = db.students.map((student: any) => {
    if (student.id === targetLog.studentId) {
      return {
        ...student,
        praisePoints: targetLog.type === 'praise' ? Math.max(0, student.praisePoints - targetLog.amount) : student.praisePoints,
        helpPoints: targetLog.type === 'help' ? Math.max(0, student.helpPoints - targetLog.amount) : student.helpPoints,
        developmentPoints: targetLog.type === 'development' ? Math.max(0, student.developmentPoints - targetLog.amount) : student.developmentPoints,
      };
    }
    return student;
  });

  const updatedLogs = db.logs.filter((log: any) => log.id !== id);
  writeDatabase(updatedStudents, updatedLogs);
  res.json({ students: updatedStudents, logs: updatedLogs });
});

// 7. Core reset route to default seed
app.post('/api/database/reset', (req, res) => {
  writeDatabase(INITIAL_STUDENTS, INITIAL_LOGS);
  res.json({ students: INITIAL_STUDENTS, logs: INITIAL_LOGS });
});

// 8. Bulk restore from manual backup JSON
app.post('/api/database/restore', (req, res) => {
  const { students, logs } = req.body;
  if (!students || !logs) {
    return res.status(400).json({ error: 'Valid payload structure is required' });
  }

  writeDatabase(students, logs);
  res.json({ students, logs });
});

// Lazy-loaded Gemini client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.');
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// API Route for AI report generation
app.post('/api/generate-report', async (req, res) => {
  try {
    const { student, logs } = req.body;
    
    if (!student) {
      return res.status(400).json({ error: 'Student information is required' });
    }

    const ai = getGeminiClient();

    const formattedLogs = logs && logs.length > 0 
      ? logs.map((log: any) => `- [${log.type === 'praise' ? '칭찬' : log.type === 'help' ? '도움' : '발전'}] (${log.category}): ${log.reason} (부여점수: +${log.amount})`).join('\n')
      : '부여된 가산 로그 항목 없음 (기본 점수로 평가 필요)';

    const prompt = `
당신은 한국의 초등학교, 중학교 또는 고등학교의 사려 깊고 따뜻한 학급 담임 교사입니다.
우리 학급 학생인 "${student.name}" (번호: ${student.number}번, 성격/비고: ${student.notes || '기록 없음'}) 학생의 학급 점수 누적 내역을 기반으로 아름답고 격려가 가득한 개별 성장 리포트를 만들어 주세요.

[학생의 핵심 점수 현황]
- 칭찬점수: ${student.praisePoints}점 (다정함, 올바른 언어생활, 청결, 예의바름 등)
- 도움점수: ${student.helpPoints}점 (교우 배려, 스승 돕기, 교실 미화, 봉사정신 등)
- 발전점수: ${student.developmentPoints}점 (자기주도성적인 학습태도, 습관 고치기 의지, 발표력 및 배움 향상 등)

[최근 수행 및 가점 사유 타임라인]
${formattedLogs}

위의 데이터를 종합하여 학생의 학습 태도, 공동체 봉사, 도덕성과 성장 가능성을 조명하는 맞춤 레포트를 JSON 형식으로 생성하십시오.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: `당신은 학생들의 자긍심을 높이고, 강점은 강화하며, 약점은 극복하도록 지원하는 유능하고 눈부신 교육가입니다.
말투는 부모님 및 학생 모두에게 깊은 울림을 주기 위해 대단히 부드럽고 다정한 존댓말(해요체)을 사용하고, 교육청/생활기록부 용어는 객관적이고 담담하며 긍정적인 문조(-음, -함 종결어미)로 일치시켜야 합니다.
반드시 제공된 responseSchema JSON 형식에 완전히 정조합된 결과를 반환하십시오. 절대 JSON 텍스트 바깥에 무관한 백틱 마크나 주석, 서론/결론을 적지 마십시오.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            letter: { 
              type: Type.STRING, 
              description: '학부모님과 학생에게 보내는 따뜻하고 감성적인 성장 격려의 편지 (존댓말)' 
            },
            registryComment: { 
              type: Type.STRING, 
              description: '학교 생활기록부의 "행동특성 및 종합의견" 란에 기입하기 완벽한 인성 및 자발적 성장 지향적인 요약 구절 (-함 형식, 130자 수준)' 
            },
            teacherTips: { 
              type: Type.STRING, 
              description: '선생님이 학교 현장에서 이 학생을 앞으로 더 칭찬하거나 발돋움시키기 위해 주의 깊게 관찰하고 지도해주어야 할 코칭 팁 (한글자 한글자 소중한 조언)' 
            }
          },
          required: ['letter', 'registryComment', 'teacherTips']
        }
      }
    });

    const resultText = response.text || '{}';
    const parsedResult = JSON.parse(resultText.trim());
    return res.json(parsedResult);
  } catch (error: any) {
    console.error('Error generating AI Growth Report:', error);
    return res.status(500).json({ 
      error: error.message || 'Gemini API call failed',
      details: 'Check if your Gemini API key is active or if there are any formatting errors.' 
    });
  }
});

// Setup Vite Development Server or Serve Compiled Static Assets
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite middleware mounted for development.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Serving production static assets.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

startServer();
