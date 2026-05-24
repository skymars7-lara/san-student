import React, { useState, useMemo } from 'react';
import { Student, PointType, PresetReason } from '../types';
import { PRESET_REASONS } from '../data';
import { Check, Flame, Award, Heart, HelpCircle, Save, X, RotateCcw } from 'lucide-react';

interface PointAwardFormProps {
  students: Student[];
  onAwardPoints: (studentIds: string[], type: PointType, category: string, reason: string, amount: number) => void;
  onSuccessMessage: (msg: string) => void;
}

export default function PointAwardForm({ students, onAwardPoints, onSuccessMessage }: PointAwardFormProps) {
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [activeType, setActiveType] = useState<PointType>('praise');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('');
  const [customCategory, setCustomCategory] = useState<string>('');
  const [customReason, setCustomReason] = useState<string>('');
  const [customAmount, setCustomAmount] = useState<number>(1);
  const [useCustomValue, setUseCustomValue] = useState<boolean>(false);

  // Filter preset reasons based on active type
  const filteredPresets = useMemo(() => {
    return PRESET_REASONS.filter(preset => preset.type === activeType);
  }, [activeType]);

  // Handle Preset Click
  const handlePresetSelect = (preset: PresetReason) => {
    setSelectedPresetId(preset.id);
    setCustomCategory(preset.category);
    setCustomReason(preset.text);
    setCustomAmount(preset.defaultAmount);
    setUseCustomValue(false);
  };

  // Toggle student selection
  const handleToggleStudent = (id: string) => {
    setSelectedStudentIds(prev => 
      prev.includes(id) ? prev.filter(sId => sId !== id) : [...prev, id]
    );
  };

  // Select all or Clear all
  const handleSelectAll = () => {
    setSelectedStudentIds(students.map(s => s.id));
  };

  const handleClearAll = () => {
    setSelectedStudentIds([]);
  };

  // Preset quick amount click
  const handleAmountClick = (num: number) => {
    setCustomAmount(num);
    setUseCustomValue(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedStudentIds.length === 0) {
      alert('최소 한 명 이상의 학생을 선임해 주십시오.');
      return;
    }
    if (!customReason.trim()) {
      alert('점수를 부여하는 구체적인 행동 사유를 적어주거나 프리셋을 고르십시오.');
      return;
    }

    const finalCategory = customCategory.trim() || (activeType === 'praise' ? '칭찬 생활' : activeType === 'help' ? '또래 봉사' : '과정 발전');
    onAwardPoints(selectedStudentIds, activeType, finalCategory, customReason, customAmount);

    const noun = activeType === 'praise' ? '칭찬' : activeType === 'help' ? '도움' : '발전';
    onSuccessMessage(`${selectedStudentIds.length}명의 학생들에게 [${noun}점수 +${customAmount}] 부여가 온전히 저장되었습니다!`);

    // Reset Form partially to allow next inputs
    setSelectedStudentIds([]);
    setCustomReason('');
    setCustomCategory('');
    setSelectedPresetId('');
    setCustomAmount(1);
    setUseCustomValue(false);
  };

  return (
    <form id="point-award-form" onSubmit={handleSubmit} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-slate-800">새 성장점수 부여하기</h3>
        <p className="text-xs text-slate-500 font-medium">칭찬, 도움, 그리고 자기주도 성장을 보인 학생들에게 가점을 손쉽게 처치합니다.</p>
      </div>

      {/* 1. Student Selection Board */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="text-xs font-bold text-slate-700">대상 학생 지정 ({selectedStudentIds.length}명 선택됨)</label>
          <div className="space-x-1">
            <button 
              type="button" 
              onClick={handleSelectAll}
              className="text-[10px] px-2 py-1 border border-slate-200 hover:bg-slate-50 rounded-md font-medium text-slate-600 transition"
            >
              전체 선택
            </button>
            <button 
              type="button" 
              onClick={handleClearAll}
              className="text-[10px] px-2 py-1 border border-slate-200 hover:bg-slate-50 rounded-md font-medium text-slate-600 transition"
            >
              비우기
            </button>
          </div>
        </div>

        <div className="border border-slate-100 rounded-xl p-3 bg-slate-50/50 max-h-[160px] overflow-y-auto grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2">
          {students.map((student) => {
            const isSelected = selectedStudentIds.includes(student.id);
            return (
              <button
                type="button"
                key={student.id}
                onClick={() => handleToggleStudent(student.id)}
                className={`p-2 rounded-lg flex items-center gap-2 border text-left transition ${
                  isSelected 
                    ? 'bg-amber-500/10 border-amber-400 font-semibold text-amber-900' 
                    : 'bg-white border-slate-100 hover:border-slate-200 text-slate-700'
                }`}
              >
                <span className="text-sm">{student.avatar}</span>
                <span className="text-xs truncate">{student.number}번 {student.name}</span>
                {isSelected && <Check className="h-3.5 w-3.5 ml-auto text-amber-600 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Point Type tab selector */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-700">성장 영역 (성격 결정)</label>
        <div className="grid grid-cols-3 gap-2">
          {/* Praise */}
          <button
            type="button"
            onClick={() => { setActiveType('praise'); setSelectedPresetId(''); setCustomReason(''); setCustomCategory(''); }}
            className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition ${
              activeType === 'praise'
                ? 'bg-amber-50 border-amber-300 text-amber-800 font-bold shadow-2xs'
                : 'bg-white border-slate-100 hover:bg-slate-50 text-slate-500'
            }`}
          >
            <Flame className="h-4 w-4 text-amber-500" />
            <span className="text-xs">칭찬점수</span>
          </button>

          {/* Help */}
          <button
            type="button"
            onClick={() => { setActiveType('help'); setSelectedPresetId(''); setCustomReason(''); setCustomCategory(''); }}
            className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition ${
              activeType === 'help'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold shadow-2xs'
                : 'bg-white border-slate-100 hover:bg-slate-50 text-slate-500'
            }`}
          >
            <Heart className="h-4 w-4 text-emerald-500" />
            <span className="text-xs">도움점수</span>
          </button>

          {/* Development */}
          <button
            type="button"
            onClick={() => { setActiveType('development'); setSelectedPresetId(''); setCustomReason(''); setCustomCategory(''); }}
            className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition ${
              activeType === 'development'
                ? 'bg-indigo-50 border-indigo-300 text-indigo-800 font-bold shadow-2xs'
                : 'bg-white border-slate-100 hover:bg-slate-50 text-slate-500'
            }`}
          >
            <Award className="h-4 w-4 text-indigo-500" />
            <span className="text-xs font-sans">발전점수</span>
          </button>
        </div>
      </div>

      {/* 3. Preset Reasons list */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-700">학교 모범행동 규정 선택 (권장 프리셋)</label>
        <div className="space-y-1.5 max-h-[180px] overflow-y-auto">
          {filteredPresets.map((preset) => (
            <button
              type="button"
              key={preset.id}
              onClick={() => handlePresetSelect(preset)}
              className={`w-full text-left p-2.5 rounded-lg border text-xs flex justify-between items-center transition ${
                selectedPresetId === preset.id
                  ? 'bg-slate-100/80 border-slate-400 font-medium text-slate-950'
                  : 'bg-white border-slate-100 hover:border-slate-200 text-slate-600'
              }`}
            >
              <div className="truncate pr-4">
                <span className="bg-slate-100 text-slate-700 text-[10px] px-1.5 py-0.5 rounded-sm font-semibold mr-2">{preset.category}</span>
                <span>{preset.text}</span>
              </div>
              <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded-md ${
                activeType === 'praise' ? 'bg-amber-100 text-amber-800' : activeType === 'help' ? 'bg-emerald-100 text-emerald-800' : 'bg-indigo-100 text-indigo-800'
              }`}>
                +{preset.defaultAmount}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 4. Fine-tuning Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1 md:col-span-2">
          <label className="text-xs font-bold text-slate-700">활동 분류 수단 (구분명)</label>
          <input 
            type="text" 
            placeholder="예: 또래 가르침, 스승 보좌, 기물 청소 등" 
            value={customCategory}
            onChange={(e) => setCustomCategory(e.target.value)}
            className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-amber-400 focus:outline-hidden"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-700">부여할 점수</label>
          <div className="flex gap-1.5">
            {[1, 2, 3, 5].map((num) => (
              <button
                type="button"
                key={num}
                onClick={() => handleAmountClick(num)}
                className={`flex-1 py-2 border rounded-lg text-xs font-bold transition ${
                  customAmount === num 
                    ? 'bg-slate-800 text-white border-slate-800' 
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                +{num}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-bold text-slate-700">지정 칭찬 및 성찰 세부내역 *</label>
        <textarea
          rows={3}
          placeholder="구체적으로 학생이 학급 내에서 펼친 소중한 헌신 행동이나 배움 성장을 입력해 주세요."
          value={customReason}
          onChange={(e) => setCustomReason(e.target.value)}
          className="w-full border border-slate-200 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-amber-400 focus:outline-hidden"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setSelectedStudentIds([]);
            setCustomReason('');
            setCustomCategory('');
            setSelectedPresetId('');
            setCustomAmount(1);
          }}
          className="px-4 py-2.5 border border-slate-200 text-slate-500 rounded-xl text-xs font-semibold hover:bg-slate-50 flex items-center gap-1.5 transition"
        >
          <RotateCcw className="h-4 w-4" />
          초기화
        </button>
        
        <button
          type="submit"
          disabled={selectedStudentIds.length === 0}
          className="flex-1 py-2.5 bg-slate-800 text-white font-bold rounded-xl text-xs hover:bg-slate-900 shadow-sm flex items-center justify-center gap-1.5 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Save className="h-4 w-4" />
          상점 및 활동 로그 저장하기 ({selectedStudentIds.length}명 대기)
        </button>
      </div>
    </form>
  );
}
