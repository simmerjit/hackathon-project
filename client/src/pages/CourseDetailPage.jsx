import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDbAuth } from '../context/AuthContext';
import { coursesAPI, progressAPI, notesAPI } from '../services/api';
import api from '../services/api';
import { loadStripe } from '@stripe/stripe-js';
import ProgressBar from '../components/ProgressBar';
import AICounselor from '../components/AIAssistant';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const CourseDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useDbAuth();
  const [course, setCourse] = useState(null);
  const [progress, setProgress] = useState({ completedVideos: [], percentComplete: 0 });
  const [activeVideo, setActiveVideo] = useState(null);
  const [notes, setNotes] = useState([]);
  const [noteInput, setNoteInput] = useState('');
  const [activeTab, setActiveTab] = useState('about');
  const [loading, setLoading] = useState(true);
  const [expandedModule, setExpandedModule] = useState(0);
  const [showCounselor, setShowCounselor] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const markingRef = useRef({});

  // Assuming courses require purchase to view beyond module 1
  const isPurchased = user?.purchasedCourses?.includes(course?._id);

  const handlePurchase = async () => {
    try {
      setPurchasing(true);
      const res = await api.post('/payments/create-checkout-session', {
        courseId: course._id,
        courseTitle: course.title,
        courseThumbnail: course.thumbnail
      });
      const stripe = await stripePromise;
      await stripe.redirectToCheckout({ sessionId: res.data.id });
    } catch (err) {
      console.error("Purchase failed", err);
      setPurchasing(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [courseRes, progressRes] = await Promise.all([
          coursesAPI.getById(id),
          progressAPI.getCourseProgress(id),
        ]);
        setCourse(courseRes.data);
        setProgress(progressRes.data || { completedVideos: [], percentComplete: 0 });
        if (courseRes.data.videos?.length > 0) setActiveVideo(courseRes.data.videos[0]);
      } catch { navigate('/courses'); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [id]);

  const fetchNotes = async () => {
    try { const res = await notesAPI.getNotes(id); setNotes(res.data); } catch {}
  };

  useEffect(() => { if (activeTab === 'notes') fetchNotes(); }, [activeTab]);

  const markVideoComplete = async (video) => {
    if (!video || markingRef.current[video.youtubeId] || progress.completedVideos?.includes(video.youtubeId)) return;
    markingRef.current[video.youtubeId] = true;
    try {
      const res = await progressAPI.updateProgress({ courseId: id, videoId: video.youtubeId, timeSpentMinutes: 5 });
      setProgress(res.data.progress);
    } catch {}
    finally { delete markingRef.current[video.youtubeId]; }
  };

  const addNote = async e => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    try {
      await notesAPI.createNote({ courseId: id, videoId: activeVideo?.youtubeId, content: noteInput });
      setNoteInput('');
      fetchNotes();
    } catch {}
  };

  const deleteNote = async noteId => {
    try { await notesAPI.deleteNote(noteId); setNotes(prev => prev.filter(n => n._id !== noteId)); } catch {}
  };

  const isCompleted = vid => progress.completedVideos?.includes(vid);

  // Group videos into "modules" of up to 5 for the sidebar tree design
  const buildModules = (videos) => {
    if (!videos?.length) return [];
    const chunkSize = Math.ceil(videos.length / Math.ceil(videos.length / 4));
    const modules = [];
    for (let i = 0; i < videos.length; i += chunkSize) {
      modules.push({ title: `Module ${modules.length + 1}: ${i === 0 ? 'Introduction' : videos[i]?.title?.split(' ').slice(0, 3).join(' ')}`, videos: videos.slice(i, i + chunkSize) });
    }
    return modules;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: '#1a1410' }}>
        <div className="w-12 h-12 rounded-full border-t-2 border-r-2 border-[#c9a227] animate-spin" />
      </div>
    );
  }

  if (!course) return null;

  const modules = buildModules(course.videos);
  const firstName = user?.name?.split(' ')[0] || 'Learner';

  return (
    <div className="min-h-screen pt-[60px]" style={{ background: '#1a1410' }}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs mb-5 text-[#5c5040]">
          <Link to="/courses" className="hover:text-[#c9a227] transition-colors uppercase tracking-wider font-semibold">Courses</Link>
          <span>/</span>
          <span className="text-[#a09070] truncate max-w-xs">{course.title}</span>
        </div>

        {/* ── Welcome Banner (from design image) ──────────────── */}
        <div className="flex items-center gap-5 mb-6 px-6 py-5 rounded-xl border border-[rgba(201,162,39,0.15)]" style={{ background: 'linear-gradient(135deg, #1e1a12 0%, #252016 100%)' }}>
          <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-[rgba(201,162,39,0.35)] flex-shrink-0 bg-gradient-to-br from-[#c9a227] to-[#8a6a10] flex items-center justify-center text-[#0e0c07] font-bold text-xl">
            {user?.avatar ? <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" /> : firstName.charAt(0)}
          </div>
          <div>
            <p className="font-display text-xl font-semibold text-[#f0e8d0] leading-tight">
              Welcome{user?.name ? `, ${user.name}` : ''},
            </p>
            <p className="font-display text-base text-[#a09070] italic">to your exclusive curriculum.</p>
          </div>
          <div className="ml-auto flex-shrink-0">
            <div className="text-right">
              <p className="text-xs text-[#5c5040] uppercase tracking-widest mb-1">Course Progress</p>
              <p className="text-lg font-bold text-[#c9a227]">{progress.percentComplete || 0}%</p>
              <div className="w-32 mt-1">
                <div className="progress-luxury">
                  <div className="progress-luxury-fill" style={{ width: `${progress.percentComplete || 0}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

          {/* ── Left/Main Column ─────────────────────────────────── */}
          <div className="lg:col-span-8 space-y-4">

            {/* Video Player */}
            <div className="rounded-xl overflow-hidden border border-[rgba(201,162,39,0.15)] bg-[#0e0c07]" style={{ boxShadow: '0 16px 50px rgba(0,0,0,0.6)' }}>
              {!isPurchased ? (
                <div className="w-full flex flex-col items-center justify-center text-center p-10" style={{ paddingBottom: '20%', paddingTop: '20%', background: 'linear-gradient(135deg, #1e1a10, #2a2416)', position: 'relative' }}>
                  <div className="absolute inset-0 bg-black/60 z-0" />
                  <div className="z-10 relative">
                    <div className="text-4xl mb-4">🔒</div>
                    <h2 className="font-display text-2xl font-bold text-[#f0e8d0] mb-2">Premium Course</h2>
                    <p className="text-[#a09070] text-sm mb-6 max-w-sm mx-auto">Purchase this course to unlock all modules, videos, and the AI counselor.</p>
                    <button onClick={handlePurchase} disabled={purchasing} className="btn-gold px-8 py-3 text-sm rounded-lg shadow-[0_0_20px_rgba(201,162,39,0.4)] transition-all transform hover:scale-105">
                      {purchasing ? 'Processing...' : 'Purchase for $49.00'}
                    </button>
                  </div>
                </div>
              ) : activeVideo ? (
                <div className="relative w-full" style={{ paddingBottom: '56.25%', background: '#000' }}>
                  <iframe
                    key={activeVideo.youtubeId}
                    className="absolute inset-0 w-full h-full"
                    src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?rel=0&modestbranding=1`}
                    title={activeVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="w-full flex items-center justify-center text-4xl opacity-20" style={{ paddingBottom: '56.25%', background: '#0e0c07', position: 'relative' }}>
                  <div className="absolute inset-0 flex items-center justify-center">▷</div>
                </div>
              )}
            </div>

            {/* Video Controls */}
            <div className="luxury-card p-4">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="min-w-0">
                  <h1 className="font-display text-lg font-semibold text-[#f0e8d0] leading-snug">{activeVideo?.title || course.title}</h1>
                  <p className="text-xs text-[#5c5040] mt-1">{course.instructor} <span className="text-[#2a2416]">·</span> {activeVideo?.duration || ''}</p>
                </div>
                <button
                  onClick={() => markVideoComplete(activeVideo)}
                  disabled={isCompleted(activeVideo?.youtubeId)}
                  className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 font-display italic ${
                    isCompleted(activeVideo?.youtubeId)
                      ? 'bg-[rgba(16,185,129,0.1)] border border-[rgba(16,185,129,0.3)] text-[#10b981]'
                      : 'btn-gold'
                  }`}
                >
                  {isCompleted(activeVideo?.youtubeId) ? '✓ Module Complete' : 'Mark Module Complete'}
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="luxury-card overflow-hidden">
              <div className="flex" style={{ borderBottom: '1px solid rgba(201,162,39,0.08)' }}>
                {[{ id: 'about', label: 'Course Description' }, { id: 'notes', label: 'My Notes' }].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-5 py-3.5 text-xs font-semibold uppercase tracking-widest transition-all ${
                      activeTab === tab.id
                        ? 'text-[#c9a227] border-b-2 border-[#c9a227]'
                        : 'text-[#5c5040] hover:text-[#a09070]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="p-5">
                {activeTab === 'about' && (
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#f0e8d0] mb-2">Course Description</h3>
                    <p className="text-sm text-[#a09070] leading-relaxed mb-4">{course.description}</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {[
                        { label: 'Videos', value: course.videos?.length || 0 },
                        { label: 'Duration', value: course.totalDuration || '—' },
                        { label: 'Level', value: course.difficulty || 'Beginner' },
                        { label: 'Category', value: course.category || '—' },
                        { label: 'Enrolled', value: (course.enrolledCount || 0).toLocaleString() },
                        { label: 'Rating', value: `${course.rating?.toFixed(1) || '4.8'} ★` },
                      ].map(item => (
                        <div key={item.label} className="p-3 rounded-lg" style={{ background: 'rgba(255,235,180,0.04)', border: '1px solid rgba(201,162,39,0.08)' }}>
                          <p className="text-[10px] text-[#5c5040] uppercase tracking-wider mb-0.5">{item.label}</p>
                          <p className="text-sm font-semibold text-[#e8d5a0]">{item.value}</p>
                        </div>
                      ))}
                    </div>
                    {course.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-4">
                        {course.tags.map(tag => (
                          <span key={tag} className="text-[10px] px-3 py-1 rounded-full font-medium text-[#5c5040]" style={{ background: 'rgba(255,235,180,0.04)', border: '1px solid rgba(201,162,39,0.1)' }}>{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {activeTab === 'notes' && (
                  <div>
                    <form onSubmit={addNote} className="mb-4">
                      <textarea
                        value={noteInput}
                        onChange={e => setNoteInput(e.target.value)}
                        placeholder="Capture your insights for this lesson..."
                        rows={3}
                        className="input-luxury w-full px-4 py-3 text-sm resize-none mb-2"
                      />
                      <button type="submit" className="btn-gold text-xs px-5 py-2 rounded-lg font-semibold">+ Save Note</button>
                    </form>
                    <div className="space-y-3">
                      {notes.length === 0
                        ? <p className="text-xs text-[#3a3028] text-center py-6 uppercase tracking-wider">No notes yet</p>
                        : notes.map(note => (
                          <div key={note._id} className="p-3.5 rounded-lg flex gap-3" style={{ background: 'rgba(255,235,180,0.03)', border: '1px solid rgba(201,162,39,0.08)' }}>
                            <p className="text-sm text-[#a09070] flex-1 leading-relaxed">{note.content}</p>
                            <button onClick={() => deleteNote(note._id)} className="text-[#3a3028] hover:text-red-400 transition-colors text-xs flex-shrink-0">✕</button>
                          </div>
                        ))
                      }
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* ── Right Sidebar — Module Tree ───────────────────────── */}
          <div className="lg:col-span-4">
            <div className="luxury-card overflow-hidden sticky top-20">
              <div className="p-4" style={{ borderBottom: '1px solid rgba(201,162,39,0.08)' }}>
                <p className="text-[10px] font-bold text-[#5c5040] uppercase tracking-widest mb-1">Curriculum</p>
                <p className="text-sm font-semibold text-[#f0e8d0]">{course.videos?.length} Lessons · {course.totalDuration}</p>
                <div className="mt-2.5">
                  <div className="progress-luxury">
                    <div className="progress-luxury-fill" style={{ width: `${progress.percentComplete || 0}%` }} />
                  </div>
                  <p className="text-[10px] text-[#5c5040] mt-1">{progress.completedVideos?.length || 0} of {course.videos?.length} complete</p>
                </div>
              </div>

              <div className="overflow-y-auto" style={{ maxHeight: '65vh' }}>
                {modules.map((mod, modIdx) => (
                  <div key={modIdx}>
                    {/* Module header */}
                    <button
                      onClick={() => setExpandedModule(expandedModule === modIdx ? -1 : modIdx)}
                      className="w-full flex items-center justify-between px-4 py-3.5 text-left transition-all hover:bg-[rgba(201,162,39,0.05)]"
                      style={{ borderBottom: '1px solid rgba(201,162,39,0.06)' }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 ${
                          mod.videos.every(v => isCompleted(v.youtubeId))
                            ? 'bg-[rgba(201,162,39,0.2)] border border-[rgba(201,162,39,0.4)]'
                            : 'border border-[rgba(255,235,180,0.12)]'
                        }`}>
                          {mod.videos.every(v => isCompleted(v.youtubeId)) && (
                            <span className="text-[#c9a227] text-[9px] font-bold">✓</span>
                          )}
                        </div>
                        <span className="text-xs font-semibold text-[#f0e8d0] truncate">{mod.title}</span>
                      </div>
                      <span className="text-[#5c5040] text-xs flex-shrink-0 ml-2">{expandedModule === modIdx ? '∧' : '∨'}</span>
                    </button>

                    {/* Module lessons */}
                    {expandedModule === modIdx && mod.videos.map((video, vidIdx) => (
                      <button
                        key={video.youtubeId}
                        onClick={() => setActiveVideo(video)}
                        className={`w-full flex items-center gap-3 px-5 py-3 text-left transition-all module-item ${
                          activeVideo?.youtubeId === video.youtubeId ? 'active' : ''
                        }`}
                        style={{ borderBottom: '1px solid rgba(201,162,39,0.04)', borderLeft: activeVideo?.youtubeId === video.youtubeId ? '2px solid #c9a227' : '2px solid transparent' }}
                      >
                        {/* Circle indicator */}
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 border text-[9px] font-bold ${
                          isCompleted(video.youtubeId)
                            ? 'bg-[#c9a227] border-[#c9a227] text-[#0e0c07]'
                            : activeVideo?.youtubeId === video.youtubeId
                            ? 'border-[#c9a227] text-[#c9a227]'
                            : 'border-[rgba(255,235,180,0.15)] text-[#5c5040]'
                        }`}>
                          {isCompleted(video.youtubeId) ? '✓' : vidIdx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs leading-snug font-medium truncate ${
                            activeVideo?.youtubeId === video.youtubeId ? 'text-[#c9a227]' : 'text-[#a09070]'
                          }`}>{video.title}</p>
                          <p className="text-[9px] text-[#3a3028] mt-0.5">{video.duration}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* AI Counselor floating panel */}
      <AICounselor showCounselor={showCounselor} setShowCounselor={setShowCounselor} courseTitle={course?.title} />
    </div>
  );
};

export default CourseDetailPage;
