import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDbAuth } from '../context/AuthContext';
import { coursesAPI, progressAPI, authAPI } from '../services/api';
import Particles from '../components/reactbits/Particles';

const CATEGORIES = ['All', 'BCA', 'Web Development', 'DSA', 'AI/ML'];

/* ── Animation Variants ──────────────────────────────────── */
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
};

/* ── Horizontal Curated Card ──────────────────────────────── */
const CuratedCard = ({ course, progress }) => {
  const percent = progress?.percentComplete || 0;
  return (
    <motion.div variants={itemVariants}>
      <Link to={`/courses/${course._id}`} className="block group">
        <div className="course-card-horizontal luxury-card" style={{ minHeight: 110 }}>
          <div className="flex-shrink-0 relative overflow-hidden" style={{ width: 130 }}>
            {course.thumbnail ? (
              <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-2xl bg-gradient-to-br from-[#1e1a10] to-[#2a2416]">📚</div>
            )}
            <div className="absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-[#1e1a12] via-transparent to-transparent" />
          </div>
          <div className="flex-1 px-5 py-4 flex flex-col justify-between min-w-0">
            <div>
              <h3 className="text-sm font-semibold text-[#f0e8d0] mb-1 line-clamp-1 font-display group-hover:text-[#c9a227] transition-colors">{course.title}</h3>
              <p className="text-[11px] text-[#a09070] line-clamp-2 leading-relaxed opacity-80">{course.description}</p>
            </div>
            <div className="mt-3">
              <div className="progress-luxury">
                <div className="progress-luxury-fill" style={{ width: `${percent}%` }} />
              </div>
              <div className="flex justify-between items-center mt-1.5">
                <span className="text-[9px] text-[#5c5040] uppercase tracking-tighter">Progress</span>
                <span className="text-[10px] text-[#c9a227] font-bold">{percent}%</span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

/* ── Current Pursuit Card ─────────────────────────────── */
const PursuitCard = ({ progress }) => {
  const course = progress?.courseId;
  if (!course) return null;
  return (
    <motion.div variants={itemVariants}>
      <Link to={`/courses/${course._id}`} className="block group">
        <div className="membership-header flex p-0 border-none h-40 group-hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] transition-all duration-500">
          <div className="flex-shrink-0 relative w-40 overflow-hidden">
            <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover grayscale-[0.3] group-hover:grayscale-0 transition-all duration-700" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#141008]" />
          </div>
          <div className="flex-1 p-6 flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-bold text-[#c9a227] uppercase tracking-[3px] mb-2 block">Current Pursuit</span>
              <h3 className="font-display text-lg font-semibold text-[#f0e8d0] group-hover:text-shimmer transition-all">{course.title}</h3>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex-1 progress-luxury">
                <div className="progress-luxury-fill" style={{ width: `${progress.percentComplete}%` }} />
              </div>
              <span className="text-xs font-editorial italic text-[#a09070]">{progress.percentComplete}%</span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

const DashboardPage = () => {
  const { user } = useDbAuth();
  const [recommended, setRecommended] = useState([]);
  const [inProgress, setInProgress] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [allCourses, setAllCourses] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [recRes, progressRes, analyticsRes, allCoursesRes] = await Promise.all([
          coursesAPI.getRecommended(),
          progressAPI.getAll(),
          progressAPI.getAnalytics(),
          coursesAPI.getAll({}),
        ]);
        setRecommended(recRes.data);
        setAllCourses(allCoursesRes.data);
        setInProgress(progressRes.data.filter(p => !p.isCompleted && p.completedVideos?.length > 0));
        setAnalytics(analyticsRes.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const progressMap = inProgress.reduce((acc, p) => { acc[p.courseId?._id] = p; return acc; }, {});
  const filteredCourses = activeCategory === 'All' ? allCourses.slice(0, 8) : allCourses.filter(c => c.category === activeCategory).slice(0, 8);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#0e0c07]">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }} className="w-16 h-16 rounded-full border-t-2 border-[#c9a227] filter drop-shadow-[0_0_8px_rgba(201,162,39,0.5)]" />
        <p className="mt-8 text-[10px] tracking-[5px] uppercase font-bold text-[#5c5040] animate-pulse">Initializing Environment</p>
      </div>
    );
  }

  return (
    <motion.div initial="hidden" animate="visible" variants={containerVariants} className="min-h-screen pt-24 pb-20 bg-[#0e0c07] relative overflow-hidden">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-30">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#c9a227]/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#8a6a10]/10 blur-[120px] rounded-full" />
        <Particles particleCount={40} particleSpread={10} speed={0.015} particleColors={['#c9a227', '#8a6a10']} alphaParticles={true} particleBaseSize={50} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        
        {/* ── Membership Header ── */}
        <motion.section variants={itemVariants} className="mb-14">
          <div className="membership-header">
            <div className="relative z-10">
              <span className="text-[10px] font-bold text-[#c9a227] uppercase tracking-[4px] mb-3 block">Scholar Profile</span>
              <h1 className="font-display text-5xl font-semibold text-[#f0e8d0] mb-4">
                Welcome back, <span className="text-shimmer">{user?.name?.split(' ')[0] || 'Learner'}</span>
              </h1>
              <div className="flex flex-wrap gap-8 items-center mt-8">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl glass-morphism flex items-center justify-center border-[#c9a227]/20 text-xl">🔥</div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-[#5c5040] font-bold">Daily Streak</p>
                    <p className="text-lg font-display text-[#c9a227] font-bold">{user?.streak || 0} Days</p>
                  </div>
                </div>
                <div className="w-px h-10 bg-[#c9a227]/10" />
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl glass-morphism flex items-center justify-center border-[#c9a227]/20 text-xl">✨</div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-[#5c5040] font-bold">Wisdom Points</p>
                    <p className="text-lg font-display text-[#c9a227] font-bold">{user?.totalPoints || 0} XP</p>
                  </div>
                </div>
                {analytics?.completedCourses > 0 && (
                  <>
                    <div className="w-px h-10 bg-[#c9a227]/10" />
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl glass-morphism flex items-center justify-center border-[#c9a227]/20 text-xl">🏆</div>
                      <div>
                        <p className="text-[10px] uppercase tracking-widest text-[#5c5040] font-bold">Masters Secured</p>
                        <p className="text-lg font-display text-[#c9a227] font-bold">{analytics.completedCourses} Courses</p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.section>

        {/* ── Curated Selection ── */}
        {recommended.length > 0 && (
          <motion.section variants={itemVariants} className="mb-16">
            <h2 className="section-heading">Curated Selection</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommended.slice(0, 3).map(course => (
                <CuratedCard key={course._id} course={course} progress={progressMap[course._id]} />
              ))}
            </div>
          </motion.section>
        )}

        {/* ── In Progress Pursuits ── */}
        {inProgress.length > 0 && (
          <motion.section variants={itemVariants} className="mb-16">
            <h2 className="section-heading">Active Pursuits</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {inProgress.slice(0, 2).map(prog => (
                <PursuitCard key={prog._id} progress={prog} />
              ))}
            </div>
          </motion.section>
        )}

        {/* ── Learning Domains ── */}
        <motion.section variants={itemVariants} className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="section-heading mb-0">Learning Domains</h2>
            <Link to="/courses" className="text-[10px] font-bold uppercase tracking-[2px] text-[#c9a227] hover:text-[#f5e6b0] transition-colors">View Curriculums →</Link>
          </div>
          <div className="flex flex-wrap gap-4 mb-10">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)} className={`domain-tab ${activeCategory === cat ? 'active' : ''}`}>{cat}</button>
            ))}
          </div>

          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredCourses.map((course, idx) => (
                <motion.div key={course._id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.4, delay: idx * 0.05 }}>
                  <Link to={`/courses/${course._id}`} className="block course-card-premium group relative">
                    <div className="aspect-[16/10] overflow-hidden">
                      {course.thumbnail ? (
                        <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl bg-[#1e1a12]">📚</div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0e0c07] via-transparent to-transparent opacity-90 group-hover:opacity-70 transition-opacity" />
                    </div>
                    <div className="p-5">
                      <p className="text-[9px] font-bold text-[#c9a227] uppercase tracking-widest mb-1.5">{course.category}</p>
                      <h4 className="text-sm font-semibold text-[#f0e8d0] font-display line-clamp-1 group-hover:text-[#c9a227] transition-colors">{course.title}</h4>
                      <p className="text-[11px] text-[#5c5040] mt-1 italic">{course.instructor}</p>
                      {progressMap[course._id] && (
                        <div className="mt-4">
                          <div className="progress-luxury h-1">
                            <div className="progress-luxury-fill" style={{ width: `${progressMap[course._id].percentComplete}%` }} />
                          </div>
                        </div>
                      )}
                    </div>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </motion.section>

      </div>
    </motion.div>
  );
};

export default DashboardPage;
