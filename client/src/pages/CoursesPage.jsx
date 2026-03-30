import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDbAuth } from '../context/AuthContext';
import { coursesAPI, progressAPI, authAPI } from '../services/api';
import CourseCard from '../components/CourseCard';
import ShinyText from '../components/reactbits/ShinyText';

const CATEGORIES = ['All', 'BCA', 'Web Development', 'DSA', 'AI/ML'];
const DIFFICULTIES = ['All', 'Beginner', 'Intermediate', 'Advanced'];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const CoursesPage = () => {
  const { user, updateUser } = useDbAuth();
  const [courses, setCourses] = useState([]);
  const [progress, setProgress] = useState({});
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const params = {};
      if (category !== 'All') params.category = category;
      if (difficulty !== 'All') params.difficulty = difficulty;
      if (activeSearch) params.search = activeSearch;
      const res = await coursesAPI.getAll(params);
      setCourses(res.data);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCourses(); }, [category, difficulty, activeSearch]);
  
  useEffect(() => {
    progressAPI.getAll().then(res => {
      const map = {};
      res.data.forEach(p => { map[p.courseId?._id || p.courseId] = p; });
      setProgress(map);
    }).catch(() => {});
  }, []);

  const handleSearch = e => { e.preventDefault(); setActiveSearch(searchInput); };
  
  const handleBookmark = async (courseId) => {
    try {
      const res = await authAPI.toggleBookmark(courseId);
      updateUser({ ...user, bookmarks: res.data.bookmarks });
    } catch {}
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="min-h-screen pt-28 pb-20 bg-[#0e0c07]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12">

        {/* Header Section */}
        <div className="mb-12">
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4 mb-3"
          >
            <span className="h-px w-8 bg-[#c9a227]/40" />
            <p className="text-[10px] font-bold tracking-[4px] uppercase text-[#5c5040]">Global Curriculum</p>
          </motion.div>
          <h1 className="font-display text-5xl font-bold text-[#f0e8d0] mb-4">
            <ShinyText text="Knowledge Library" color="#c9a227" shineColor="#fff8e1" speed={4} />
          </h1>
          <p className="text-[#a09070] text-sm italic font-editorial max-w-lg leading-relaxed">
            Choose your focus. Each course is a masterclass designed to elevate your technical prowess and business acumen.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="mb-12 space-y-6">
          <form onSubmit={handleSearch} className="relative group max-w-2xl">
            <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
              <span className="text-[#c9a227] text-lg opacity-50 group-focus-within:opacity-100 transition-opacity">◈</span>
            </div>
            <input
              type="text"
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="Search by technology, module, or expert..."
              className="input-luxury w-full pl-14 pr-32 py-4 text-sm bg-black/40 border-[#c9a227]/10 focus:border-[#c9a227]/40 transition-all rounded-2xl"
            />
            <div className="absolute inset-y-2 right-2 flex gap-2">
              {activeSearch && (
                <button 
                  type="button" 
                  onClick={() => { setActiveSearch(''); setSearchInput(''); }}
                  className="px-4 text-[10px] font-bold uppercase text-[#5c5040] hover:text-white transition-colors"
                >
                  Clear
                </button>
              )}
              <button type="submit" className="btn-gold px-6 rounded-xl text-[10px] uppercase font-bold tracking-widest h-full">
                Verify
              </button>
            </div>
          </form>

          <div className="flex flex-col md:flex-row gap-8 items-start md:items-center py-6 border-y border-white/5">
            <div className="flex flex-wrap gap-3">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`domain-tab text-[10px] font-bold uppercase tracking-widest ${
                    category === cat ? 'active' : 'opacity-40 hover:opacity-80'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="hidden md:block w-px h-6 bg-white/10" />
            <div className="flex gap-4">
              {DIFFICULTIES.map(d => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`text-[10px] font-bold uppercase tracking-widest transition-all ${
                    difficulty === d ? 'text-[#c9a227]' : 'text-[#5c5040] hover:text-[#a09070]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Metadata */}
        {!loading && (
          <div className="flex items-center gap-3 mb-8 opacity-40">
            <span className="text-[10px] font-bold text-[#c9a227] uppercase tracking-[2px]">{courses.length} Results Found</span>
            <div className="flex-1 h-px bg-[#c9a227]/10" />
          </div>
        )}

        {/* Content Grid */}
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div 
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
            >
              {[...Array(8)].map((_, i) => (
                <div key={i} className="course-card-premium h-[420px] bg-white/5 animate-pulse rounded-2xl" />
              ))}
            </motion.div>
          ) : courses.length === 0 ? (
            <motion.div 
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-24 text-center glass-morphism rounded-3xl border-[#c9a227]/10"
            >
              <span className="text-4xl mb-6 block">◈</span>
              <h3 className="font-display text-2xl font-bold text-[#f0e8d0] mb-2 text-shimmer">Void Detected</h3>
              <p className="text-[#5c5040] text-sm">No curriculums match your current search criteria.</p>
              <button 
                onClick={() => { setCategory('All'); setDifficulty('All'); setActiveSearch(''); setSearchInput(''); }}
                className="btn-gold mt-8 px-8 py-3 rounded-xl text-xs"
              >
                Reset Filters
              </button>
            </motion.div>
          ) : (
            <motion.div 
              key="grid"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
            >
              {courses.map((course) => (
                <CourseCard
                  key={course._id}
                  course={course}
                  progress={progress[course._id]}
                  bookmarks={user?.bookmarks?.map(b => b._id || b) || []}
                  onBookmark={handleBookmark}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </motion.div>
  );
};

export default CoursesPage;
