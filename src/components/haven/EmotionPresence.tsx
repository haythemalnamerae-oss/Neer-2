import { useEffect, useState } from 'react';

type Mood = { id: string; emoji: string; label: string };
const choices: Mood[] = [
  { id: 'miss', emoji: '💗', label: 'أشتاق إليك' },
  { id: 'thinking', emoji: '✨', label: 'أفكر بك الآن' },
  { id: 'close', emoji: '🫶', label: 'أحتاج قربك' },
  { id: 'happy', emoji: '☀️', label: 'سعيد اليوم' },
  { id: 'tired', emoji: '🌧️', label: 'يومي متعب' },
  { id: 'calm', emoji: '🌿', label: 'هادئ ومطمئن' },
];
const STORAGE_KEY = 'haven-emotion-status-v1';

export default function EmotionPresence() {
  const [mood, setMood] = useState<Mood | null>(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); }
    catch { return null; }
  });
  const [pickerOpen, setPickerOpen] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (mood) localStorage.setItem(STORAGE_KEY, JSON.stringify(mood));
    else localStorage.removeItem(STORAGE_KEY);
  }, [mood]);

  const nudge = () => {
    setFeedback('✨ جهّزت نكزتك. سيصل التنبيه لشريكك بعد تفعيل الاتصال بين الحسابين.');
    window.setTimeout(() => setFeedback(''), 4200);
  };

  return (
    <section className="emotion-presence" aria-label="مساحة المشاعر">
      <div className="emotion-presence__top">
        <div className="emotion-presence__partner">
          <div className="emotion-avatar emotion-avatar--waiting" aria-hidden="true"><span>♡</span></div>
          <div className="emotion-presence__copy">
            <small>حالة شريكك</small>
            <strong>بانتظار مشاركته</strong>
            <span>ستظهر مشاعره هنا عندما يختار مشاركتها</span>
          </div>
        </div>
        <button type="button" className="emotion-nudge" onClick={nudge} aria-label="إرسال نكزة عاطفية">
          <span aria-hidden="true">✦</span> نكزه
        </button>
      </div>

      <div className="emotion-presence__self">
        <div className={`emotion-avatar emotion-avatar--self ${mood ? `emotion-avatar--${mood.id}` : ''}`} aria-hidden="true">
          <span>{mood?.emoji || '♡'}</span>
        </div>
        <div className="emotion-presence__copy">
          <small>حالتك الآن</small>
          <strong>{mood ? mood.label : 'لم تشارك شعورك بعد'}</strong>
        </div>
        <button type="button" className="emotion-change" onClick={() => setPickerOpen(v => !v)}>
          {pickerOpen ? 'إغلاق' : mood ? 'تغيير' : 'شارك شعورك'}
        </button>
      </div>

      {pickerOpen && (
        <div className="emotion-picker" aria-label="اختر شعورك">
          {choices.map(choice => (
            <button
              type="button"
              key={choice.id}
              className={mood?.id === choice.id ? 'is-selected' : ''}
              onClick={() => { setMood(choice); setPickerOpen(false); setFeedback('تم تحديث حالتك على هذا الجهاز.'); window.setTimeout(() => setFeedback(''), 2600); }}
            >
              <span aria-hidden="true">{choice.emoji}</span>{choice.label}
            </button>
          ))}
          {mood && <button type="button" className="emotion-clear" onClick={() => { setMood(null); setPickerOpen(false); }}>إخفاء حالتي</button>}
        </div>
      )}
      {feedback && <p className="emotion-feedback" role="status">{feedback}</p>}
      <p className="emotion-note">الحالة اختيارية وتعبّر عمّا تختار مشاركته، وليست تشخيصاً لمزاجك.</p>
    </section>
  );
}
