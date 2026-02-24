import React, { useState, useEffect } from 'react';
import {
  Users, UserPlus, BarChart3, Home, Search,
  ChevronRight, Trash2, Save, X, Plus, Settings, GraduationCap
} from 'lucide-react';

// Default Settings
const DEFAULT_SETTINGS = {
  streams: ['Maths', 'Science', 'IT', 'Arts'],
  streamModules: {
    'Maths': ['Algebra', 'Calculus', 'Statistics'],
    'Science': ['Physics', 'Chemistry', 'Biology'],
    'IT': ['Programming', 'Database', 'Web Dev'],
    'Arts': ['History', 'Aesthetics', 'Literature']
  }
};

const getInitials = (name = '') =>
  name.split(' ').map(n => n[0] || '').join('').slice(0, 2).toUpperCase();

const calculateAverage = (marks = [0, 0, 0]) =>
  (marks.reduce((a, b) => a + Number(b), 0) / 3).toFixed(2);

const calculateGrade = (avg) => {
  if (avg >= 80) return 'Distinction';
  if (avg >= 70) return 'Merit';
  if (avg >= 40) return 'Pass';
  return 'Fail';
};

const AVATAR_COLORS = ['#7baed4', '#74b49b', '#f4a261', '#e76f51', '#a8dadc', '#9b89b4'];
const getAvatarColor = (name = '') => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];

