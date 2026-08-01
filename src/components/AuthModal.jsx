import { useMemo, useState } from 'react';
import { Camera, ShieldCheck, UserCircle2, X } from 'lucide-react';

const AVATAR_PRESETS = [
  { id: 'analyst', label: 'Analyst', emoji: '📊' },
  { id: 'cat', label: 'Cat', emoji: '🐱' },
  { id: 'tech', label: 'Tech', emoji: '💻' }
];

const AuthModal = ({ isOpen, onClose, language, t, onAuth, user, onLogout, onAvatarChange }) => {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || '');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!email && !phone) {
      setError(language === 'en' ? 'Please provide an email or phone number.' : 'Sila berikan e-mel atau nombor telefon.');
      return;
    }
    onAuth({
      name: email || phone || (language === 'en' ? 'Guest User' : 'Pengguna Tetamu'),
      email,
      phone,
      avatar: avatarPreview,
      mode
    });
    onClose();
  };

  const handleAvatarUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError(language === 'en' ? 'Only JPG, PNG, and WEBP images are allowed.' : 'Hanya gambar JPG, PNG, dan WEBP dibenarkan.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError(language === 'en' ? 'Image size must be 2MB or less.' : 'Saiz imej mesti 2MB atau kurang.');
      return;
    }
    const nextUrl = URL.createObjectURL(file);
    setAvatarPreview(nextUrl);
    onAvatarChange(nextUrl);
    setError('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/70 p-4">
      <div className="w-full max-w-2xl rounded-[32px] bg-white p-6 shadow-2xl dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-800 dark:text-white">{t.authTitle}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{t.authSubtitle}</p>
          </div>
          <button onClick={onClose} className="rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X size={18} />
          </button>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button onClick={() => setMode('login')} className={`rounded-full px-4 py-2 text-sm font-medium ${mode === 'login' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600'}`}>
            {t.login}
          </button>
          <button onClick={() => setMode('signup')} className={`rounded-full px-4 py-2 text-sm font-medium ${mode === 'signup' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600'}`}>
            {t.signup}
          </button>
          <button onClick={() => { onAuth({ name: language === 'en' ? 'Guest User' : 'Pengguna Tetamu', avatar: '', mode: 'guest' }); onClose(); }} className="rounded-full bg-violet-100 px-4 py-2 text-sm font-medium text-violet-700">
            {t.continueGuest}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{t.email}</label>
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-800" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{t.phone}</label>
              <input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-800" />
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{t.password}</label>
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-800" />
          </div>

          <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
              <Camera size={16} /> {t.avatarSelector}
            </div>
            <div className="flex flex-wrap gap-3">
              {AVATAR_PRESETS.map((avatar) => (
                <button key={avatar.id} type="button" onClick={() => setAvatarPreview(avatar.emoji)} className="rounded-2xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700">
                  {avatar.emoji} {avatar.label}
                </button>
              ))}
              <label className="cursor-pointer rounded-2xl border border-dashed border-slate-300 px-3 py-2 text-sm dark:border-slate-600">
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleAvatarUpload} />
                {t.uploadAvatar}
              </label>
            </div>
            {avatarPreview && (
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-slate-50 p-3 text-sm dark:bg-slate-800">
                {avatarPreview.startsWith('http') || avatarPreview.startsWith('blob:') ? (
                  <img src={avatarPreview} alt="avatar" className="h-12 w-12 rounded-full object-cover" />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-100 text-2xl">{avatarPreview}</div>
                )}
                <div>
                  <p className="font-medium text-slate-700 dark:text-slate-200">{t.previewLabel}</p>
                  <p className="text-xs text-slate-500">{t.avatarHint}</p>
                </div>
              </div>
            )}
          </div>

          {error && <p className="rounded-2xl bg-rose-50 p-3 text-sm text-rose-600">{error}</p>}

          <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-500" /> {t.securityNote}
            </div>
            <button type="submit" className="rounded-full bg-slate-800 px-4 py-2 font-medium text-white dark:bg-slate-700">
              {mode === 'login' ? t.login : t.signup}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AuthModal;
