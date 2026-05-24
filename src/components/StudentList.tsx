import React, { useState } from 'react';
import { Student } from '../types';
import { Search, Grid, List, Plus, Sparkles, Heart, Award, ArrowUpDown, UserPlus } from 'lucide-react';

interface StudentListProps {
  students: Student[];
  onSelectStudent: (id: string) => void;
  onAddStudent: (name: string, number: number, avatar: string, notes?: string) => void;
  onQuickAward: (studentId: string, type: 'praise' | 'help' | 'development', amount: number) => void;
}

export default function StudentList({ students, onSelectStudent, onAddStudent, onQuickAward }: StudentListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'number' | 'name' | 'total' | 'praise' | 'help' | 'development'>('number');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isRegistering, setIsRegistering] = useState(false);

  // New Student State
  const [newNum, setNewNum] = useState<number>(students.length ? Math.max(...students.map(s => s.number)) + 1 : 1);
  const [newName, setNewName] = useState('');
  const [newAvatar, setNewAvatar] = useState('🐶');
  const [newNote, setNewNote] = useState('');

  const randomEmojis = ['🐶', '🐱', '🦊', '🦁', '🐻', '🐼', '🐨', '🐯', '🐰', '🐥', '🦕', '🦉', '🦄'];

  // Handle register submission
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddStudent(newName.trim(), newNum, newAvatar, newNote.trim() || undefined);
    setNewName('');
    setNewNote('');
    // Increment roll number suggestion
    setNewNum(prev => prev + 1);
    setIsRegistering(false);
  };

  // Filter and Sort Student list
  const processedStudents = [...students]
    .filter(student => student.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'number') return a.number - b.number;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'total') {
        const totalA = a.praisePoints + a.helpPoints + a.developmentPoints;
        const totalB = b.praisePoints + b.helpPoints + b.developmentPoints;
        return totalB - totalA;
      }
      if (sortBy === 'praise') return b.praisePoints - a.praisePoints;
      if (sortBy === 'help') return b.helpPoints - a.helpPoints;
      if (sortBy === 'development') return b.developmentPoints - a.developmentPoints;
      return 0;
    });

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3 bg-white p-4 border border-slate-100 rounded-2xl shadow-xs">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="학생 이름으로 검색..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-xl focus:ring-1 focus:ring-amber-400 focus:outline-hidden"
          />
        </div>

        {/* Sorting Dropdown & View buttons */}
        <div className="flex items-center gap-2">
          {/* Sorting */}
          <div className="relative flex items-center gap-1.5 border border-slate-200 px-3 py-1.5 rounded-xl bg-white text-xs text-slate-600 font-medium">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent focus:outline-hidden pr-2 cursor-pointer"
            >
              <option value="number">번호 순으로</option>
              <option value="name">이름 가나다순</option>
              <option value="total">누계 총점 높은순</option>
              <option value="praise">칭찬점수 우수자</option>
              <option value="help">도움점수 우수자</option>
              <option value="development">발전점수 우수자</option>
            </select>
          </div>

          {/* View Toggles */}
          <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden p-0.5 bg-slate-50">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition ${
                viewMode === 'grid' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-400 hover:text-slate-600'
              }`}
              title="카드 뷰"
            >
              <Grid className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition ${
                viewMode === 'list' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-400 hover:text-slate-600'
              }`}
              title="리스트 뷰"
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Register Button */}
          <button
            onClick={() => {
              setNewNum(students.length ? Math.max(...students.map(s => s.number)) + 1 : 1);
              setIsRegistering(!isRegistering);
            }}
            className="flex items-center gap-1.5 bg-slate-800 text-white hover:bg-slate-900 border border-transparent px-3 py-2 rounded-xl text-xs font-bold transition"
          >
            <UserPlus className="h-4 w-4" />
            <span>신입생 등록</span>
          </button>
        </div>
      </div>

      {/* Add Student Slide/Modal Form */}
      {isRegistering && (
        <div className="bg-amber-50/30 border border-amber-100 rounded-2xl p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-extrabold text-slate-800">새로운 반 어린이 등록</h4>
            <button 
              onClick={() => setIsRegistering(false)}
              className="text-xs font-bold text-slate-400 hover:text-slate-600"
            >
              닫기
            </button>
          </div>
          <form onSubmit={handleRegister} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600">출석부 번호</label>
              <input
                type="number"
                min="1"
                required
                value={newNum}
                onChange={(e) => setNewNum(parseInt(e.target.value) || 1)}
                className="w-full border border-slate-200 rounded-lg p-2 text-xs bg-white focus:outline-hidden focus:ring-1 focus:ring-amber-400"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600">학생 이름 *</label>
              <input
                type="text"
                required
                placeholder="홍길동"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full border border-slate-200 rounded-lg p-2 text-xs bg-white focus:outline-hidden focus:ring-1 focus:ring-amber-400"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600">대표 이모지 캐릭터</label>
              <div className="flex gap-1.5 overflow-x-auto py-1">
                {randomEmojis.map(emoji => (
                  <button
                    type="button"
                    key={emoji}
                    onClick={() => setNewAvatar(emoji)}
                    className={`p-1 border rounded-lg text-sm transition ${
                      newAvatar === emoji ? 'bg-amber-100 border-amber-400' : 'bg-transparent border-transparent'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600">특기/기초 발달메모</label>
              <input
                type="text"
                placeholder="예: 주번 활동 성실함, 과학 퀴즈왕"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                className="w-full border border-slate-200 rounded-lg p-2 text-xs bg-white focus:outline-hidden focus:ring-1 focus:ring-amber-400"
              />
            </div>
            <button
              type="submit"
              className="py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-extrabold rounded-xl text-xs md:col-span-4 transition shadow-xs"
            >
              새 학생 등록 완료
            </button>
          </form>
        </div>
      )}

      {/* Grid View */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {processedStudents.map((student) => {
            const sumScore = student.praisePoints + student.helpPoints + student.developmentPoints;
            return (
              <div
                key={student.id}
                className="bg-white border border-slate-100 rounded-2xl p-5 shadow-2xs hover:shadow-xs transition flex flex-col justify-between"
              >
                <div>
                  {/* Top: Avatar & Name */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl bg-slate-50 p-2 rounded-2xl border border-slate-100/50 block tracking-normal shrink-0">
                        {student.avatar}
                      </span>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block leading-none">{student.number}번</span>
                        <h4 className="font-bold text-slate-800 text-sm mt-0.5">{student.name}</h4>
                      </div>
                    </div>
                    {/* Circle Total Tag */}
                    <span className="text-xs bg-slate-100 font-extrabold text-slate-600 py-1 px-2.5 rounded-full" title="총점 점수">
                      {sumScore}점
                    </span>
                  </div>

                  {/* Body: Individual Category Badges */}
                  <div className="my-4 grid grid-cols-3 gap-1 px-1 text-center">
                    <div className="bg-amber-50/50 hover:bg-amber-50 border border-amber-100/30 rounded-lg p-1.5 transition">
                      <p className="text-[9px] text-amber-600 font-bold">칭찬</p>
                      <p className="text-xs font-extrabold text-amber-800 mt-0.5">+{student.praisePoints}</p>
                    </div>
                    <div className="bg-emerald-50/50 hover:bg-emerald-50 border border-emerald-100/30 rounded-lg p-1.5 transition">
                      <p className="text-[9px] text-emerald-600 font-bold">도움</p>
                      <p className="text-xs font-extrabold text-emerald-800 mt-0.5">+{student.helpPoints}</p>
                    </div>
                    <div className="bg-indigo-50/50 hover:bg-indigo-50 border border-indigo-100/30 rounded-lg p-1.5 transition">
                      <p className="text-[9px] text-indigo-600 font-bold">발전</p>
                      <p className="text-xs font-extrabold text-indigo-800 mt-0.5">+{student.developmentPoints}</p>
                    </div>
                  </div>

                  {/* Quick student notes excerpt */}
                  {student.notes && (
                    <p className="text-[10px] text-slate-400 italic line-clamp-1 mb-4 font-medium">
                      “{student.notes}”
                    </p>
                  )}
                </div>

                {/* Footer buttons */}
                <div className="border-t border-slate-50 pt-3 flex gap-1.5">
                  <button
                    onClick={() => onQuickAward(student.id, 'praise', 1)}
                    className="flex-1 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-bold rounded-lg border border-amber-200 transition"
                    title="칭찬 1점 신속 가점"
                  >
                    +1 칭찬
                  </button>
                  <button
                    onClick={() => onQuickAward(student.id, 'help', 1)}
                    className="flex-1 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold rounded-lg border border-emerald-200 transition"
                    title="도움 1점 신속 가점"
                  >
                    +1 도움
                  </button>
                  <button
                    onClick={() => onSelectStudent(student.id)}
                    className="flex-1 py-1.5 bg-slate-850 hover:bg-slate-900 text-white text-[11px] font-bold rounded-lg transition"
                  >
                    기록·리포트
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List / Table View */
        <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-2xs">
          <table className="w-full text-left text-xs text-slate-600 border-collapse table-auto">
            <thead className="bg-slate-50 text-slate-500 font-bold text-[10px] uppercase border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">번호</th>
                <th className="py-3 px-4">이름</th>
                <th className="py-3 px-4 text-center">칭찬점수</th>
                <th className="py-3 px-4 text-center">도움점수</th>
                <th className="py-3 px-4 text-center">발전점수</th>
                <th className="py-3 px-4 text-center font-bold">누계 합계</th>
                <th className="py-3 px-4">특기 및 종합 정보</th>
                <th className="py-3 px-4 text-right">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {processedStudents.map((student) => {
                const total = student.praisePoints + student.helpPoints + student.developmentPoints;
                return (
                  <tr key={student.id} className="hover:bg-slate-50/50 transition">
                    <td className="py-3.5 px-4 font-bold text-slate-500">{student.number}번</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{student.avatar}</span>
                        <span className="font-extrabold text-slate-800">{student.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="bg-amber-50 text-amber-700 font-extrabold px-2 py-0.5 rounded-lg border border-amber-100">
                        {student.praisePoints}점
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="bg-emerald-50 text-emerald-700 font-extrabold px-2 py-0.5 rounded-lg border border-emerald-100">
                        {student.helpPoints}점
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="bg-indigo-50 text-indigo-700 font-extrabold px-2 py-0.5 rounded-lg border border-indigo-100">
                        {student.developmentPoints}점
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="bg-slate-100 text-slate-700 font-extrabold px-2.5 py-1 rounded-full">
                        {total}점
                      </span>
                    </td>
                    <td className="py-3.5 px-4 max-w-[200px] truncate italic text-slate-400 font-medium">
                      {student.notes || '-'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => onQuickAward(student.id, 'praise', 1)}
                          className="px-1.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold border border-amber-200 rounded-md transition"
                        >
                          +1 칭찬
                        </button>
                        <button
                          onClick={() => onQuickAward(student.id, 'help', 1)}
                          className="px-1.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold border border-emerald-200 rounded-md transition"
                        >
                          +1 도움
                        </button>
                        <button
                          onClick={() => onSelectStudent(student.id)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg transition"
                        >
                          자세히
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
