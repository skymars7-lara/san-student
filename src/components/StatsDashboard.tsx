import { Student, PointLog, ClassStats } from '../types';
import { Award, Heart, TrendingUp, Users, Sparkles } from 'lucide-react';

interface StatsDashboardProps {
  students: Student[];
  logs: PointLog[];
}

export default function StatsDashboard({ students, logs }: StatsDashboardProps) {
  // Calculate Class Stats
  const calculateStats = (): ClassStats => {
    if (students.length === 0) {
      return {
        totalPraise: 0,
        totalHelp: 0,
        totalDevelopment: 0,
        averagePoints: 0,
        highestPraiseStudent: null,
        highestHelpStudent: null,
        highestDevelopmentStudent: null,
      };
    }

    let totalPraise = 0;
    let totalHelp = 0;
    let totalDevelopment = 0;

    let highestPraise = -1;
    let highestHelp = -1;
    let highestDevelopment = -1;

    let highestPraiseStudent: Student | null = null;
    let highestHelpStudent: Student | null = null;
    let highestDevelopmentStudent: Student | null = null;

    students.forEach((student) => {
      totalPraise += student.praisePoints;
      totalHelp += student.helpPoints;
      totalDevelopment += student.developmentPoints;

      if (student.praisePoints > highestPraise) {
        highestPraise = student.praisePoints;
        highestPraiseStudent = student;
      }
      if (student.helpPoints > highestHelp) {
        highestHelp = student.helpPoints;
        highestHelpStudent = student;
      }
      if (student.developmentPoints > highestDevelopment) {
        highestDevelopment = student.developmentPoints;
        highestDevelopmentStudent = student;
      }
    });

    const totalAllPoints = totalPraise + totalHelp + totalDevelopment;
    const averagePoints = totalAllPoints / students.length;

    return {
      totalPraise,
      totalHelp,
      totalDevelopment,
      averagePoints: Math.round(averagePoints * 10) / 10,
      highestPraiseStudent,
      highestHelpStudent,
      highestDevelopmentStudent,
    };
  };

  const stats = calculateStats();
  const totalSystemPoints = stats.totalPraise + stats.totalHelp + stats.totalDevelopment;

  // Percentage calculations
  const praisePct = totalSystemPoints ? Math.round((stats.totalPraise / totalSystemPoints) * 100) : 0;
  const helpPct = totalSystemPoints ? Math.round((stats.totalHelp / totalSystemPoints) * 100) : 0;
  const devPct = totalSystemPoints ? Math.round((stats.totalDevelopment / totalSystemPoints) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Card 1: Praise */}
        <div id="praise-stat-card" className="bg-white border border-amber-150 rounded-2xl p-5 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-500 rounded-xl">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">누계 칭찬점수</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.totalPraise}점</h3>
            <p className="text-[10px] text-amber-600 font-medium">바른 인성과 예절 지수</p>
          </div>
        </div>

        {/* Card 2: Help */}
        <div id="help-stat-card" className="bg-white border border-emerald-150 rounded-2xl p-5 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-500 rounded-xl">
            <Heart className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">누계 도움점수</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.totalHelp}점</h3>
            <p className="text-[10px] text-emerald-600 font-medium">협동 및 배려 봉사 지수</p>
          </div>
        </div>

        {/* Card 3: Development */}
        <div id="dev-stat-card" className="bg-white border border-indigo-150 rounded-2xl p-5 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-500 rounded-xl">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">누계 발전점수</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.totalDevelopment}점</h3>
            <p className="text-[10px] text-indigo-600 font-medium font-sans">주도적인 학업성장 지수</p>
          </div>
        </div>

        {/* Card 4: Class Size / Avg */}
        <div id="general-stat-card" className="bg-white border border-slate-150 rounded-2xl p-5 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-slate-50 text-slate-600 rounded-xl">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">학생 인원 및 평균</p>
            <h3 className="text-2xl font-bold text-slate-800">{students.length}명 / {stats.averagePoints}점</h3>
            <p className="text-[10px] text-slate-500 font-medium">1인당 평균 획득 점수</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Distribution Progress View */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-800 mb-1">우리 학급 점수 균형</h3>
            <p className="text-xs text-slate-500 mb-6 font-medium">우수 인재 육성을 위한 전 영역 고른 균형 차트</p>
            
            {/* Visual Point ratio Bar */}
            <div className="h-4 w-full rounded-full overflow-hidden flex mb-6 bg-slate-100">
              <div 
                style={{ width: `${praisePct}%` }} 
                className="bg-amber-400 h-full transition-all duration-500"
                title={`칭찬점수: ${praisePct}%`}
              />
              <div 
                style={{ width: `${helpPct}%` }} 
                className="bg-emerald-400 h-full transition-all duration-500"
                title={`도움점수: ${helpPct}%`}
              />
              <div 
                style={{ width: `${devPct}%` }} 
                className="bg-indigo-400 h-full transition-all duration-500"
                title={`발전점수: ${devPct}%`}
              />
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-amber-400" />
                  <span className="text-xs text-slate-700 font-medium">칭찬 (인성/예절)</span>
                </div>
                <span className="text-xs font-bold text-slate-800">{stats.totalPraise}점 ({praisePct}%)</span>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-400" />
                  <span className="text-xs text-slate-700 font-medium">도움 (배려/봉사)</span>
                </div>
                <span className="text-xs font-bold text-slate-800">{stats.totalHelp}점 ({helpPct}%)</span>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-indigo-400" />
                  <span className="text-xs text-slate-700 font-medium">발전 (학업/도전)</span>
                </div>
                <span className="text-xs font-bold text-slate-800">{stats.totalDevelopment}점 ({devPct}%)</span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 mt-6">
            <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
              💡 칭찬, 도움, 발전점수가 균등한 비율로 누적될수록, 정서적으로 건강하고 학업 성취도가 고른 명품 학급이 조율됩니다.
            </p>
          </div>
        </div>

        {/* Right Side: Outstanding students list */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-800 mb-1">영역별 우수·성장 대표 학생</h3>
          <p className="text-xs text-slate-500 mb-6 font-medium">각 영역별로 다른 학생들의 큰 모범이 되어주고 있는 성장 우수 어린이 목록</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Praise Champion */}
            <div className="border border-amber-100 bg-amber-50/20 rounded-xl p-4 flex flex-col justify-between h-[160px] text-center">
              <div className="flex items-center justify-between">
                <span className="text-[10px] bg-amber-150 text-amber-800 px-2 py-0.5 rounded-full font-bold">인성 부문</span>
                <Award className="h-4 w-4 text-amber-500" />
              </div>
              <div className="my-2">
                <div className="text-2xl mb-1">{stats.highestPraiseStudent?.avatar || '🏆'}</div>
                <h4 className="font-bold text-slate-800 text-sm">
                  {stats.highestPraiseStudent ? `${stats.highestPraiseStudent.number}번 ${stats.highestPraiseStudent.name}` : '-'}
                </h4>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">누계 칭찬점수</p>
                <p className="font-extrabold text-amber-700 text-base">{stats.highestPraiseStudent?.praisePoints || 0}점</p>
              </div>
            </div>

            {/* Help Champion */}
            <div className="border border-emerald-100 bg-emerald-50/20 rounded-xl p-4 flex flex-col justify-between h-[160px] text-center">
              <div className="flex items-center justify-between">
                <span className="text-[10px] bg-emerald-150 text-emerald-800 px-2 py-0.5 rounded-full font-bold">도움·봉사</span>
                <Award className="h-4 w-4 text-emerald-500" />
              </div>
              <div className="my-2">
                <div className="text-2xl mb-1">{stats.highestHelpStudent?.avatar || '🏆'}</div>
                <h4 className="font-bold text-slate-800 text-sm">
                  {stats.highestHelpStudent ? `${stats.highestHelpStudent.number}번 ${stats.highestHelpStudent.name}` : '-'}
                </h4>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">누계 도움점수</p>
                <p className="font-extrabold text-emerald-700 text-base">{stats.highestHelpStudent?.helpPoints || 0}점</p>
              </div>
            </div>

            {/* Development Champion */}
            <div className="border border-indigo-100 bg-indigo-50/20 rounded-xl p-4 flex flex-col justify-between h-[160px] text-center">
              <div className="flex items-center justify-between">
                <span className="text-[10px] bg-indigo-150 text-indigo-800 px-2 py-0.5 rounded-full font-bold">끈기·도전</span>
                <Award className="h-4 w-4 text-indigo-500" />
              </div>
              <div className="my-2">
                <div className="text-2xl mb-1">{stats.highestDevelopmentStudent?.avatar || '🏆'}</div>
                <h4 className="font-bold text-slate-800 text-sm">
                  {stats.highestDevelopmentStudent ? `${stats.highestDevelopmentStudent.number}번 ${stats.highestDevelopmentStudent.name}` : '-'}
                </h4>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">누계 발전점수</p>
                <p className="font-extrabold text-indigo-700 text-base">{stats.highestDevelopmentStudent?.developmentPoints || 0}점</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
