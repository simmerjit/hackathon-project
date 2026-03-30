import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const CourseCard = ({ course, progress, bookmarks = [], onBookmark }) => {
  const isBookmarked = bookmarks.includes(course._id);
  const percent = progress?.percentComplete || 0;

  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.01 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <Link to={`/courses/${course._id}`} className="course-card-premium group block relative">
        {/* Thumbnail Container */}
        <div className="relative aspect-[16/10] overflow-hidden bg-[#0d0d08]">
          {course.thumbnail ? (
            <img
              src={course.thumbnail}
              alt={course.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 opacity-70 group-hover:opacity-100"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#141008] to-[#1e1a12]">
              <span className="text-4xl opacity-10">📖</span>
            </div>
          )}

          {/* Luxury Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e0c07] via-transparent to-transparent opacity-90 group-hover:opacity-60 transition-opacity duration-500" />
          
          {/* Top Badges */}
          <div className="absolute top-4 left-4 flex gap-2">
            <span className="tag-luxury bg-black/40 backdrop-blur-md border-[#c9a227]/30 text-[#c9a227]">
              {course.category}
            </span>
          </div>

          {/* Bookmark Button */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onBookmark?.(course._id); }}
            className={`absolute top-4 right-4 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 backdrop-blur-lg ${
              isBookmarked
                ? 'bg-[#c9a227] text-[#0e0c07] shadow-[0_0_15px_rgba(201,162,39,0.4)]'
                : 'bg-black/30 border border-white/10 text-white/70 hover:text-white hover:border-white/30 opacity-0 group-hover:opacity-100'
            }`}
          >
            <span className="text-lg leading-none">{isBookmarked ? '★' : '☆'}</span>
          </motion.button>

          {/* Progress Shimmer */}
          {percent > 0 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${percent}%` }}
                className="progress-luxury-fill h-full rounded-none"
              />
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map(i => (
                <span key={i} className={`text-[10px] ${i <= Math.round(course.rating || 4.8) ? 'text-[#c9a227]' : 'text-[#2a241a]'}`}>★</span>
              ))}
              <span className="text-[10px] text-[#5c5040] font-bold ml-1">{course.rating?.toFixed(1) || '4.8'}</span>
            </div>
            <span className="text-[10px] font-bold text-[#c9a227] uppercase tracking-widest bg-[#c9a227]/10 px-2 py-0.5 rounded border border-[#c9a227]/20">
              {course.difficulty}
            </span>
          </div>

          <h3 className="font-display text-base font-semibold text-[#f0e8d0] leading-snug mb-2 line-clamp-1 group-hover:text-shimmer transition-all duration-300">
            {course.title}
          </h3>
          
          <div className="flex items-center gap-2 mb-4">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#c9a227] to-[#8a6a10] flex items-center justify-center text-[8px] font-bold text-black">
              {course.instructor?.charAt(0)}
            </div>
            <p className="text-[11px] text-[#a09070] italic opacity-80">{course.instructor}</p>
          </div>

          <div className="flex items-center gap-4 text-[10px] text-[#5c5040] font-medium uppercase tracking-tight mb-5">
            <span className="flex items-center gap-1.5"><span className="text-[#c9a227]">◈</span> {course.videos?.length || 0} Lessons</span>
            <span className="flex items-center gap-1.5"><span className="text-[#c9a227]">◷</span> {course.totalDuration}</span>
          </div>

          {/* Progress label if started */}
          {percent > 0 && (
            <div className="flex justify-between items-center mb-4">
              <span className="text-[9px] text-[#5c5040] uppercase tracking-widest font-bold">Curriculum Mastery</span>
              <span className="text-[10px] text-[#c9a227] font-bold">{percent}%</span>
            </div>
          )}

          <div className="pt-2 border-t border-white/5">
            <span className="btn-gold w-full text-xs py-3 rounded-xl block text-center transform group-hover:shadow-[0_8px_20px_rgba(201,162,39,0.2)] transition-all">
              {percent === 100 ? 'Review Masterclass' : percent > 0 ? 'Continue Journey' : 'Explore Curriculum'}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default CourseCard;
