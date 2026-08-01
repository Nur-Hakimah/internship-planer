import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  CheckCircle2,
  Circle,
  ClipboardCopy,
  Moon,
  Plus,
  Sparkles,
  SquarePen,
  Sun,
  X
} from 'lucide-react';
import { translations, defaultLanguage } from './translations';
import LocalCompanyAutocomplete from './components/LocalCompanyAutocomplete';
import NotificationBar from './components/NotificationBar';
import AuthModal from './components/AuthModal';
import DashboardSummary from './components/DashboardSummary';
import ErrorBoundary from './components/ErrorBoundary';

const STORAGE_KEY = 'internship-planner-apps';
const CUSTOM_COMPANIES_KEY = 'internship-planner-custom-companies';
const USER_KEY = 'internship-planner-user';
const THEME_KEY = 'internship-planner-theme';

const defaultApps = [];

const companyDatabase = [
  { name: 'Shopee', location: 'Kuala Lumpur', website: 'https://careers.shopee.com' },
  { name: 'Grab', location: 'Petaling Jaya', website: 'https://grab.careers' },
  { name: 'Lazada', location: 'Kuala Lumpur', website: 'https://careers.lazada.com' },
  { name: 'Carsome', location: 'Kuala Lumpur', website: 'https://www.carsome.com/careers' },
  { name: 'Foodpanda', location: 'Kuala Lumpur', website: 'https://foodpanda.com' },
  { name: 'Touch ’n Go Digital', location: 'Kuala Lumpur', website: 'https://tngdigital.com.my' },
  { name: 'Maybank', location: 'Kuala Lumpur', website: 'https://www.maybank.com' },
  { name: 'CIMB', location: 'Kuala Lumpur', website: 'https://www.cimb.com' },
  { name: 'RHB', location: 'Kuala Lumpur', website: 'https://www.rhbgroup.com' },
  { name: 'Hong Leong Bank', location: 'Kuala Lumpur', website: 'https://www.hlb.com.my' },
  { name: 'GXBank', location: 'Kuala Lumpur', website: 'https://gxbank.com.my' },
  { name: 'Public Bank', location: 'Kuala Lumpur', website: 'https://www.publicbank.com.my' },
  { name: 'PwC Malaysia', location: 'Kuala Lumpur', website: 'https://www.pwc.com/my' },
  { name: 'EY Malaysia', location: 'Kuala Lumpur', website: 'https://www.ey.com/my' },
  { name: 'Deloitte Malaysia', location: 'Kuala Lumpur', website: 'https://www.deloitte.com/my' },
  { name: 'KPMG Malaysia', location: 'Kuala Lumpur', website: 'https://kpmg.com/my' },
  { name: 'Maxis', location: 'Kuala Lumpur', website: 'https://www.maxis.com.my' },
  { name: 'CelcomDigi', location: 'Kuala Lumpur', website: 'https://www.celcomdigi.com' },
  { name: 'Telekom Malaysia (TM)', location: 'Kuala Lumpur', website: 'https://www.tm.com.my' },
  { name: 'Intel', location: 'Penang', website: 'https://www.intel.com' },
  { name: 'Micron', location: 'Penang', website: 'https://www.micron.com' },
  { name: 'Experian', location: 'Kuala Lumpur', website: 'https://www.experian.com.my' },
  { name: 'Petronas', location: 'Kuala Lumpur', website: 'https://www.petronas.com' },
  { name: 'AirAsia', location: 'Sepang', website: 'https://careers.airasia.com' }
];

const baseDocuments = [
  { key: 'supportLetter', label: 'supportLetter', required: true },
  { key: 'transcript', label: 'transcript', required: true },
  { key: 'resume', label: 'resume', required: true },
  { key: 'coverLetter', label: 'coverLetter', required: true },
  { key: 'portfolio', label: 'portfolio', required: false }
];

const statusStyles = {
  'Draft / Preparing': 'bg-slate-200 text-slate-700',
  'Draf / Sedang Disediakan': 'bg-slate-200 text-slate-700',
  Submitted: 'bg-blue-100 text-blue-700',
  Dihantar: 'bg-blue-100 text-blue-700',
  'Interview Scheduled': 'bg-violet-100 text-violet-700',
  'Temuduga Dijadualkan': 'bg-violet-100 text-violet-700',
  'Offer Accepted': 'bg-emerald-100 text-emerald-700',
  'Offer Diterima': 'bg-emerald-100 text-emerald-700',
  Rejected: 'bg-rose-100 text-rose-700',
  Ditolak: 'bg-rose-100 text-rose-700'
};

