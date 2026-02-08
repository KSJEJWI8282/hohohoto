import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { BookOpen, GraduationCap, Users, ClipboardCheck, Eye, EyeOff, Shield, Zap, BarChart3, UserPlus, ArrowLeft } from 'lucide-react';
import { t, languageFlags, type Language } from '../i18n';
import type { Role } from '../types';

export function LoginPage() {
  const { login, loginAs, language, setLanguage } = useAuth();
  const { addPendingRegistration, addNotification, pendingRegistrations, allUsers } = useData();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'quick' | 'form' | 'register'>('quick');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [regSuccess, setRegSuccess] = useState(false);

  // Registration form
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<Role>('student');
  const [regGroup, setRegGroup] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      if (!login(email, password)) {
        setError(language === 'ru' ? 'Пользователь не найден или не одобрен' : language === 'kz' ? 'Пайдаланушы табылмады' : 'User not found or not approved');
      }
      setLoading(false);
    }, 500);
  };

  const quickLogin = (role: Role) => {
    setLoading(true);
    setTimeout(() => { loginAs(role); setLoading(false); }, 300);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail || !regPassword) return;

    // Check duplicate email across all users and pending registrations
    const emailExistsInUsers = allUsers.some(u => u.email === regEmail);
    const pendingExists = pendingRegistrations.some(p => p.email === regEmail && p.status !== 'rejected');
    if (emailExistsInUsers || pendingExists) {
      setError(language === 'ru' ? 'Этот email уже зарегистрирован' : language === 'kz' ? 'Бұл email тіркелген' : 'This email is already registered');
      return;
    }

    addPendingRegistration({
      id: `pr${Date.now()}`, name: regName, email: regEmail, password: regPassword, role: regRole,
      group: regRole === 'student' ? regGroup : undefined, requestDate: new Date().toISOString().split('T')[0], status: 'pending',
    });
    // Notify approver: students -> teacher, teachers -> supervisor
    const approverId = regRole === 'student' ? '5' : '4';
    addNotification({ id: `n${Date.now()}`, userId: approverId, title: 'Заявка на регистрацию', message: `${regName} (${regRole === 'student' ? 'студент' : 'преподаватель'}) запросил доступ`, type: 'warning', read: false, createdAt: new Date().toISOString() });
    setRegSuccess(true);
  };

  const roles = [
    { role: 'student' as Role, label: t('role.student', language), desc: 'Иванов Алексей Петрович', icon: <GraduationCap size={28} />, color: 'from-blue-500 to-indigo-600', hover: 'hover:border-blue-300' },
    { role: 'supervisor' as Role, label: t('role.supervisor', language), desc: 'Козлова Анна Владимировна', icon: <ClipboardCheck size={28} />, color: 'from-emerald-500 to-teal-600', hover: 'hover:border-emerald-300' },
    { role: 'teacher' as Role, label: t('role.teacher', language), desc: 'Морозов Игорь Николаевич', icon: <Users size={28} />, color: 'from-violet-500 to-purple-600', hover: 'hover:border-violet-300' },
  ];

  const features = [
    { icon: <BookOpen size={20} />, text: language === 'ru' ? 'Электронный дневник' : language === 'kz' ? 'Электрондық күнделік' : 'Digital Diary' },
    { icon: <Shield size={20} />, text: language === 'ru' ? 'Контроль доступа' : language === 'kz' ? 'Қол жетімділікті бақылау' : 'Access Control' },
    { icon: <Zap size={20} />, text: language === 'ru' ? 'Шаблоны тестов' : language === 'kz' ? 'Тест үлгілері' : 'Test Templates' },
    { icon: <BarChart3 size={20} />, text: language === 'ru' ? 'Аналитика' : language === 'kz' ? 'Аналитика' : 'Analytics' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1.5s' }} />
        <div className="absolute top-1/3 left-1/4 w-72 h-72 bg-indigo-500/5 rounded-full blur-3xl" />
      </div>

      {/* Language switcher */}
      <div className="absolute top-4 right-4 z-20 flex gap-1">
        {(['ru', 'kz', 'en'] as Language[]).map(lang => (
          <button key={lang} onClick={() => setLanguage(lang)}
            className={`px-3 py-1.5 rounded-lg text-sm transition ${language === lang ? 'bg-white/20 text-white' : 'text-white/50 hover:text-white/80 hover:bg-white/10'}`}>
            {languageFlags[lang]}
          </button>
        ))}
      </div>

      <div className="w-full max-w-5xl flex flex-col lg:flex-row gap-8 relative z-10">
        {/* Left branding */}
        <div className="flex-1 flex flex-col justify-center text-white lg:pr-8 animate-fadeInLeft">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/30 animate-pulse-glow relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-400/20 to-transparent rounded-2xl" />
              <span className="text-white font-black text-3xl italic relative z-10" style={{fontFamily: 'Georgia, "Times New Roman", serif', textShadow: '0 2px 8px rgba(0,0,0,0.3)', transform: 'rotate(-5deg) translateY(-1px)'}}>S</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold">{t('app.name', language)}</h1>
              <p className="text-blue-200 text-sm">{t('app.subtitle', language)}</p>
            </div>
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold mb-4 leading-tight">
            {language === 'ru' ? 'Автоматизация учёта' : language === 'kz' ? 'Есепті автоматтандыру' : 'Automating'}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-violet-300">
              {language === 'ru' ? ' прохождения практики' : language === 'kz' ? ' практиканы' : ' practice tracking'}
            </span>
          </h2>
          <p className="text-blue-200/80 mb-8 text-lg leading-relaxed hidden sm:block">
            {language === 'ru' ? 'Современная система для ведения дневника практики, контроля часов, прохождения тестов и формирования отчётов.' :
             language === 'kz' ? 'Практика күнделігін жүргізу, сағаттарды бақылау, тесттерден өту және есептер құру үшін заманауи жүйе.' :
             'Modern system for maintaining practice diary, monitoring hours, taking tests and generating reports.'}
          </p>
          <div className="grid grid-cols-2 gap-3 hidden sm:grid">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-3 glass rounded-xl px-4 py-3 animate-fadeIn" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="text-blue-300">{f.icon}</div>
                <span className="text-sm text-blue-100">{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Login card */}
        <div className="w-full lg:w-[440px] animate-fadeInRight">
          <div className="bg-white rounded-3xl shadow-2xl shadow-black/20 overflow-hidden">
            <div className="flex border-b border-slate-100">
              {[
                { m: 'quick' as const, icon: '⚡', label: t('auth.quickLogin', language) },
                { m: 'form' as const, icon: '📧', label: t('auth.byEmail', language) },
                { m: 'register' as const, icon: '📝', label: t('auth.register', language) },
              ].map(tab => (
                <button key={tab.m} onClick={() => { setMode(tab.m); setError(''); setRegSuccess(false); }}
                  className={`flex-1 py-3.5 text-xs font-semibold transition ${mode === tab.m ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50' : 'text-slate-400 hover:text-slate-600'}`}>
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>

            <div className="p-6">
              {mode === 'quick' && (
                <div className="space-y-3 stagger-children">
                  <p className="text-sm text-slate-500 mb-4">{language === 'ru' ? 'Выберите роль для демонстрации:' : language === 'kz' ? 'Демонстрация үшін рөлді таңдаңыз:' : 'Select a role to demo:'}</p>
                  {roles.map(r => (
                    <button key={r.role} onClick={() => quickLogin(r.role)} disabled={loading}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-slate-100 ${r.hover} hover:bg-slate-50/50 transition-all group disabled:opacity-50 animate-fadeIn`}>
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${r.color} flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform`}>{r.icon}</div>
                      <div className="text-left flex-1">
                        <div className="font-semibold text-slate-700">{r.label}</div>
                        <div className="text-sm text-slate-400">{r.desc}</div>
                      </div>
                      <div className="text-slate-300 group-hover:text-slate-500 transition group-hover:translate-x-1">→</div>
                    </button>
                  ))}
                </div>
              )}

              {mode === 'form' && (
                <form onSubmit={handleLogin} className="space-y-4 animate-fadeIn">
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1.5">{t('auth.email', language)}</label>
                    <input type="email" value={email} onChange={e => { setEmail(e.target.value); setError(''); }} placeholder="example@college.ru"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-50 outline-none transition text-slate-700" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1.5">{t('auth.password', language)}</label>
                    <div className="relative">
                      <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => { setPassword(e.target.value); setError(''); }} placeholder="••••••••"
                        className="w-full px-4 py-3 pr-12 rounded-xl border border-slate-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-50 outline-none transition text-slate-700" />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                  {error && <div className="text-sm text-red-500 bg-red-50 px-4 py-3 rounded-xl border border-red-100">⚠ {error}</div>}
                  <button type="submit" disabled={loading}
                    className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-blue-200 transition active:scale-[0.98] disabled:opacity-50">
                    {loading ? `⏳ ${t('auth.loginLoading', language)}` : t('auth.login', language)}
                  </button>
                  <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-400 space-y-1">
                    <p className="font-medium text-slate-500">Доступные аккаунты:</p>
                    <p>👨‍🎓 ivanov@college.ru</p>
                    <p>👩‍🏫 kozlova@college.ru</p>
                    <p>👨‍🏫 morozov@college.ru</p>
                  </div>
                </form>
              )}

              {mode === 'register' && !regSuccess && (
                <form onSubmit={handleRegister} className="space-y-4 animate-fadeIn">
                  <p className="text-sm text-slate-500">
                    {language === 'ru' ? 'Регистрация требует одобрения. Студентов одобряет преподаватель, преподавателей — руководитель практики.' :
                     language === 'kz' ? 'Тіркелу мақұлдауды қажет етеді.' : 'Registration requires approval.'}
                  </p>
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1.5">{t('auth.fullName', language)}</label>
                    <input value={regName} onChange={e => setRegName(e.target.value)} placeholder="Фамилия Имя Отчество" required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-50 outline-none transition text-slate-700" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1.5">Gmail</label>
                    <input type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)} placeholder="your@gmail.com" required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-50 outline-none transition text-slate-700" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1.5">{t('auth.password', language)}</label>
                    <input type="password" value={regPassword} onChange={e => setRegPassword(e.target.value)} placeholder="••••••••" required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-50 outline-none transition text-slate-700" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1.5">{t('auth.selectRole', language)}</label>
                    <select value={regRole} onChange={e => setRegRole(e.target.value as Role)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-400 outline-none text-slate-700">
                      <option value="student">{t('role.student', language)}</option>
                      <option value="teacher">{t('role.teacher', language)}</option>
                    </select>
                  </div>
                  {regRole === 'student' && (
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1.5">{t('auth.group', language)}</label>
                      <select value={regGroup} onChange={e => setRegGroup(e.target.value)} required
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-400 outline-none transition text-slate-700 bg-white">
                        <option value="">{language === 'ru' ? '— Выберите группу —' : language === 'kz' ? '— Топты таңдаңыз —' : '— Select group —'}</option>
                        <option value="ИС-922">ИС-922</option>
                        <option value="ИС-923">ИС-923</option>
                        <option value="ИС-924">ИС-924</option>
                      </select>
                    </div>
                  )}
                  <button type="submit" className="w-full py-3 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition active:scale-[0.98]">
                    <UserPlus size={18} className="inline mr-2" /> {t('auth.register', language)}
                  </button>
                </form>
              )}

              {mode === 'register' && regSuccess && (
                <div className="text-center py-8 animate-scaleIn">
                  <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                    <Shield size={36} className="text-emerald-500" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-700 mb-2">Заявка отправлена!</h3>
                  <p className="text-sm text-slate-500 mb-4">{t('auth.registerPending', language)}</p>
                  <button onClick={() => { setMode('form'); setRegSuccess(false); }} className="text-blue-500 hover:text-blue-600 text-sm font-medium flex items-center gap-1 mx-auto">
                    <ArrowLeft size={14} /> {t('auth.login', language)}
                  </button>
                </div>
              )}
            </div>

            <div className="px-6 pb-5 text-center">
              <p className="text-xs text-slate-300">{t('app.copyright', language)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
