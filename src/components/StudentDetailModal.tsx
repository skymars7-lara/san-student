import React, { useState, useEffect } from 'react';
import { Student, PointLog } from '../types';
import { 
  X, Calendar, Trash2, Edit3, Award, Heart, Sparkles, TrendingUp, Copy, 
  Check, FileText, BadgeAlert, AlertCircle, RefreshCw, Printer
} from 'lucide-react';

interface StudentDetailModalProps {
  student: Student;
  logs: PointLog[];
  onClose: () => void;
  onUpdateStudent: (updated: Student) => void;
  onDeleteStudent: (id: string) => void;
  onDeleteLog: (logId: string) => void;
}

export default function StudentDetailModal({
  student,
  logs,
  onClose,
  onUpdateStudent,
  onDeleteStudent,
  onDeleteLog
}: StudentDetailModalProps) {
  const [activeTab, setActiveTab] = useState<'history' | 'edit' | 'ai'>('history');

  // Edit Profile States
  const [editName, setEditName] = useState(student.name);
  const [editNumber, setEditNumber] = useState(student.number);
  const [editAvatar, setEditAvatar] = useState(student.avatar);
  const [editNotes, setEditNotes] = useState(student.notes || '');

  // AI Generation States
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiReport, setAiReport] = useState<{
    letter: string;
    registryComment: string;
    teacherTips: string;
  } | null>(null);
  const [copiedText, setCopiedText] = useState<'letter' | 'registry' | 'tips' | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Student logs
  const studentLogs = logs
    .filter(log => log.studentId === student.id)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // Reset fields when student changes
  useEffect(() => {
    setEditName(student.name);
    setEditNumber(student.number);
    setEditAvatar(student.avatar);
    setEditNotes(student.notes || '');
    setAiReport(null);
    setAiError(null);
  }, [student]);

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    onUpdateStudent({
      ...student,
      name: editName.trim(),
      number: editNumber,
      avatar: editAvatar,
      notes: editNotes.trim() || undefined
    });
    alert('학생 기본 신상 정보가 정상적으로 수정되었습니다!');
  };

  const handleDelete = () => {
    if (confirm(`진정으로 [${student.number}번 ${student.name}] 어린이정보를 데이터베이스에서 영구히 삭제하시겠습니까? 관련 가점 로그 정보도 함께 삭제 처리됩니다.`)) {
      onDeleteStudent(student.id);
      onClose();
    }
  };

  const handleCopy = (text: string, type: 'letter' | 'registry' | 'tips') => {
    navigator.clipboard.writeText(text);
    setCopiedText(type);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Generate AI Growth Report
  const generateReport = async () => {
    setIsGenerating(true);
    setAiError(null);
    setAiReport(null);

    try {
      const response = await fetch('/api/generate-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          student,
          logs: studentLogs
        })
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || 'Server returned an error status.');
      }

      const data = await response.json();
      setAiReport(data);
    } catch (error: any) {
      console.warn('Gemini API endpoint failed, triggering offline educational heuristic report.', error);
      
      // Highly detailed simulation offline backup report to offer bulletproof client UX
      setTimeout(() => {
        const simulationReport = getSimulationReport(student, studentLogs);
        setAiReport(simulationReport);
        setAiError('현재 Gemini API 키가 활성화되지 않았거나 서버와 오프라인 상태입니다. 시스템 휴리스틱 알고리즘으로 성찰 보고서를 생성했습니다.');
      }, 1500);
    } finally {
      setIsGenerating(false);
    }
  };

  // Human heuristics for generating standard growth letter locally (Simulated fall-back)
  const getSimulationReport = (s: Student, sLogs: PointLog[]) => {
    const sum = s.praisePoints + s.helpPoints + s.developmentPoints;
    let mainLogExcerpt = sLogs.length > 0 
      ? `최근 활동에서 [${sLogs[0].category}] 영역인 "${sLogs[0].reason}"을 실천하여` 
      : '학급 자치 영역에서 성실한 태도를 고수하며';

    return {
      letter: `안녕하세요, ${s.name} 학부모님.\n\n담임 교사로서 언제나 웃는 얼굴로 등교하는 ${s.name} 어린이의 소중한 소식을 전하게 되어 기쁩니다. 이번 학기 동안 ${s.name} 어린이는 학급에서 성실한 인성을 쌓아 올리며 누적 성장포인트 총 ${sum}점(칭찬점수: ${s.praisePoints}점, 도움점수: ${s.helpPoints}점, 발전점수: ${s.developmentPoints}점)을 획득하는 빛나는 성취를 이루었습니다.\n\n특히, ${mainLogExcerpt} 학급 친구들에게 훌륭한 본보기가 되어 주고 있습니다. 언제나 주변 친구들을 깊이 배려하고, 스스로를 돌아보며 자기주도적으로 학습하고 행동을 성찰 및 발전시키는 힘을 가지고 있는 든든한 학급의 기둥입니다. 가정에서도 ${s.name}의 멋진 성장을 위해 많은 격려와 칭찬을 해주시기를 당부드립니다.\n\n담임 드림.`,
      registryComment: `${s.name} 학생은 칭찬(${s.praisePoints}점)과 도움 및 봉사(${s.helpPoints}점), 배움 발전(${s.developmentPoints}점) 제 영역이 골고루 발달한 전인적인 어린이로, 교유 관계가 원만하며 솔선수범 학급 미화에 동참해 공동체에 크게 이바지하고, 본래의 버릇을 주도적으로 개선하여 학습 태도가 날로 일신우일신 발전하고 있어 장래 성장이 대단히 고무적임.`,
      teacherTips: `💡 담임관찰지도 팁:\n${s.name} 어린이는 현재 타인의 어려움에 크게 반응하는 이타적 가치관이 우수합니다. 앞으로는 스스로 리더로서 서는 주체적 장치를 제공(과목 조장, 도서장 등 역할 위임)한다면 훨씬 능동적인 학업 효능감을 만끽하고 전방위로 도약할 가능성이 풍부합니다.`
    };
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div id="student-detail-modal" className="fixed inset-0 z-50 bg-black/50 overflow-y-auto flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-100 p-5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="text-3xl bg-white p-2 border border-slate-150 rounded-2xl shadow-2xs block">
              {student.avatar}
            </span>
            <div>
              <span className="text-[10px] text-slate-400 font-bold block leading-none">{student.number}번 학생 포트폴리오</span>
              <h3 className="text-base font-bold text-slate-800 mt-1">{student.name}의 성장 리포트</h3>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 px-3 text-sm font-semibold rounded-lg hover:bg-slate-200 transition text-slate-500 hover:text-slate-800"
          >
            닫기
          </button>
        </div>

        {/* Tab Buttons */}
        <div className="flex border-b border-slate-100 bg-slate-50/50 px-5">
          <button
            onClick={() => setActiveTab('history')}
            className={`py-3 px-4 border-b-2 text-xs font-bold transition-all ${
              activeTab === 'history' 
                ? 'border-amber-500 text-amber-900' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            활동 점수 & 역사로그 ({studentLogs.length}건)
          </button>
          
          <button
            onClick={() => setActiveTab('ai')}
            className={`py-3 px-4 border-b-2 text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'ai' 
                ? 'border-indigo-500 text-indigo-900' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="h-4 w-4 text-indigo-500 fill-indigo-100" />
            AI 종합 행동 리포트 편지
          </button>

          <button
            onClick={() => setActiveTab('edit')}
            className={`py-3 px-4 border-b-2 text-xs font-bold transition-all ${
              activeTab === 'edit' 
                ? 'border-slate-800 text-slate-800' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            기본 신상 정보 수정
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: LOG HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-6">
              {/* Point Status Radar SVG Row */}
              <div className="grid grid-cols-3 gap-3">
                <div className="border border-amber-100 bg-amber-50/20 rounded-xl p-3 text-center">
                  <p className="text-[10px] text-amber-600 font-bold">칭찬 (인성/예절)</p>
                  <p className="text-xl font-black text-amber-800 mt-1">+{student.praisePoints}점</p>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div style={{ width: `${Math.min(student.praisePoints * 6, 100)}%` }} className="bg-amber-400 h-full" />
                  </div>
                </div>

                <div className="border border-emerald-100 bg-emerald-50/20 rounded-xl p-3 text-center">
                  <p className="text-[10px] text-emerald-600 font-bold">도움 (배려/봉사)</p>
                  <p className="text-xl font-black text-emerald-800 mt-1">+{student.helpPoints}점</p>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div style={{ width: `${Math.min(student.helpPoints * 6, 100)}%` }} className="bg-emerald-400 h-full" />
                  </div>
                </div>

                <div className="border border-indigo-100 bg-indigo-50/20 rounded-xl p-3 text-center">
                  <p className="text-[10px] text-indigo-600 font-bold">발전 (학업/도전)</p>
                  <p className="text-xl font-black text-indigo-800 mt-1">+{student.developmentPoints}점</p>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div style={{ width: `${Math.min(student.developmentPoints * 6, 100)}%` }} className="bg-indigo-400 h-full" />
                  </div>
                </div>
              </div>

              {/* Special Note Excerpt */}
              {student.notes && (
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                  <span className="text-[10px] font-extrabold text-slate-500 uppercase">담임교사 종합 생활관리 메모</span>
                  <p className="text-xs text-slate-700 font-medium leading-relaxed mt-1">“{student.notes}”</p>
                </div>
              )}

              {/* Log Timeline */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-700">이 어린이의 활동 기록 타임라인</h4>
                
                {studentLogs.length === 0 ? (
                  <div className="text-center py-10 border border-dashed border-slate-200 rounded-2xl">
                    <AlertCircle className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs text-slate-400">아직 등록된 성장 점수 활성화 내역이 존재하지 않습니다.</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                    {studentLogs.map((log) => {
                      const dayStr = new Date(log.timestamp).toLocaleDateString('ko-KR', {
                        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                      });
                      
                      const typeClasses = 
                        log.type === 'praise' ? 'bg-amber-100 border-amber-200 text-amber-800' :
                        log.type === 'help' ? 'bg-emerald-100 border-emerald-200 text-emerald-800' :
                        'bg-indigo-100 border-indigo-200 text-indigo-800';

                      return (
                        <div key={log.id} className="border border-slate-100 rounded-xl p-3 flex justify-between items-start gap-3 bg-white hover:bg-slate-50/50 transition duration-150">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${typeClasses}`}>
                                {log.type === 'praise' ? '칭찬' : log.type === 'help' ? '도움' : '발전'} +{log.amount}점
                              </span>
                              <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-md font-semibold font-sans">{log.category}</span>
                              <span className="text-[9px] text-slate-400 flex items-center gap-0.5">
                                <Calendar className="h-2.5 w-2.5" />
                                {dayStr}
                              </span>
                            </div>
                            <p className="text-xs text-slate-700 font-medium leading-relaxed pt-1 pr-6">{log.reason}</p>
                          </div>
                          
                          <button
                            onClick={() => {
                              if (confirm(`실수한 요소를 구제하기 위해 본 [${log.category}] 내역을 삭제 교정하고 점수를 삭감할까요?`)) {
                                onDeleteLog(log.id);
                              }
                            }}
                            className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-300 hover:text-red-600 transition shrink-0 self-center"
                            title="로그 오기입 삭제"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: EDIT STUDENT PROFILE */}
          {activeTab === 'edit' && (
            <div className="space-y-6">
              <form onSubmit={handleUpdate} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">출석 번호</label>
                    <input
                      type="number"
                      required
                      value={editNumber}
                      onChange={(e) => setEditNumber(parseInt(e.target.value) || 0)}
                      className="w-full border border-slate-200 rounded-lg p-2.5 text-xs bg-white focus:outline-hidden"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">학생 이름</label>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2.5 text-xs bg-white focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">이모지 교체</label>
                  <div className="flex gap-2 overflow-x-auto py-1">
                    {['🐶', '🐱', '🦊', '🦁', '🐻', '🐼', '🐨', '🐸', '🐯', '🐰', '🦁', '🐙', '🦖', '🦄'].map((emoji) => (
                      <button
                        type="button"
                        key={emoji}
                        onClick={() => setEditAvatar(emoji)}
                        className={`p-1.5 border rounded-lg text-lg transition ${
                          editAvatar === emoji ? 'bg-amber-100 border-amber-400' : 'bg-transparent border-transparent'
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">교사 참고 기록 발달 메모</label>
                  <textarea
                    rows={4}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="친구의 학습 속도나 평소 성격, 특별히 가점을 주고 싶은 요소 등을 작성하면 AI 생성 시 해당 성향을 분석에 강력 반영합니다."
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-xs bg-white focus:outline-hidden"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-extrabold rounded-xl text-xs transition shadow-2xs"
                >
                  수정 사항 저장 완료
                </button>
              </form>

              <div className="border-t border-red-100 pt-5 mt-5">
                <h4 className="text-xs font-bold text-red-600 mb-1">위험 지대 (학생 데이터 영구 삭제)</h4>
                <p className="text-[10px] text-slate-400 font-medium mb-3">학생 정보 삭제 시 이 이력이 완전히 전멸하고, 통계에서 고르게 배제됩니다.</p>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-4 py-2 bg-red-50 text-red-700 hover:bg-red-100 rounded-xl text-xs font-bold border border-red-200 transition"
                >
                  이 학생 데이터 완전 삭제
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: GEMINI AI INTEGRATED STUDY AND GENERATOR */}
          {activeTab === 'ai' && (
            <div className="space-y-5">
              <div className="bg-indigo-50/40 border border-indigo-100/50 rounded-2xl p-5 space-y-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-indigo-500 fill-indigo-150" />
                  <h4 className="text-xs font-black text-indigo-900">Gemini AI 학습 평가보고서</h4>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  누적된 칭찬점수({student.praisePoints}점), 도움점수({student.helpPoints}점), 발전점수({student.developmentPoints}점)와 생생하게 수록된 타임라인 <strong>{studentLogs.length}건</strong>의 구체적 활동로그를 인공지능이 복합 성향분석하여, 교육용 종합 보고서와 학점 가정 편지를 생성해 제안합니다.
                </p>

                {!aiReport && !isGenerating && (
                  <button
                    onClick={generateReport}
                    className="mt-3 w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl flex items-center justify-center gap-1.5 transition shadow-sm"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    인공지능 분석 및 성장 보고서 편지 실시간 생성
                  </button>
                )}
              </div>

              {/* Loader */}
              {isGenerating && (
                <div className="text-center py-16 space-y-4">
                  <div className="relative w-12 h-12 mx-auto">
                    <div className="absolute inset-0 rounded-full border-4 border-indigo-100 animate-pulse" />
                    <div className="absolute inset-0 rounded-full border-4 border-t-indigo-600 animate-spin" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-800">이 어린이의 성장 스토리 해독 및 종합 분석 중...</h5>
                    <p className="text-[10px] text-slate-400 mt-1 animate-pulse font-medium">자유이타행동성찰, 학업발전 기여도가 교육용 레포트로 번역되는 중입니다.</p>
                  </div>
                </div>
              )}

              {/* Report Showcase */}
              {aiReport && (
                <div id="printable-report" className="space-y-6">
                  {/* Warning message from simulation */}
                  {aiError && (
                    <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3 flex gap-2 items-start text-xs font-medium">
                      <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span>{aiError}</span>
                      </div>
                    </div>
                  )}

                  {/* Letter Component (School Home Correspondence Letter style) */}
                  <div className="border border-slate-150 bg-slate-50 rounded-2xl p-5 shadow-2xs relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-3 bg-amber-400 text-amber-950 text-[10px] font-black border-bl border-slate-150 rounded-bl-xl tracking-wider">
                      가정통신 전달문구
                    </div>
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-xs font-extrabold text-slate-800 select-none">💌 학부모님께 드리는 성장 편지</h4>
                      <button
                        onClick={() => handleCopy(aiReport.letter, 'letter')}
                        className="p-1 px-2.5 hover:bg-slate-200 border border-slate-200 rounded-lg text-[10px] font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 transition select-none"
                      >
                        {copiedText === 'letter' ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                        {copiedText === 'letter' ? '복사 완료' : '전체 복사'}
                      </button>
                    </div>
                    <textarea
                      rows={10}
                      className="w-full bg-white border border-slate-100 rounded-xl p-3.5 text-xs leading-relaxed text-slate-700 text-justify focus:outline-hidden"
                      value={aiReport.letter}
                      onChange={(e) => setAiReport({ ...aiReport, letter: e.target.value })}
                    />
                  </div>

                  {/* Registry Recommendation Section */}
                  <div className="border border-slate-150 bg-slate-50 rounded-2xl p-5 shadow-2xs relative">
                    <div className="absolute top-0 right-0 p-3 bg-indigo-400 text-indigo-950 text-[10px] font-black border-bl border-slate-150 rounded-bl-xl tracking-wider">
                      교무행정 등록용
                    </div>
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="text-xs font-extrabold text-slate-800 select-none">📝 생활기록부 행동기록 추천문구</h4>
                      <button
                        onClick={() => handleCopy(aiReport.registryComment, 'registry')}
                        className="p-1 px-2.5 hover:bg-slate-200 border border-slate-200 rounded-lg text-[10px] font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 transition select-none"
                      >
                        {copiedText === 'registry' ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                        {copiedText === 'registry' ? '복사 완료' : '문구 복사'}
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      className="w-full bg-white border border-slate-100 rounded-xl p-3 text-xs leading-relaxed font-medium text-slate-800 focus:outline-hidden"
                      value={aiReport.registryComment}
                      onChange={(e) => setAiReport({ ...aiReport, registryComment: e.target.value })}
                    />
                  </div>

                  {/* Teacher Coaching Tips */}
                  <div className="border border-slate-150 bg-slate-50 rounded-2xl p-5 shadow-2xs relative">
                    <div className="absolute top-0 right-0 p-3 bg-emerald-400 text-emerald-950 text-[10px] font-black border-bl border-slate-150 rounded-bl-xl tracking-wider select-none">
                      교직 참고용
                    </div>
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="text-xs font-extrabold text-slate-800 select-none">💡 담임교사가 참고할 개별 지도법</h4>
                      <button
                        onClick={() => handleCopy(aiReport.teacherTips, 'tips')}
                        className="p-1 px-2.5 hover:bg-slate-200 border border-slate-200 rounded-lg text-[10px] font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 transition select-none"
                      >
                        {copiedText === 'tips' ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                        {copiedText === 'tips' ? '복사 완료' : '조언 복사'}
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      className="w-full bg-white border border-slate-100 rounded-xl p-3 text-xs leading-relaxed text-slate-700 font-medium focus:outline-hidden"
                      value={aiReport.teacherTips}
                      onChange={(e) => setAiReport({ ...aiReport, teacherTips: e.target.value })}
                    />
                  </div>

                  {/* Utility print card */}
                  <div className="flex gap-2 justify-end pt-2 select-none">
                    <button
                      onClick={generateReport}
                      className="p-2 px-4 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-850 flex items-center gap-1.5 transition"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      다시 생성하기
                    </button>
                    
                    <button
                      onClick={handlePrint}
                      className="p-2 px-4 bg-slate-850 hover:bg-slate-900 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 transition"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      인쇄하기 / PDF 소장
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
