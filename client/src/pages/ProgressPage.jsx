import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { progressAPI } from '../services/api';
import ProgressBar from '../components/ProgressBar';
import ShinyText from '../components/reactbits/ShinyText';
import SpotlightCard from '../components/reactbits/SpotlightCard';

const CAT_CONFIG = {
  'BCA': { icon: '🎓', color: '#6366f1' },
  'Web Development': { icon: '💻', color: '#10b981' },
  'DSA': { icon: '🧠', color: '#f59e0b' },
  'AI/ML': { icon: '🤖', color: '#8b5cf6' },
};

const ProgressPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [allProgress, setAllProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([progressAPI.getAnalytics(), progressAPI.getAll()])
      .then(([a, p]) => { setAnalytics(a.data); setAllProgress(p.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: '#08080d' }}>
        <div className="w-14 h-14 rounded-full border-t-2 border-r-2 border-[#c9a227] animate-spin" />
      </div>
    );
  }

  const hours = Math.floor((analytics?.totalTimeSpentMinutes || 0) / 60);
  const mins = (analytics?.totalTimeSpentMinutes || 0) % 60;
  const completionRate = analytics?.totalCoursesEnrolled > 0
    ? Math.round((analytics.completedCourses / analytics.totalCoursesEnrolled) * 100) : 0;
  const circumference = 2 * Math.PI * 38;

  return (
    <div className="min-h-screen pt-16" style={{ background: '#08080d' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="mb-10">
          <p className="text-xs font-semibold tracking-[3px] uppercase text-[#5a5548] mb-2">Learning Analytics</p>
          <h1 className="font-display text-4xl font-bold">
            <ShinyText text="My Progress" color="#c9a227" shineColor="#fff8e1" speed={4} />
          </h1>
          <p className="text-[#5a5548] text-sm mt-2">Track your mastery journey across all disciplines</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: '📚', label: 'Enrolled', value: analytics?.totalCoursesEnrolled || 0, color: '#6366f1' },
            { icon: '✅', label: 'Completed', value: analytics?.completedCourses || 0, color: '#10b981' },
            { icon: '⏱', label: 'Time Spent', value: `${hours}h ${mins}m`, color: '#c9a227' },
            { icon: '🎬', label: 'Videos Done', value: analytics?.totalVideosWatched || 0, color: '#8b5cf6' },
          ].map((s, i) => (
            <SpotlightCard key={s.label} className="p-5" spotlightColor="rgba(201,162,39,0.08)" style={{ animationDelay: `${i * 80}ms` }}>
              <div className="text-2xl mb-2">{s.icon}</div>
              <div className="text-2xl font-bold font-display" style={{ color: s.color }}>{s.value}</div>
              <div className="text-xs font-semibold text-[#5a5548] uppercase tracking-wider mt-1">{s.label}</div>
            </SpotlightCard>
          ))}
        </div>

        {/* Streak + Circular Progress */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
          {/* Streak */}
          <div className="luxury-card p-6">
            <p className="text-xs font-bold text-[#5a5548] uppercase tracking-widest mb-4">Daily Streak</p>
            <div className="flex items-center gap-5">
              <div className="relative w-20 h-20 flex-shrink-0">
                <div className="w-20 h-20 rounded-2xl bg-[rgba(201,162,39,0.08)] border border-[rgba(201,162,39,0.25)] flex flex-col items-center justify-center shadow-[0_0_20px_rgba(201,162,39,0.15)]">
                  <span className="text-2xl">🔥</span>
                  <span className="text-xl font-black text-[#c9a227] leading-none">{analytics?.streak || 0}</span>
                </div>
              </div>
              <div>
                <p className="text-lg font-bold text-[#f5f0e8]">{analytics?.streak || 0} Day{(analytics?.streak || 0) !== 1 ? 's' : ''}</p>
                <p className="text-xs text-[#5a5548] mt-1 leading-relaxed">
                  {(analytics?.streak || 0) >= 7 ? '🔥 On fire! Extraordinary discipline.' :
                   (analytics?.streak || 0) >= 3 ? '⚡ Building momentum. Keep it up.' :
                   'Login daily to build your streak.'}
                </p>
              </div>
            </div>
          </div>

          {/* Circular completion rate */}
          <div className="luxury-card p-6">
            <p className="text-xs font-bold text-[#5a5548] uppercase tracking-widest mb-4">Completion Rate</p>
            <div className="flex items-center gap-5">
              <div className="relative flex-shrink-0">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 88 88">
                  <circle cx="44" cy="44" r="38" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                  <circle
                    cx="44" cy="44" r="38" fill="none"
                    stroke="url(#goldGrad)" strokeWidth="8"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - completionRate / 100)}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)' }}
                  />
                  <defs>
                    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#a07a10" />
                      <stop offset="100%" stopColor="#f0d060" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-sm font-black text-[#c9a227]">{completionRate}%</span>
                </div>
              </div>
              <div>
                <p className="text-lg font-bold text-[#f5f0e8]">{analytics?.completedCourses || 0} / {analytics?.totalCoursesEnrolled || 0}</p>
                <p className="text-xs text-[#5a5548] mt-1">Courses completed</p>
              </div>
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        {Object.keys(analytics?.categoryBreakdown || {}).length > 0 && (
          <div className="luxury-card p-6 mb-8">
            <p className="text-xs font-bold text-[#5a5548] uppercase tracking-widest mb-5">Discipline Breakdown</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(analytics.categoryBreakdown).map(([cat, count]) => {
                const cfg = CAT_CONFIG[cat] || { icon: '📚', color: '#c9a227' };
                return (
                  <div key={cat} className="p-4 rounded-2xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.06)] text-center hover:border-[rgba(201,162,39,0.2)] transition-all">
                    <div className="text-2xl mb-2">{cfg.icon}</div>
                    <div className="text-xl font-bold text-[#f5f0e8]">{count}</div>
                    <div className="text-xs font-semibold text-[#5a5548] uppercase tracking-wider mt-1">{cat}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Badges */}
        {analytics?.badges?.length > 0 && (
          <div className="luxury-card p-6 mb-8">
            <p className="text-xs font-bold text-[#5a5548] uppercase tracking-widest mb-5">Achievements Unlocked</p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {analytics.badges.map(badge => (
                <div key={badge.id} className="group p-4 rounded-2xl bg-[rgba(201,162,39,0.06)] border border-[rgba(201,162,39,0.2)] text-center hover:border-[rgba(201,162,39,0.4)] hover:bg-[rgba(201,162,39,0.1)] hover:shadow-[0_0_16px_rgba(201,162,39,0.1)] transition-all duration-200">
                  <div className="text-3xl mb-2">{badge.icon}</div>
                  <p className="text-xs font-bold text-[#c9a227]">{badge.name}</p>
                  <p className="text-xs text-[#5a5548] mt-0.5 leading-relaxed">{badge.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Courses */}
        <div className="luxury-card p-6">
          <div className="flex items-center justify-between mb-5">
            <p className="text-xs font-bold text-[#5a5548] uppercase tracking-widest">All Courses</p>
            <Link to="/courses" className="text-xs text-[#c9a227] hover:text-[#f0d060] font-semibold uppercase tracking-wider">Browse →</Link>
          </div>
          {allProgress.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-sm text-[#5a5548] mb-4">No courses started yet</p>
              <Link to="/courses" className="btn-gold inline-block px-8 py-3 text-xs font-bold tracking-widest uppercase rounded-xl">Explore Library</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {allProgress.map(prog => {
                const cfg = CAT_CONFIG[prog.courseId?.category] || { icon: '📚', color: '#c9a227' };
                return (
                  <Link key={prog._id} to={`/courses/${prog.courseId?._id}`}>
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.05)] hover:border-[rgba(201,162,39,0.2)] hover:bg-[rgba(201,162,39,0.03)] transition-all duration-200">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ background: `${cfg.color}20`, border: `1px solid ${cfg.color}40` }}>
                        {cfg.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <p className="text-xs font-semibold text-[#a89e8a] truncate">{prog.courseId?.title}</p>
                          <span className="text-xs font-bold flex-shrink-0" style={{ color: prog.isCompleted ? '#10b981' : '#c9a227' }}>{prog.percentComplete}%</span>
                        </div>
                        <ProgressBar percent={prog.percentComplete} showLabel={false} />
                      </div>
                      <span className="text-xs text-[#5a5548] flex-shrink-0">{prog.isCompleted ? '✓ Done' : '▷'}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProgressPage;