const App = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [streamFilter, setStreamFilter] = useState('All');
  const [editingStudent, setEditingStudent] = useState(null);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const maxCapacity = 100;

  // Load from localStorage (with safe fallbacks)
  useEffect(() => {
    try {
      const savedStudents = localStorage.getItem('sms_students');
      if (savedStudents) setStudents(JSON.parse(savedStudents));
    } catch (e) { /* ignore corrupt data */ }

    try {
      const savedSettings = localStorage.getItem('sms_settings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        setSettings({
          streams: parsed.streams || DEFAULT_SETTINGS.streams,
          streamModules: parsed.streamModules || DEFAULT_SETTINGS.streamModules
        });
      }
    } catch (e) { /* ignore corrupt data */ }
  }, []);

  useEffect(() => {
    localStorage.setItem('sms_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('sms_settings', JSON.stringify(settings));
  }, [settings]);

  // Student Actions
  const addStudent = (id, name, stream) => {
    if (students.length >= maxCapacity) { alert('No seats available.'); return; }
    if (id.length !== 8) { alert('Student ID must be exactly 8 characters.'); return; }
    if (students.find(s => s.id === id)) { alert('A student with this ID already exists.'); return; }
    setStudents(prev => [...prev, {
      id, name,
      stream: stream || settings.streams[0],
      marks: [0, 0, 0],
      attendance: false,
      createdAt: new Date().toISOString()
    }]);
    setActiveTab('students');
  };

  const deleteStudent = (id) => {
    if (window.confirm('Delete this student?')) {
      setStudents(prev => prev.filter(s => s.id !== id));
      setEditingStudent(null);
    }
  };

  const toggleAttendance = (id, e) => {
    e.stopPropagation();
    setStudents(prev => prev.map(s => s.id === id ? { ...s, attendance: !s.attendance } : s));
  };

  const getModulesForStream = (stream) =>
    (settings.streamModules && settings.streamModules[stream]) || ['Module 1', 'Module 2', 'Module 3'];

  // Home view
  const HomeView = () => (
    <div className="animate-up">
      <div className="card" style={{ background: 'linear-gradient(135deg, #a7c7e7 0%, #7baed4 100%)', color: 'white', marginBottom: '16px' }}>
        <h1 style={{ fontSize: '26px', marginBottom: '6px' }}>Hello! 👋</h1>
        <p style={{ opacity: 0.9 }}>Welcome to Student Management</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ color: 'var(--primary-dark)', fontSize: '28px', marginBottom: '4px' }}>{students.length}</h3>
          <p style={{ fontSize: '12px', color: 'var(--text-light)' }}>Registered</p>
        </div>
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ color: 'var(--primary-dark)', fontSize: '28px', marginBottom: '4px' }}>{maxCapacity - students.length}</h3>
          <p style={{ fontSize: '12px', color: 'var(--text-light)' }}>Seats Left</p>
        </div>
      </div>

      <div className="card" onClick={() => setActiveTab('add')} style={{ cursor: 'pointer' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ padding: '10px', background: 'var(--primary)', borderRadius: '12px', color: 'white' }}>
            <UserPlus size={22} />
          </div>
          <div style={{ flex: 1 }}>
            <h4 style={{ fontSize: '15px' }}>Quick Register</h4>
            <p style={{ fontSize: '12px', color: 'var(--text-light)' }}>Add a new student to the system</p>
          </div>
          <ChevronRight size={20} color="#ddd" />
        </div>
      </div>

      {/* Stream Summary */}
      <h3 style={{ margin: '20px 0 12px', fontSize: '15px' }}>Streams</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        {settings.streams.map(stream => {
          const count = students.filter(s => s.stream === stream).length;
          return (
            <div key={stream} className="card" style={{ marginBottom: 0, cursor: 'pointer' }}
              onClick={() => { setStreamFilter(stream); setActiveTab('students'); }}>
              <p style={{ fontWeight: '700', color: 'var(--primary-dark)', marginBottom: '2px' }}>{stream}</p>
              <p style={{ fontSize: '12px', color: 'var(--text-light)' }}>{count} student{count !== 1 ? 's' : ''}</p>
            </div>
          );
        })}
      </div>
    </div>
  );

  // Student List View
  const StudentListView = () => {
    const [localQuery, setLocalQuery] = useState(searchQuery);

    const applySearch = () => setSearchQuery(localQuery);

    const filtered = students
      .filter(s =>
        (streamFilter === 'All' || s.stream === streamFilter) &&
        (s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.id.includes(searchQuery))
      )
      .sort((a, b) => a.name.localeCompare(b.name));

    return (
      <div className="animate-up">
        {/* Stream Filter */}
        <div className="pill-group" style={{ marginBottom: '16px' }}>
          {['All', ...settings.streams].map(s => (
            <div key={s} className={`pill ${streamFilter === s ? 'active' : ''}`}
              onClick={() => setStreamFilter(s)}>
              {s}
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="input-group" style={{ position: 'relative', marginBottom: '8px' }}>
          <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)', cursor: 'pointer', zIndex: 1 }} onClick={applySearch} />
          <input
            type="text"
            placeholder="Search name or ID, then press Enter…"
            value={localQuery}
            onChange={e => setLocalQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && applySearch()}
            style={{ paddingLeft: '45px' }}
          />
        </div>

        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-light)' }}>
            <Users size={48} style={{ opacity: 0.15, marginBottom: '12px' }} />
            <p>No students found</p>
          </div>
        ) : (
          filtered.map(student => (
            <div key={student.id} className="card" onClick={() => setEditingStudent(student)}>
              <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                <div className="avatar" style={{ background: getAvatarColor(student.name) }}>
                  {getInitials(student.name)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px', flexWrap: 'wrap' }}>
                    <h4 style={{ fontSize: '15px' }}>{student.name}</h4>
                    <span className="badge badge-stream">{student.stream}</span>
                  </div>
                  <p style={{ fontSize: '12px', color: 'var(--text-light)' }}>ID: {student.id}</p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-end', flexShrink: 0 }}>
                  <div className={`badge badge-attendance ${student.attendance ? 'present' : 'absent'}`}
                    onClick={e => toggleAttendance(student.id, e)}>
                    {student.attendance ? 'Present' : 'Absent'}
                  </div>
                  <div style={{
                    padding: '3px 10px', borderRadius: '20px', fontSize: '10px', fontWeight: 'bold',
                    background: student.marks.some(m => Number(m) > 0) ? 'var(--success)' : '#f1f5f9',
                    color: student.marks.some(m => Number(m) > 0) ? '#166534' : 'var(--text-light)'
                  }}>
                    {student.marks.every(m => Number(m) === 0) ? 'Pending' : calculateGrade(calculateAverage(student.marks))}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    );
  };

  // Add Student View
  const AddStudentView = () => {
    const [id, setId] = useState('');
    const [name, setName] = useState('');
    const [stream, setStream] = useState(settings.streams[0]);

    const handleSubmit = (e) => {
      e.preventDefault();
      addStudent(id, name, stream);
      setId('');
      setName('');
    };

    const modules = getModulesForStream(stream);

    return (
      <div className="animate-up">
        <h2 style={{ marginBottom: '24px' }}>Register Student</h2>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Student ID (8 characters)</label>
            <input type="text" value={id} onChange={e => setId(e.target.value)}
              placeholder="e.g. 20231234" required maxLength={8} />
          </div>
          <div className="input-group">
            <label>Full Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)}
              placeholder="e.g. Adithi" required />
          </div>
          <div className="input-group">
            <label>Stream</label>
            <div className="pill-group">
              {settings.streams.map(s => (
                <div key={s} className={`pill ${stream === s ? 'active' : ''}`} onClick={() => setStream(s)}>
                  {s}
                </div>
              ))}
            </div>
          </div>
          {/* Module Preview */}
          <div style={{ padding: '12px 16px', background: 'var(--accent)', borderRadius: 'var(--radius-md)', marginBottom: '20px' }}>
            <p style={{ fontSize: '11px', color: 'var(--text-light)', marginBottom: '4px' }}>Modules for {stream}:</p>
            <p style={{ fontSize: '13px', fontWeight: '600', color: 'var(--primary-dark)' }}>
              {modules.join(' · ')}
            </p>
          </div>
          <button type="submit" className="btn" style={{ width: '100%' }}>
            Complete Registration
          </button>
        </form>
      </div>
    );
  };

  // Report View
  const ReportView = () => {
    const sorted = [...students].sort((a, b) => calculateAverage(b.marks) - calculateAverage(a.marks));
    const withMarks = students.filter(s => s.marks.some(m => Number(m) > 0));
    const allPassCount = students.filter(s => s.marks.every(m => Number(m) >= 40) && s.marks.some(m => Number(m) > 0)).length;
    const presentCount = students.filter(s => s.attendance).length;

    const grades = ['Distinction', 'Merit', 'Pass', 'Fail'];
    const distribution = grades.map(g => withMarks.filter(s => calculateGrade(calculateAverage(s.marks)) === g).length);
    const maxVal = Math.max(...distribution, 1);

    return (
      <div className="animate-up">
        {/* Summary Card */}
        <div className="card" style={{ background: 'linear-gradient(135deg, #a7c7e7 0%, #7baed4 100%)', color: 'white' }}>
          <h4 style={{ marginBottom: '12px' }}>System Overview</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', textAlign: 'center' }}>
            <div>
              <p style={{ fontSize: '22px', fontWeight: 'bold' }}>{students.length}</p>
              <p style={{ fontSize: '10px', opacity: 0.8 }}>Total</p>
            </div>
            <div>
              <p style={{ fontSize: '22px', fontWeight: 'bold' }}>{allPassCount}</p>
              <p style={{ fontSize: '10px', opacity: 0.8 }}>All Pass</p>
            </div>
            <div>
              <p style={{ fontSize: '22px', fontWeight: 'bold' }}>{presentCount}</p>
              <p style={{ fontSize: '10px', opacity: 0.8 }}>Present</p>
            </div>
          </div>
        </div>

        {/* Grade Chart */}
        <div className="card">
          <h4 style={{ marginBottom: '16px' }}>Grade Distribution</h4>
          <div style={{ display: 'flex', alignItems: 'flex-end', height: '120px', gap: '10px', marginBottom: '8px' }}>
            {distribution.map((val, i) => (
              <div key={grades[i]} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', height: '100%', justifyContent: 'flex-end' }}>
                <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text)' }}>{val > 0 ? val : ''}</span>
                <div style={{
                  width: '100%',
                  height: `${(val / maxVal) * 80}%`,
                  minHeight: val > 0 ? '8px' : '0',
                  background: ['#a7c7e7', '#7baed4', '#bbf7d0', '#fca5a5'][i],
                  borderRadius: '8px 8px 0 0',
                  transition: 'height 0.8s ease'
                }} />
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            {grades.map((g, i) => (
              <div key={g} style={{ flex: 1, textAlign: 'center', fontSize: '9px', color: 'var(--text-light)', fontWeight: '600' }}>{g}</div>
            ))}
          </div>
        </div>

        {/* Leaderboard */}
        <h3 style={{ margin: '20px 0 12px', fontSize: '15px' }}>Leaderboard</h3>
        {sorted.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-light)', fontSize: '13px' }}>
            No students to rank yet.
          </div>
        ) : sorted.map((s, i) => (
          <div key={s.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div className="avatar" style={{ background: i === 0 ? '#fbbf24' : i === 1 ? '#94a3b8' : i === 2 ? '#cd7c3a' : 'var(--primary)', flexShrink: 0 }}>
              {i + 1}
            </div>
            <div style={{ flex: 1 }}>
              <h5 style={{ fontSize: '14px' }}>{s.name}</h5>
              <p style={{ fontSize: '11px', color: 'var(--text-light)' }}>{s.stream} · Avg: {calculateAverage(s.marks)}%</p>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // Edit Modal
  const EditModal = () => {
    if (!editingStudent) return null;
    const [marks, setMarks] = useState([...editingStudent.marks]);
    const [name, setName] = useState(editingStudent.name);
    const modules = getModulesForStream(editingStudent.stream);

    const handleSave = () => {
      setStudents(prev => prev.map(s => s.id === editingStudent.id ? { ...s, name, marks } : s));
      setEditingStudent(null);
    };

    return (
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        background: 'rgba(100, 140, 180, 0.3)', backdropFilter: 'blur(6px)',
        zIndex: 100, display: 'flex', alignItems: 'flex-end'
      }} onClick={() => setEditingStudent(null)}>
        <div className="animate-up" onClick={e => e.stopPropagation()} style={{
          background: 'white', width: '100%', padding: '28px 28px 36px',
          borderTopLeftRadius: '32px', borderTopRightRadius: '32px',
          maxHeight: '90vh', overflowY: 'auto'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h3>Edit Student</h3>
              <span className="badge badge-stream" style={{ marginTop: '4px', display: 'inline-block' }}>{editingStudent.stream}</span>
            </div>
            <button onClick={() => setEditingStudent(null)} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px' }}>
              <X color="var(--text-light)" />
            </button>
          </div>

          <div className="input-group">
            <label>Name</label>
            <input value={name} onChange={e => setName(e.target.value)} />
          </div>

          <label style={{ display: 'block', marginBottom: '10px', fontSize: '14px', color: 'var(--text-light)', fontWeight: '500' }}>Marks</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '20px' }}>
            {[0, 1, 2].map(i => (
              <div key={i} className="input-group" style={{ marginBottom: 0 }}>
                <label style={{ fontSize: '11px' }}>{modules[i] || `Module ${i + 1}`}</label>
                <input type="number" value={marks[i]} min={0} max={100}
                  onChange={e => {
                    const nm = [...marks];
                    nm[i] = Math.min(100, Math.max(0, parseInt(e.target.value || '0')));
                    setMarks(nm);
                  }} />
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }} onClick={handleSave}>
              <Save size={16} /> Save
            </button>
            <button style={{ padding: '12px 16px', borderRadius: '20px', border: 'none', background: '#fef2f2', color: '#ef4444', cursor: 'pointer' }}
              onClick={() => deleteStudent(editingStudent.id)}>
              <Trash2 size={20} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Settings View
  const SettingsView = () => {
    const [activeStream, setActiveStream] = useState(settings.streams[0]);
    const [localModules, setLocalModules] = useState(
      getModulesForStream(settings.streams[0])
    );

    const switchStream = (s) => {
      setActiveStream(s);
      setLocalModules(getModulesForStream(s));
    };

    const saveModules = () => {
      setSettings(prev => ({
        ...prev,
        streamModules: { ...prev.streamModules, [activeStream]: [...localModules] }
      }));
    };

    return (
      <div className="animate-up">
        <h2 style={{ marginBottom: '24px' }}>Settings</h2>

        <div className="card">
          <h4 style={{ marginBottom: '6px' }}>Stream Modules</h4>
          <p style={{ fontSize: '12px', color: 'var(--text-light)', marginBottom: '16px' }}>
            Select a stream and rename its modules.
          </p>

          <div className="pill-group" style={{ marginBottom: '20px' }}>
            {settings.streams.map(s => (
              <div key={s} className={`pill ${activeStream === s ? 'active' : ''}`} onClick={() => switchStream(s)}>
                {s}
              </div>
            ))}
          </div>

          {[0, 1, 2].map(i => (
            <div key={i} className="input-group">
              <label>Module {i + 1}</label>
              <input
                value={localModules[i] || ''}
                onChange={e => {
                  const updated = [...localModules];
                  updated[i] = e.target.value;
                  setLocalModules(updated);
                }}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); saveModules(); } }}
                placeholder="e.g. Physics"
              />
            </div>
          ))}
          <button className="btn" style={{ width: '100%' }} onClick={saveModules}>
            Save Modules
          </button>
        </div>

        <div style={{ textAlign: 'center', color: 'var(--text-light)', fontSize: '11px', marginTop: '48px', paddingBottom: '20px' }}>
          <GraduationCap size={28} style={{ margin: '0 auto 8px', opacity: 0.2, display: 'block' }} />
          <p>Student Management System v2.0</p>
        </div>
      </div>
    );
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h2 style={{ color: 'var(--primary-dark)', fontWeight: '800' }}>EduSync</h2>
        <div
          onClick={() => setActiveTab('add')}
          style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <Plus size={22} color="var(--primary-dark)" />
        </div>
      </header>

      <main className="content">
        {activeTab === 'home' && <HomeView />}
        {activeTab === 'students' && <StudentListView />}
        {activeTab === 'add' && <AddStudentView />}
        {activeTab === 'report' && <ReportView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>

      <nav className="bottom-nav">
        {[
          { id: 'home', icon: <Home size={22} />, label: 'Home' },
          { id: 'students', icon: <Users size={22} />, label: 'Students' },
          { id: 'add', icon: <UserPlus size={22} />, label: 'Add' },
          { id: 'report', icon: <BarChart3 size={22} />, label: 'Report' },
          { id: 'settings', icon: <Settings size={22} />, label: 'Settings' },
        ].map(tab => (
          <button key={tab.id} className={`nav-item ${activeTab === tab.id ? 'active' : ''}`} onClick={() => setActiveTab(tab.id)}>
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      <EditModal />
    </div>
  );
};

export default App;