const modalBaseState = {
  companyName: '',
  role: '',
  location: '',
  website: '',
  status: 'Draft / Preparing',
  appliedDate: '',
  notes: '',
  interviewDate: '',
  interviewTime: '',
  platform: 'Google Meet',
  meetingLink: '',
  prepNotes: '',
  documents: baseDocuments.map((doc) => ({ ...doc, checked: false })),
  customDocuments: []
};

function App() {
  const [language, setLanguage] = useState(defaultLanguage);
  const [theme, setTheme] = useState(() => {
    const stored = localStorage.getItem(THEME_KEY);
    return stored || 'light';
  });
  const [applications, setApplications] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : defaultApps;
  });
  const [customCompanies, setCustomCompanies] = useState(() => {
    const stored = localStorage.getItem(CUSTOM_COMPANIES_KEY);
    return stored ? JSON.parse(stored) : [];
  });
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(USER_KEY);
    return stored ? JSON.parse(stored) : null;
  });
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(modalBaseState);
  const [companyQuery, setCompanyQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const t = translations[language];

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
  }, [applications]);

  useEffect(() => {
    localStorage.setItem(CUSTOM_COMPANIES_KEY, JSON.stringify(customCompanies));
  }, [customCompanies]);

  useEffect(() => {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const companyCatalog = useMemo(() => [...companyDatabase, ...customCompanies], [customCompanies]);

  const suggestions = useMemo(() => {
    const q = companyQuery.trim().toLowerCase();
    if (!q) return companyCatalog.slice(0, 8);
    return companyCatalog.filter((company) => company.name.toLowerCase().startsWith(q));
  }, [companyCatalog, companyQuery]);

  const progressPercent = useMemo(() => {
    const docs = formData.documents.concat(formData.customDocuments);
    if (!docs.length) return 0;
    const completed = docs.filter((doc) => doc.checked).length;
    return Math.round((completed / docs.length) * 100);
  }, [formData.documents, formData.customDocuments]);

  const reminders = useMemo(() => {
    const alerts = [];
    applications.forEach((app) => {
      if (app.interviewDate) {
        const interviewDateTime = new Date(`${app.interviewDate}T${app.interviewTime || '09:00'}`);
        const now = new Date();
        const diffHours = (interviewDateTime - now) / (1000 * 60 * 60);
        if (diffHours <= 24 && diffHours > 0) {
          alerts.push({ type: 'interview', message: `${app.companyName}: ${t.nextInterview}` });
        }
      }
      const appliedDate = new Date(app.appliedDate || app.createdAt || Date.now());
      const daysSince = Math.floor((Date.now() - appliedDate.getTime()) / (1000 * 60 * 60 * 24));
      if (daysSince > 14 && app.status !== 'Rejected' && app.status !== 'Ditolak') {
        alerts.push({ type: 'followup', message: `${app.companyName}: ${t.followUpReminder}` });
      }
    });
    return alerts;
  }, [applications, t]);

  const openAddModal = () => {
    setEditingId(null);
    setFormData(modalBaseState);
    setCompanyQuery('');
    setIsModalOpen(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formData.companyName || !formData.role) return;

    const sanitizedCompanyName = String(formData.companyName).replace(/[<>]/g, '').trim();
    const sanitizedNotes = String(formData.notes || '').replace(/[<>]/g, '').trim();
    const sanitizedWebsite = String(formData.website || '').replace(/[<>]/g, '').trim();
    const sanitizedMeetingLink = String(formData.meetingLink || '').replace(/[<>]/g, '').trim();
    const sanitizedPrepNotes = String(formData.prepNotes || '').replace(/[<>]/g, '').trim();

    const application = {
      id: editingId || crypto.randomUUID(),
      ...formData,
      companyName: sanitizedCompanyName,
      notes: sanitizedNotes,
      website: sanitizedWebsite,
      meetingLink: sanitizedMeetingLink,
      prepNotes: sanitizedPrepNotes,
      createdAt: new Date().toISOString(),
      userId: user?.id || 'guest'
    };

    try {
      if (editingId) {
        setApplications((prev) => prev.map((item) => (item.id === editingId ? application : item)));
      } else {
        setApplications((prev) => [application, ...prev]);
      }
    } catch (error) {
      console.error('Failed to save application', error);
    }

    setIsModalOpen(false);
    setEditingId(null);
    setFormData(modalBaseState);
  };

  const handleEdit = (application) => {
    setEditingId(application.id);
    setFormData({ ...application });
    setCompanyQuery(application.companyName);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    setApplications((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleDocument = (key) => {
    setFormData((prev) => ({
      ...prev,
      documents: prev.documents.map((doc) => (doc.key === key ? { ...doc, checked: !doc.checked } : doc)),
      customDocuments: prev.customDocuments.map((doc) => (doc.key === key ? { ...doc, checked: !doc.checked } : doc))
    }));
  };

  const addCustomDocument = () => {
    const label = window.prompt(t.customDocument);
    if (!label) return;
    const key = `custom-${Date.now()}`;
    setFormData((prev) => ({
      ...prev,
      customDocuments: [...prev.customDocuments, { key, label, checked: false, custom: true }]
    }));
  };

  const handleCompanySelect = (company) => {
    setCompanyQuery(company.name);
    setFormData((prev) => ({
      ...prev,
      companyName: company.name,
      location: company.location,
      website: company.website
    }));
  };

  const handleAddCustomCompany = () => {
    const value = companyQuery.trim();
    if (!value) return;
    const normalized = value.trim();
    setCustomCompanies((prev) => {
      const exists = prev.some((company) => company.name.toLowerCase() === normalized.toLowerCase());
      return exists ? prev : [...prev, { name: normalized, location: '', website: '' }];
    });
    setCompanyQuery(normalized);
    setFormData((prev) => ({
      ...prev,
      companyName: normalized,
      location: '',
      website: ''
    }));
  };

  const handleCopy = async (template) => {
    try {
      await navigator.clipboard.writeText(template);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard failures
    }
  };

  const handleAuth = (authUser) => {
    const nextUser = {
      id: authUser.email || authUser.phone || `guest-${Date.now()}`,
      ...authUser
    };
    setUser(nextUser);
  };

  const handleLogout = () => {
    setUser(null);
  };

  const handleAvatarChange = (avatar) => {
    setUser((prev) => (prev ? { ...prev, avatar } : prev));
  };

  const followUpTemplate = language === 'en'
    ? 'Hi [Hiring Manager],\n\nThank you for considering my application for the [Role] position. I wanted to follow up and kindly ask if there is any update on the status of my application. I am very interested in contributing to your team and would appreciate any update you can share.\n\nBest regards,\n[Your Name]'
    : 'Hai [Hiring Manager],\n\nTerima kasih kerana mempertimbangkan permohonan saya untuk jawatan [Role]. Saya ingin menghubungi semula dan memohon jika terdapat sebarang kemas kini mengenai status permohonan saya. Saya sangat berminat untuk menyumbang kepada pasukan anda dan mengalu-alukan sebarang kemas kini yang boleh dikongsi.\n\nYang ikhlas,\n[Nama Anda]';

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(244,208,255,0.35),_transparent_25%),radial-gradient(circle_at_top_right,_rgba(191,219,254,0.35),_transparent_25%)] p-4 text-slate-700 transition-colors dark:bg-slate-950 dark:text-slate-100 md:p-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="flex flex-col gap-4 rounded-[32px] border border-white/70 bg-white/80 p-6 shadow-[0_20px_80px_-30px_rgba(15,23,42,0.35)] backdrop-blur dark:border-slate-700 dark:bg-slate-900 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.25em] text-violet-500">
              <Sparkles size={16} /> {t.title}
            </div>
            <h1 className="text-3xl font-semibold text-slate-800 dark:text-white">{t.subtitle}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="rounded-full bg-slate-100 p-2 text-slate-700 dark:bg-slate-800 dark:text-slate-100"
              aria-label={t.themeToggle}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button onClick={() => setIsAuthOpen(true)} className="rounded-full bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-100">
              {user ? (user.name || user.email || 'User') : t.login}
            </button>
            {user && (
              <button onClick={handleLogout} className="rounded-full bg-rose-100 px-3 py-2 text-sm font-medium text-rose-700">
                {t.logout}
              </button>
            )}
            <button
              onClick={() => setLanguage('en')}
              className={`rounded-full px-4 py-2 text-sm font-medium ${language === 'en' ? 'bg-slate-800 text-white dark:bg-slate-700' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-200'}`}
            >
              EN
            </button>
            <button
              onClick={() => setLanguage('bm')}
              className={`rounded-full px-4 py-2 text-sm font-medium ${language === 'bm' ? 'bg-slate-800 text-white dark:bg-slate-700' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-200'}`}
            >
              BM
            </button>
          </div>
        </header>

        <section className="rounded-[28px] border border-white/70 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-900 md:p-6">
          {reminders.length > 0 && (
            <div className="mb-4 flex flex-col gap-2">
              {reminders.map((item, idx) => (
                <div key={`${item.type}-${idx}`} className={`rounded-2xl border px-4 py-3 text-sm ${item.type === 'interview' ? 'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-200' : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'}`}>
                  {item.message}
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-white">{t.documentChecklist}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">{t.progress}: {progressPercent}%</p>
            </div>
            <button onClick={openAddModal} className="flex items-center gap-2 rounded-full bg-slate-800 px-4 py-2 text-sm font-medium text-white dark:bg-slate-700">
              <Plus size={16} /> {t.addApp}
            </button>
          </div>
        </section>

        <DashboardSummary applications={applications} language={language} t={t} />
        <NotificationBar applications={applications} language={language} t={t} onCopyTemplate={() => handleCopy(followUpTemplate)} />

        {applications.length === 0 ? (
          <section className="rounded-[32px] border border-dashed border-slate-300 bg-white/70 p-10 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-violet-100 text-violet-600">
              <Briefcase size={28} />
            </div>
            <h3 className="text-2xl font-semibold text-slate-800 dark:text-white">{t.emptyTitle}</h3>
            <p className="mt-2 text-slate-500 dark:text-slate-400">{t.emptyText}</p>
            <button onClick={openAddModal} className="mt-6 rounded-full bg-slate-800 px-5 py-3 font-medium text-white dark:bg-slate-700">
              {t.addApp}
            </button>
          </section>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
            <section className="space-y-4">
              {applications.map((app) => (
                <article key={app.id} className="rounded-[28px] border border-white/70 bg-white/80 p-5 shadow-[0_18px_60px_-28px_rgba(15,23,42,0.28)] dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                        <BookOpen size={16} /> {app.role}
                      </div>
                      <h3 className="text-xl font-semibold text-slate-800 dark:text-white">{app.companyName}</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{app.location} • {app.website}</p>
                    </div>
                    <div className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[app.status] || 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-200'}`}>
                      {app.status}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {app.documents.concat(app.customDocuments || []).map((doc) => (
                      <span key={doc.key} className={`rounded-full px-3 py-1 text-xs font-medium ${doc.checked ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-200'}`}>
                        {t[doc.label] || doc.label}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button onClick={() => handleEdit(app)} className="flex items-center gap-2 rounded-full bg-violet-100 px-3 py-2 text-sm font-medium text-violet-700 dark:bg-violet-900/40 dark:text-violet-200">
                      <SquarePen size={14} /> {t.applicationForm}
                    </button>
                    <button onClick={() => handleDelete(app.id)} className="rounded-full bg-rose-100 px-3 py-2 text-sm font-medium text-rose-700 dark:bg-rose-900/40 dark:text-rose-200">
                      {t.cancel}
                    </button>
                  </div>
                </article>
              ))}
            </section>

            <aside className="space-y-4">
              <div className="rounded-[28px] border border-white/70 bg-white/80 p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <h3 className="text-lg font-semibold text-slate-800 dark:text-white">{t.interviewPrep}</h3>
                <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-500" /> {language === 'en' ? 'Test camera and audio' : 'Uji kamera dan audio'}</li>
                  <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-500" /> {language === 'en' ? 'Research the company' : 'Kaji syarikat'}</li>
                  <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-500" /> {language === 'en' ? 'Prepare behavioral stories' : 'Sediakan contoh situasi'}</li>
                </ul>
              </div>

              <div className="rounded-[28px] border border-white/70 bg-white/80 p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold text-slate-800 dark:text-white">{t.followUpEmail}</h3>
                  <button onClick={() => handleCopy(followUpTemplate)} className="flex items-center gap-2 rounded-full bg-slate-800 px-3 py-2 text-sm font-medium text-white dark:bg-slate-700">
                    <ClipboardCopy size={14} /> {copied ? t.copied : t.copy}
                  </button>
                </div>
                <p className="mt-3 whitespace-pre-line rounded-2xl bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">{followUpTemplate}</p>
              </div>
            </aside>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[32px] bg-white p-6 shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-slate-800 dark:text-white">{editingId ? t.applicationForm : t.addApp}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">{t.companySuggestions}</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <LocalCompanyAutocomplete
                value={companyQuery}
                onChange={setCompanyQuery}
                onSelect={handleCompanySelect}
                onAddCustom={handleAddCustomCompany}
                suggestions={suggestions}
                language={language}
                t={t}
              />

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{t.role}</label>
                  <input value={formData.role} onChange={(event) => setFormData({ ...formData, role: event.target.value })} className="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-800" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{t.status}</label>
                  <select value={formData.status} onChange={(event) => setFormData({ ...formData, status: event.target.value })} className="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-800">
                    {(translations[language].statusOptions || []).map((option) => <option key={option}>{option}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{t.location}</label>
                  <input value={formData.location} onChange={(event) => setFormData({ ...formData, location: event.target.value })} className="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-800" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{t.website}</label>
                  <input value={formData.website} onChange={(event) => setFormData({ ...formData, website: event.target.value })} className="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-800" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{t.appliedDate}</label>
                  <input type="date" value={formData.appliedDate} onChange={(event) => setFormData({ ...formData, appliedDate: event.target.value })} className="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-800" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{t.interviewDate}</label>
                  <input type="date" value={formData.interviewDate} onChange={(event) => setFormData({ ...formData, interviewDate: event.target.value })} className="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-800" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{t.interviewTime}</label>
                  <input type="time" value={formData.interviewTime} onChange={(event) => setFormData({ ...formData, interviewTime: event.target.value })} className="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-800" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{t.platform}</label>
                  <select value={formData.platform} onChange={(event) => setFormData({ ...formData, platform: event.target.value })} className="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-800">
                    <option>Google Meet</option>
                    <option>Zoom</option>
                    <option>Office</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{t.meetingLink}</label>
                <input value={formData.meetingLink} onChange={(event) => setFormData({ ...formData, meetingLink: event.target.value })} className="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-800" />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{t.notes}</label>
                <textarea value={formData.notes} onChange={(event) => setFormData({ ...formData, notes: event.target.value })} rows="3" className="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-800" />
              </div>

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-800 dark:text-white">{t.documentChecklist}</h3>
                  <button type="button" onClick={addCustomDocument} className="rounded-full bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {t.addCustomDocument}
                  </button>
                </div>
                <div className="space-y-2">
                  {formData.documents.concat(formData.customDocuments).map((doc) => (
                    <label key={doc.key} className="flex items-center justify-between rounded-2xl bg-slate-50 px-3 py-3 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      <span className="flex items-center gap-2">
                        {doc.checked ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Circle size={16} className="text-slate-400" />}
                        {t[doc.label] || doc.label}
                      </span>
                      <input type="checkbox" checked={doc.checked} onChange={() => toggleDocument(doc.key)} className="h-4 w-4 rounded border-slate-300" />
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{t.prepNotes}</label>
                <textarea value={formData.prepNotes} onChange={(event) => setFormData({ ...formData, prepNotes: event.target.value })} rows="3" className="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-800" />
              </div>

              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="rounded-full border border-slate-200 px-4 py-2 font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
                  {t.cancel}
                </button>
                <button type="submit" className="rounded-full bg-slate-800 px-4 py-2 font-medium text-white dark:bg-slate-700">
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isAuthOpen && (
        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          language={language}
          t={t}
          onAuth={handleAuth}
          user={user}
          onLogout={handleLogout}
          onAvatarChange={handleAvatarChange}
        />
      )}
    </div>
  );
}

export default App;
