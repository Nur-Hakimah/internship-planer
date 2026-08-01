import { BriefcaseBusiness, Crown, MessageSquareText, UserRoundCheck } from 'lucide-react';

const DashboardSummary = ({ applications, language, t }) => {
  const totalApplied = applications.length;
  const interviewScheduled = applications.filter((app) => app.status === 'Interview Scheduled' || app.status === 'Temuduga Dijadualkan').length;
  const offerAccepted = applications.filter((app) => app.status === 'Offer Accepted' || app.status === 'Offer Diterima').length;
  const rejected = applications.filter((app) => app.status === 'Rejected' || app.status === 'Ditolak').length;
  const responseRate = totalApplied ? Math.round(((totalApplied - rejected) / totalApplied) * 100) : 0;
  const successRate = interviewScheduled ? Math.round((offerAccepted / interviewScheduled) * 100) : 0;

  const cards = [
    { title: t.totalApplied, value: totalApplied, icon: BriefcaseBusiness },
    { title: t.interviewScheduledTitle, value: interviewScheduled, icon: MessageSquareText },
    { title: t.offerAcceptedTitle, value: offerAccepted, icon: Crown },
    { title: t.rejectedTitle, value: rejected, icon: UserRoundCheck }
  ];

  return (
    <section className="rounded-[28px] border border-white/70 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-900">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500 dark:text-slate-400">{card.title}</p>
                <Icon size={18} className="text-violet-500" />
              </div>
              <p className="mt-3 text-2xl font-semibold text-slate-800 dark:text-white">{card.value}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
          <p className="text-sm">{t.responseRate}</p>
          <p className="mt-1 text-2xl font-semibold">{responseRate}%</p>
        </div>
        <div className="rounded-2xl border border-violet-200 bg-violet-50 p-4 text-violet-700 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-300">
          <p className="text-sm">{t.interviewSuccessRate}</p>
          <p className="mt-1 text-2xl font-semibold">{successRate}%</p>
        </div>
      </div>
    </section>
  );
};

export default DashboardSummary;
