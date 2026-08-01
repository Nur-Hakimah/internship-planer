import { useEffect, useMemo, useState } from 'react';
import { BellRing, ClipboardCopy, ShieldAlert } from 'lucide-react';

const NotificationBar = ({ applications, language, t, onCopyTemplate }) => {
  const [permission, setPermission] = useState('default');
  const [audioReady, setAudioReady] = useState(false);

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const audioContext = new AudioContextClass();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = 880;
    gain.gain.value = 0.04;
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.12);
    setAudioReady(true);
    return () => audioContext.close();
  }, [applications]);

  const alerts = useMemo(() => {
    const items = [];
    applications.forEach((app) => {
      if (app.interviewDate) {
        const interviewTime = new Date(`${app.interviewDate}T${app.interviewTime || '09:00'}`);
        const diffHours = (interviewTime - new Date()) / (1000 * 60 * 60);
        if (diffHours <= 72 && diffHours > 0) {
          items.push({ type: 'interview', message: `${app.companyName}: ${t.nextInterview}` });
        }
      }
      const appliedDate = new Date(app.appliedDate || app.createdAt || Date.now());
      const daysSince = Math.floor((Date.now() - appliedDate.getTime()) / (1000 * 60 * 60 * 24));
      if (daysSince > 14 && app.status !== 'Rejected' && app.status !== 'Ditolak') {
        items.push({ type: 'followup', message: `${app.companyName}: ${t.followUpReminder}` });
      }
    });
    return items;
  }, [applications, t]);

  const requestPermission = async () => {
    if (!('Notification' in window)) return;
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === 'granted' && navigator.serviceWorker) {
      try {
        new Notification(t.notificationTitle || 'Upcoming interview', {
          body: t.notificationBody || 'You have an upcoming interview.'
        });
      } catch {
        // ignore
      }
    }
  };

  return (
    <section className="rounded-[28px] border border-white/70 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-900 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
          <BellRing size={16} className="text-violet-500" /> {t.notifications}
        </div>
        {('Notification' in window) && permission !== 'granted' && (
          <button onClick={requestPermission} className="rounded-full bg-slate-800 px-3 py-2 text-sm font-medium text-white dark:bg-slate-700">
            {language === 'en' ? 'Enable push alerts' : 'Aktifkan pemberitahuan push'}
          </button>
        )}
      </div>

      {alerts.length > 0 && (
        <div className="mt-4 flex flex-col gap-2">
          {alerts.map((item, idx) => (
            <div
              key={`${item.type}-${idx}`}
              className={`animate-pulse rounded-2xl border px-4 py-3 text-sm ${item.type === 'interview' ? 'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-200' : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'}`}
            >
              <div className="flex items-start gap-2">
                <ShieldAlert size={16} className="mt-0.5 shrink-0" />
                <span>{item.message}</span>
              </div>
              {item.type === 'followup' && (
                <button onClick={() => onCopyTemplate()} className="mt-2 inline-flex items-center gap-2 rounded-full bg-slate-800 px-3 py-2 text-xs font-medium text-white dark:bg-slate-700">
                  <ClipboardCopy size={14} /> {t.copyFollowUp}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {!alerts.length && (
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{t.noAlerts}</p>
      )}
    </section>
  );
};

export default NotificationBar;
