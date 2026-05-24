import React, { useState, useEffect } from 'react';
import { Student, PointLog, PointType } from './types';
import { INITIAL_STUDENTS, INITIAL_LOGS } from './data';
import StatsDashboard from './components/StatsDashboard';
import PointAwardForm from './components/PointAwardForm';
import StudentList from './components/StudentList';
import StudentDetailModal from './components/StudentDetailModal';
import WheelOfPraise from './components/WheelOfPraise';
import { 
  Sparkles, Heart, Award, Users, PlusCircle, Gamepad2, 
  Trash2, Download, Upload, RefreshCw, LogOut, CheckCircle
} from 'lucide-react';

export default function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [logs, setLogs] = useState<PointLog[]>([]);
  const [selectedTab, setSelectedTab] = useState<'dashboard' | 'directory' | 'award' | 'wheel'>('dashboard');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize data from backend database
  useEffect(() => {
    fetch('/api/database')
      .then(res => {
        if (!res.ok) throw new Error('데이터베이스 로드 실패');
        return res.json();
      })
      .then(data => {
        setStudents(data.students || []);
        setLogs(data.logs || []);
        setIsLoading(false);
      })
      .catch(err => {
        console.error(err);
        setIsLoading(false);
        triggerToast('서버 데이터베이스 로드 중 오류가 발생했습니다.');
      });
  }, []);

  // Toast notifier
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Award points handler (supporting bulk selections)
  const handleAwardPoints = async (
    studentIds: string[], 
    type: PointType, 
    category: string, 
    reason: string, 
    amount: number
  ) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/database/award', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentIds, type, category, reason, amount })
      });
      if (!res.ok) throw new Error('가점 저장 실패');
      const data = await res.json();
      setStudents(data.students);
      setLogs(data.logs);
      triggerToast('성장 포인트 기록이 성공적으로 완료되었습니다.');
    } catch (err) {
      console.error(err);
      triggerToast('점수 등록 도중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  // Quick single assessment award
  const handleQuickAward = (studentId: string, type: 'praise' | 'help' | 'development', amount: number) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    let category = '';
    let reason = '';

    if (type === 'praise') {
      category = '기본 인성 정돈';
      reason = '학급의 청결 규율을 준수하고 기물 청소에 성실히 응모함 (퀵 가점)';
    } else if (type === 'help') {
      category = '교우 협동';
      reason = '또래 조원의 학습을 보좌하고 궂은 역할을 맡아가며 지원함 (퀵 가점)';
    } else {
      category = '과정 성찰';
      reason = '의지적 지각 완화 및 적극적인 수업 청강 자세를 보여줌 (퀵 가점)';
    }

    handleAwardPoints([studentId], type, category, reason, amount);
  };

  // Quick single award from wheel/random generator too (flexible interface)
  const handleAwardQuickPointFromWheel = (studentId: string, type: 'praise' | 'help' | 'development', amount: number, reason: string) => {
    const category = type === 'praise' ? '우정 행동 칭찬' : type === 'help' ? '또래 우정 협동' : '발전적 용기성장';
    handleAwardPoints([studentId], type, category, reason, amount);
  };

  // Add new student
  const handleAddStudent = async (name: string, number: number, avatar: string, notes?: string) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, number, avatar, notes })
      });
      if (!res.ok) throw new Error('학생 추가 실패');
      const data = await res.json();
      setStudents(data.students);
      setLogs(data.logs);
      triggerToast(`[${number}번 ${name}] 어린이가 서버에 완벽하게 등록되었습니다!`);
    } catch (err) {
      console.error(err);
      triggerToast('학생 정보 등록 도중 예기치 못한 실패가 나타났습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  // Update student profile (avatar, notes etc.)
  const handleUpdateStudent = async (updatedStudent: Student) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/students/${updatedStudent.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedStudent)
      });
      if (!res.ok) throw new Error('학생 수정 실패');
      const data = await res.json();
      setStudents(data.students);
      setLogs(data.logs);
      triggerToast('어린이의 정보가 성공적으로 변경되었습니다.');
    } catch (err) {
      console.error(err);
      triggerToast('학생 수정 중 오류 발생');
    } finally {
      setIsLoading(false);
    }
  };

  // Delete student registry
  const handleDeleteStudent = async (studentId: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/students/${studentId}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('학생 삭제 실패');
      const data = await res.json();
      setStudents(data.students);
      setLogs(data.logs);
      triggerToast('해당 학생 정보 및 누적된 점수 내역이 데이터베이스에서 완전히 삭제되었습니다.');
    } catch (err) {
      console.error(err);
      triggerToast('학생 정보 삭제 가동 실패.');
    } finally {
      setIsLoading(false);
    }
  };

  // Delete point log (accidental score correction)
  const handleDeleteLog = async (logId: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/logs/${logId}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('로그 삭제 실패');
      const data = await res.json();
      setStudents(data.students);
      setLogs(data.logs);
      triggerToast('선택 가점 내역이 성공적으로 취소 회수 처리되었습니다.');
    } catch (err) {
      console.error(err);
      triggerToast('가점 내역 취소 실패.');
    } finally {
      setIsLoading(false);
    }
  };

  // Download Class JSON backup
  const handleDownloadBackup = () => {
    const payload = {
      students,
      logs,
      backupDate: new Date().toISOString(),
      schoolYear: '2026학년도 1학기'
    };
    
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `학급성장포인트_백업_${new Date().toISOString().slice(0,10)}.json`;
    link.click();
    triggerToast('현재 학급 포트폴리오 백업파일(JSON)이 컴퓨터에 저장되었습니다.');
  };

  // Upload Class JSON backup
  const handleUploadBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const payload = JSON.parse(event.target?.result as string);
        if (payload.students && payload.logs) {
          setIsLoading(true);
          const res = await fetch('/api/database/restore', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ students: payload.students, logs: payload.logs })
          });
          if (!res.ok) throw new Error('서버 복원 실패');
          const data = await res.json();
          setStudents(data.students);
          setLogs(data.logs);
          triggerToast('업로드된 파일 데이터로 학급 전체가 성공적으로 복원되었습니다!');
        } else {
          alert('무효한 백업 구조 파일입니다. 올바른 상벌점 백업 파일을 업로드해 주세요.');
        }
      } catch (err) {
        alert('JSON 복원 데이터 서버 동기화에 실패했습니다.');
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsText(file);
  };

  // Clear all database / Seed Default classroom
  const handleResetToDefault = async () => {
    if (confirm('모든 학생 기록 및 가점 시간선을 소멸시키고, 본래의 10명 이샘플 학급으로 초기 설정을 구동할까요?')) {
      setIsLoading(true);
      try {
        const res = await fetch('/api/database/reset', { method: 'POST' });
        if (!res.ok) throw new Error('리셋 실패');
        const data = await res.json();
        setStudents(data.students);
        setLogs(data.logs);
        triggerToast('학급 전체가 이샘플 데이터로 새롭게 재지정되었습니다!');
      } catch (err) {
        console.error(err);
        triggerToast('학급 전체 데이터 리셋 실패.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const activeStudent = students.find(s => s.id === selectedStudentId);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-16 font-sans">
      {/* Header Banner */}
      <header className="bg-slate-850 text-white border-b border-slate-700 shadow-sm sticky top-0 z-40 select-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-amber-500 rounded-2xl block text-2xl font-bold text-slate-900 shadow-sm leading-none">
              🎓
            </span>
            <div>
              <h1 className="text-sm font-black tracking-tight flex flex-wrap items-center gap-1.5 leading-none">
                학급 칭찬·도움·발전 점수 관리기
                <span className="text-[10px] bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded-sm font-semibold">2026학년도</span>
                <span className="text-[9px] bg-emerald-500 text-white px-1.5 py-0.5 rounded-sm font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                  실시간 서버 데이터베이스 연동됨
                </span>
                {isLoading && (
                  <span className="text-[9px] bg-sky-500 text-white px-1.5 py-0.5 rounded-sm font-bold animate-pulse">
                    동기화중...
                  </span>
                )}
              </h1>
              <p className="text-[10px] text-slate-300 font-medium mt-1">
                학교 현장에서 어린이의 온정 인성과 성찰 성장을 기록하고 Gemini AI 성장 편지를 출력하는 교육 전담용 SaaS
              </p>
            </div>
          </div>

          {/* Backup administrative action buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={handleDownloadBackup}
              className="px-2.5 py-1.5 border border-slate-600 hover:bg-slate-700 text-[11px] rounded-lg font-bold flex items-center gap-1.5 transition text-slate-200"
              title="백업 데이터 파일로 다운로드"
            >
              <Download className="h-3.5 w-3.5" />
              자료 다운로드
            </button>
            
            <label className="px-2.5 py-1.5 border border-slate-600 hover:bg-slate-700 text-[11px] rounded-lg font-bold flex items-center gap-1.5 cursor-pointer transition text-slate-200" title="백업자료 복원하기">
              <Upload className="h-3.5 w-3.5" />
              자료 업로드
              <input 
                type="file" 
                accept=".json" 
                onChange={handleUploadBackup} 
                className="hidden" 
              />
            </label>

            <button
              onClick={handleResetToDefault}
              className="px-2.5 py-1.5 border border-amber-500 hover:bg-amber-500/10 text-[11px] rounded-lg font-bold flex items-center gap-1.5 text-amber-400 transition"
              title="데이터 초기화"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              샘플학급 복구
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Toast Notifier popup box */}
        {toastMessage && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex gap-3 items-center text-xs text-emerald-900 shadow-xs animate-fade-in select-none">
            <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
            <span className="font-extrabold">{toastMessage}</span>
          </div>
        )}

        {/* Global tab Switch buttons */}
        <div className="flex border border-slate-200 bg-white rounded-2xl p-1 select-none shadow-3xs max-w-fit">
          <button
            onClick={() => setSelectedTab('dashboard')}
            className={`py-2 px-4 rounded-xl text-xs font-bold leading-none flex items-center gap-1.5 transition ${
              selectedTab === 'dashboard'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="h-4 w-4" />
            학급 통계판
          </button>
          
          <button
            onClick={() => setSelectedTab('directory')}
            className={`py-2 px-4 rounded-xl text-xs font-bold leading-none flex items-center gap-1.5 transition ${
              selectedTab === 'directory'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="h-4 w-4 text-amber-550" />
            어린이 출석부
          </button>

          <button
            onClick={() => setSelectedTab('award')}
            className={`py-2 px-4 rounded-xl text-xs font-bold leading-none flex items-center gap-1.5 transition ${
              selectedTab === 'award'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <PlusCircle className="h-4 w-4 text-emerald-500" />
            점수 정성 부여
          </button>

          <button
            onClick={() => setSelectedTab('wheel')}
            className={`py-2 px-4 rounded-xl text-xs font-bold leading-none flex items-center gap-1.5 transition ${
              selectedTab === 'wheel'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Gamepad2 className="h-4 w-4 text-indigo-500" />
            무작위 칭찬 마니또
          </button>
        </div>

        {/* Switch Render according to selected tab */}
        <div className="min-h-[400px]">
          {selectedTab === 'dashboard' && (
            <StatsDashboard students={students} logs={logs} />
          )}

          {selectedTab === 'directory' && (
            <StudentList 
              students={students} 
              onSelectStudent={setSelectedStudentId}
              onAddStudent={handleAddStudent}
              onQuickAward={handleQuickAward}
            />
          )}

          {selectedTab === 'award' && (
            <PointAwardForm 
              students={students}
              onAwardPoints={handleAwardPoints}
              onSuccessMessage={triggerToast}
            />
          )}

          {selectedTab === 'wheel' && (
            <WheelOfPraise 
              students={students}
              onAwardQuickPoint={handleAwardQuickPointFromWheel}
            />
          )}
        </div>
      </main>

      {/* Detail Slideover Modal */}
      {activeStudent && (
        <StudentDetailModal
          student={activeStudent}
          logs={logs}
          onClose={() => setSelectedStudentId(null)}
          onUpdateStudent={handleUpdateStudent}
          onDeleteStudent={handleDeleteStudent}
          onDeleteLog={handleDeleteLog}
        />
      )}
    </div>
  );
}
