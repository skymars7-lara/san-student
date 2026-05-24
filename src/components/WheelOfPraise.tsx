import { useState, useEffect } from 'react';
import { Student } from '../types';
import { Star, Wand2, Trophy, HelpCircle, Gift } from 'lucide-react';

interface WheelOfPraiseProps {
  students: Student[];
  onAwardQuickPoint: (studentId: string, type: 'praise' | 'help' | 'development', amount: number, reason: string) => void;
}

const MISSIONS = [
  { item: '짝꿍의 책상 위 먼지 청소해 주기', type: 'help' },
  { item: '교실 뒷문 쓰레기통 주변 정돈 주도하기', type: 'help' },
  { item: '앞서가는 친구에게 고마운 말 1회 속삭이기', type: 'praise' },
  { item: '선생님의 다음 교구 운반 묵묵히 지원하기', type: 'help' },
  { item: '조용히 책 읽기 시작해 긍정적 배움 물결 전파하기', type: 'development' },
  { item: '쉬는 시간 뒤편 운동 도구 통 깔끔히 정렬해 주기', type: 'help' },
  { item: '소외되어 혼자 노는 친구에게 다가가 손 잡아주기', type: 'help' },
  { item: '오늘 하루 바른 목소리로 선생님과 대답하기', type: 'praise' }
];

export default function WheelOfPraise({ students, onAwardQuickPoint }: WheelOfPraiseProps) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedMission, setSelectedMission] = useState<string>('');
  const [activeSegmentIndex, setActiveSegmentIndex] = useState(0);

  // Segment cycle effect in UI during active spinning
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSpinning && students.length > 0) {
      interval = setInterval(() => {
        const randIndex = Math.floor(Math.random() * students.length);
        setActiveSegmentIndex(randIndex);
      }, 90);
    }
    return () => clearInterval(interval);
  }, [isSpinning, students]);

  const spinWheel = () => {
    if (students.length === 0 || isSpinning) return;
    
    setIsSpinning(true);
    setSelectedStudent(null);
    setSelectedMission('');

    // Spin for 1.8 seconds, then choose
    setTimeout(() => {
      const studentIndex = Math.floor(Math.random() * students.length);
      const missionIndex = Math.floor(Math.random() * MISSIONS.length);
      
      setSelectedStudent(students[studentIndex]);
      setSelectedMission(MISSIONS[missionIndex].item);
      setIsSpinning(false);
    }, 1800);
  };

  const handleApplyMission = () => {
    if (!selectedStudent || !selectedMission) return;
    
    // Find matching point type or fallback to help
    const missionObj = MISSIONS.find(m => m.item === selectedMission) || { type: 'help' };
    const ptType = missionObj.type as 'praise' | 'help' | 'development';
    const noun = ptType === 'praise' ? '칭찬' : ptType === 'help' ? '도움' : '발전';
    
    onAwardQuickPoint(
      selectedStudent.id,
      ptType,
      2, // Giving +2 for class event
      `[우정 학급 미션] ${selectedMission} 미션을 훌륭하게 완수함`
    );
    
    alert(`[${selectedStudent.name}] 학생에게 성실 챌린지 주관 가점(+2 도움/칭찬)이 완전히 처리되었습니다!`);
    
    // Reset state
    setSelectedStudent(null);
    setSelectedMission('');
  };

  return (
    <div id="wheel-of-praise" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row gap-6 items-center">
      {/* Visual Wheel Board (Circle Box with animation segment) */}
      <div className="w-[240px] h-[240px] rounded-full bg-slate-50 border-4 border-slate-100 flex items-center justify-center relative shadow-inner overflow-hidden shrink-0 select-none">
        
        {/* Center Button and Indicator */}
        <div className="w-24 h-24 rounded-full bg-slate-800 text-white flex flex-col items-center justify-center shadow-md border-4 border-white z-10 text-center">
          <Wand2 className={`h-5 w-5 ${isSpinning ? 'animate-bounce text-amber-400' : 'text-slate-350'}`} />
          <button
            type="button"
            onClick={spinWheel}
            disabled={isSpinning || students.length === 0}
            className="text-[11px] font-black tracking-tighter uppercase focus:outline-hidden hover:text-amber-300 mt-1"
          >
            {isSpinning ? '추첨중...' : '마니또 추점'}
          </button>
        </div>

        {/* Segments Indicator names */}
        {students.length > 0 && (
          <div className="absolute inset-0 flex items-center justify-center p-3">
            <span className="text-xl font-bold text-slate-700/80">
              {isSpinning 
                ? students[activeSegmentIndex].name 
                : selectedStudent 
                ? selectedStudent.name 
                : '🍀'
              }
            </span>
          </div>
        )}

        {/* Diagonal border aesthetic spokes */}
        <div className="absolute inset-0 border-r border-slate-200/50 rotate-45 select-none pointer-events-none" />
        <div className="absolute inset-0 border-r border-slate-200/50 -rotate-45 select-none pointer-events-none" />
        <div id="revolving-border" className={`absolute inset-0 border-2 border-dashed border-amber-300 rounded-full ${isSpinning ? 'animate-spin' : ''}`} style={{ animationDuration: '3s' }} />
      </div>

      {/* Control Actions / Explanations card */}
      <div className="flex-1 space-y-4 text-center md:text-left">
        <div>
          <span className="text-[10px] bg-slate-150 text-slate-800 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">교정 친근감 제고 시스템</span>
          <h3 className="text-sm font-semibold text-slate-800 mt-2">오늘의 상시 우정 미선 / 마니또 대행기</h3>
          <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
            모든 학생이 이타적 칭찬과 도움의 촉발 기회를 얻도록 돕는 무작위 이벤트입니다. 선정된 마니또가 교우 우정 미션을 수행하면 상장이 배가됩니다!
          </p>
        </div>

        {/* Draw Outcome Sheet */}
        {selectedStudent && (
          <div className="bg-amber-50/40 border border-amber-100 rounded-xl p-4 space-y-3 animate-fade-in">
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-amber-500 fill-amber-300" />
              <p className="text-xs font-bold text-slate-800">
                주인공 지목: <span className="text-amber-800">{selectedStudent.number}번 {selectedStudent.name}</span>
              </p>
            </div>
            
            <div className="border-t border-dashed border-amber-200 pt-2 text-xs font-medium text-slate-600 flex items-center gap-2">
              <Gift className="h-4 w-4 text-emerald-500" />
              <span>우정 챌린지 미션: <strong>{selectedMission}</strong></span>
            </div>

            <button
              onClick={handleApplyMission}
              className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs rounded-lg transition"
            >
              친구 미션 완수 확인 및 성실 가점 (+2) 저장하기
            </button>
          </div>
        )}

        {students.length === 0 && (
          <p className="text-xs text-slate-400 italic">출석부 데이터베이스가 비어있어 추첨기를 가동할 수 없습니다.</p>
        )}
      </div>
    </div>
  );
}
