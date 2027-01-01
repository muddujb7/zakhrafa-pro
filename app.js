'use strict';

let currentTab = 'all';
let previewPlatform = 'ig';
const FAV_KEY = 'zakhrafa_pro_favs_v1';
let favIds = new Set(JSON.parse(localStorage.getItem(FAV_KEY) || '[]'));

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function mapAlpha(text, upperStart, lowerStart, digitStart = null) {
  return [...text].map((ch) => {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) return String.fromCodePoint(upperStart + (code - 65));
    if (code >= 97 && code <= 122) return String.fromCodePoint(lowerStart + (code - 97));
    if (digitStart !== null && code >= 48 && code <= 57) return String.fromCodePoint(digitStart + (code - 48));
    return ch;
  }).join('');
}

// Special Unicode maps where some codepoints have gaps in Mathematical Alphanumeric Symbols
const SCRIPT_EXC = { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ', e: 'ℯ', g: 'ℊ', o: 'ℴ' };
function mapScript(text) {
  return [...text].map((ch) => {
    if (SCRIPT_EXC[ch]) return SCRIPT_EXC[ch];
    const c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x1D49C + (c - 65));
    if (c >= 97 && c <= 122) return String.fromCodePoint(0x1D4B6 + (c - 97));
    return ch;
  }).join('');
}

const FRAKTUR_EXC = { C: 'ℭ', H: 'ℌ', I: 'ℑ', R: 'ℜ', Z: 'ℨ' };
function mapFraktur(text) {
  return [...text].map((ch) => {
    if (FRAKTUR_EXC[ch]) return FRAKTUR_EXC[ch];
    const c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x1D504 + (c - 65));
    if (c >= 97 && c <= 122) return String.fromCodePoint(0x1D51E + (c - 97));
    return ch;
  }).join('');
}

const DOUBLE_EXC = { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' };
function mapDoubleStruck(text) {
  return [...text].map((ch) => {
    if (DOUBLE_EXC[ch]) return DOUBLE_EXC[ch];
    const c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x1D538 + (c - 65));
    if (c >= 97 && c <= 122) return String.fromCodePoint(0x1D552 + (c - 97));
    if (c >= 48 && c <= 57) return String.fromCodePoint(0x1D7D8 + (c - 48));
    return ch;
  }).join('');
}

const SMALL_CAPS = {
  a:'ᴀ', b:'ʙ', c:'ᴄ', d:'ᴅ', e:'ᴇ', f:'ғ', g:'ɢ', h:'ʜ', i:'ɪ', j:'ᴊ', k:'ᴋ', l:'ʟ', m:'ᴍ',
  n:'ɴ', o:'ᴏ', p:'ᴘ', q:'ǫ', r:'ʀ', s:'s', t:'ᴛ', u:'ᴜ', v:'ᴠ', w:'ᴡ', x:'x', y:'ʏ', z:'ᴢ'
};

const SUPERSCRIPT = {
  a:'ᵃ', b:'ᵇ', c:'ᶜ', d:'ᵈ', e:'ᵉ', f:'ᶠ', g:'ᵍ', h:'ʰ', i:'ⁱ', j:'ʲ', k:'ᵏ', l:'ˡ', m:'ᵐ',
  n:'ⁿ', o:'ᵒ', p:'ᵖ', q:'q', r:'ʳ', s:'ˢ', t:'ᵗ', u:'ᵘ', v:'ᵛ', w:'ʷ', x:'ˣ', y:'ʸ', z:'ᶻ',
  0:'⁰', 1:'¹', 2:'²', 3:'³', 4:'⁴', 5:'⁵', 6:'⁶', 7:'⁷', 8:'⁸', 9:'⁹'
};

const FLIP_MAP = {
  a:'ɐ', b:'q', c:'ɔ', d:'p', e:'ǝ', f:'ɟ', g:'ƃ', h:'ɥ', i:'ᴉ', j:'ɾ', k:'ʞ', l:'l', m:'ɯ',
  n:'u', o:'o', p:'d', q:'b', r:'ɹ', s:'s', t:'ʇ', u:'n', v:'ʌ', w:'ʍ', x:'x', y:'ʎ', z:'z',
  A:'∀', B:'q', C:'Ɔ', D:'p', E:'Ǝ', F:'Ⅎ', G:'פ', H:'H', I:'I', J:'ſ', K:'ʞ', L:'˥', M:'W',
  N:'N', O:'O', P:'Ԁ', Q:'Q', R:'ɹ', S:'S', T:'┴', U:'∩', V:'Λ', W:'M', X:'X', Y:'⅄', Z:'Z'
};

function mapCircled(text) {
  return [...text].map((ch) => {
    const c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x24B6 + c - 65);
    if (c >= 97 && c <= 122) return String.fromCodePoint(0x24D0 + c - 97);
    if (c >= 49 && c <= 57) return String.fromCodePoint(0x2460 + c - 49);
    if (c === 48) return '⓪';
    return ch;
  }).join('');
}

function mapNegCircled(text) {
  return [...text.toUpperCase()].map((ch) => {
    const c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x1F150 + c - 65);
    return ch;
  }).join('');
}

function mapSquared(text) {
  return [...text.toUpperCase()].map((ch) => {
    const c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x1F130 + c - 65);
    return ch;
  }).join('');
}

function mapNegSquared(text) {
  return [...text.toUpperCase()].map((ch) => {
    const c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x1F170 + c - 65);
    return ch;
  }).join('');
}

function mapParenthesized(text) {
  return [...text.toLowerCase()].map((ch) => {
    const c = ch.charCodeAt(0);
    if (c >= 97 && c <= 122) return String.fromCodePoint(0x249C + c - 97);
    return ch;
  }).join('');
}

function mapFullwidth(text) {
  return [...text].map((ch) => {
    const c = ch.charCodeAt(0);
    if (c >= 33 && c <= 126) return String.fromCodePoint(0xFF01 + c - 33);
    return ch;
  }).join('');
}

const NON_CONN_AR = new Set(['ا','أ','إ','آ','د','ذ','ر','ز','و','ؤ','ة','ء','ى',' ']);
function tatweelArabic(text, count = 1) {
  const pad = 'ـ'.repeat(count);
  const chars = [...text];
  return chars.map((ch, idx) => {
    const next = chars[idx + 1];
    if (!next || NON_CONN_AR.has(ch) || next === ' ') return ch;
    if (/[\u0621-\u064A]/.test(ch) && /[\u0621-\u064A]/.test(next)) return ch + pad;
    return ch;
  }).join('');
}

const DIACRITICS_1 = ['َ', 'ُ', 'ِ', 'ْ', 'ّ', 'ٌ'];
const DIACRITICS_2 = ['ٰ', 'ً', 'ٍ', 'َ', 'ُ', 'ّ'];
function ornateArabic(text, set = DIACRITICS_1) {
  return [...text].map((ch, i) => (/[\u0621-\u064A]/.test(ch) ? ch + set[i % set.length] : ch)).join('');
}

const STYLES = [
  // --- English Unicode Fonts (26) ---
  { id: 'en_bold', cat: 'en', name: 'Bold Serif', fn: (t) => mapAlpha(t, 0x1D400, 0x1D41A, 0x1D7CE) },
  { id: 'en_italic', cat: 'en', name: 'Italic Serif', fn: (t) => mapAlpha(t, 0x1D434, 0x1D44E) },
  { id: 'en_bold_italic', cat: 'en', name: 'Bold Italic', fn: (t) => mapAlpha(t, 0x1D468, 0x1D482) },
  { id: 'en_script', cat: 'en', name: 'Calligraphy Script', fn: (t) => mapScript(t) },
  { id: 'en_bold_script', cat: 'en', name: 'Royal Bold Script', fn: (t) => mapAlpha(t, 0x1D4D0, 0x1D4EA) },
  { id: 'en_fraktur', cat: 'en', name: 'Gothic Fraktur', fn: (t) => mapFraktur(t) },
  { id: 'en_bold_fraktur', cat: 'en', name: 'Bold Gothic', fn: (t) => mapAlpha(t, 0x1D56C, 0x1D586) },
  { id: 'en_double', cat: 'en', name: 'Double-Struck', fn: (t) => mapDoubleStruck(t) },
  { id: 'en_sans', cat: 'en', name: 'Modern Sans', fn: (t) => mapAlpha(t, 0x1D5A0, 0x1D5BA, 0x1D7E2) },
  { id: 'en_sans_bold', cat: 'en', name: 'Sans Bold', fn: (t) => mapAlpha(t, 0x1D5D4, 0x1D5EE, 0x1D7EC) },
  { id: 'en_sans_italic', cat: 'en', name: 'Sans Italic', fn: (t) => mapAlpha(t, 0x1D608, 0x1D622) },
  { id: 'en_sans_bi', cat: 'en', name: 'Sans Bold Italic', fn: (t) => mapAlpha(t, 0x1D63C, 0x1D656) },
  { id: 'en_mono', cat: 'en', name: 'Typewriter Mono', fn: (t) => mapAlpha(t, 0x1D670, 0x1D68A, 0x1D7F6) },
  { id: 'en_small_caps', cat: 'en', name: 'Small Caps', fn: (t) => [...t.toLowerCase()].map((c) => SMALL_CAPS[c] || c).join('') },
  { id: 'en_super', cat: 'en', name: 'Tiny Superscript', fn: (t) => [...t.toLowerCase()].map((c) => SUPERSCRIPT[c] || c).join('') },
  { id: 'en_fullwidth', cat: 'en', name: 'Aesthetic Wide', fn: (t) => mapFullwidth(t) },
  { id: 'en_circled', cat: 'en', name: 'Bubble Circled', fn: (t) => mapCircled(t) },
  { id: 'en_neg_circled', cat: 'en', name: 'Dark Bubbles', fn: (t) => mapNegCircled(t) },
  { id: 'en_squared', cat: 'en', name: 'Boxed Squared', fn: (t) => mapSquared(t) },
  { id: 'en_neg_squared', cat: 'en', name: 'Dark Squares', fn: (t) => mapNegSquared(t) },
  { id: 'en_paren', cat: 'en', name: 'Parenthesized', fn: (t) => mapParenthesized(t) },
  { id: 'en_flip', cat: 'en', name: 'Upside Down', fn: (t) => [...t].reverse().map((c) => FLIP_MAP[c] || c).join('') },
  { id: 'en_strike', cat: 'en', name: 'Strikethrough', fn: (t) => [...t].map((c) => (c === ' ' ? ' ' : c + '\u0336')).join('') },
  { id: 'en_underline', cat: 'en', name: 'Underline', fn: (t) => [...t].map((c) => (c === ' ' ? ' ' : c + '\u0332')).join('') },
  { id: 'en_double_ul', cat: 'en', name: 'Double Underline', fn: (t) => [...t].map((c) => (c === ' ' ? ' ' : c + '\u0333')).join('') },
  { id: 'en_wave', cat: 'en', name: 'Wave Connector', fn: (t) => [...t].map((c) => (c === ' ' ? ' ' : c + '\u035C\u0361')).join('') },
  { id: 'en_spaced', cat: 'en', name: 'Spaced Out', fn: (t) => [...t].join(' ') },

  // --- Arabic Unicode Decorations (16) ---
  { id: 'ar_tatweel_1', cat: 'ar', name: 'كشيدة عربية أنيقة', fn: (t) => tatweelArabic(t, 1) },
  { id: 'ar_tatweel_2', cat: 'ar', name: 'تطويل ملكي فاخر', fn: (t) => tatweelArabic(t, 2) },
  { id: 'ar_tatweel_3', cat: 'ar', name: 'تطويل ممدود طويل', fn: (t) => tatweelArabic(t, 3) },
  { id: 'ar_tashkeel_1', cat: 'ar', name: 'زخرفة التشكيل الأدبي', fn: (t) => ornateArabic(t, DIACRITICS_1) },
  { id: 'ar_tashkeel_2', cat: 'ar', name: 'تشكيل + كشيدة', fn: (t) => ornateArabic(tatweelArabic(t, 1), DIACRITICS_2) },
  { id: 'ar_quran', cat: 'ar', name: 'أقواس مزخرفة ﴿ ﴾', fn: (t) => `﴿ ${tatweelArabic(t, 1)} ﴾` },
  { id: 'ar_andalus', cat: 'ar', name: 'زخرفة أندلسية', fn: (t) => `۞ ${tatweelArabic(t, 2)} ۞` },
  { id: 'ar_dots', cat: 'ar', name: 'زخرفة النقاط المتصلة', fn: (t) => [...t].join('•') },
  { id: 'ar_slashes', cat: 'ar', name: 'زخرفة الخطوط المائلة', fn: (t) => `⫷ ${tatweelArabic(t, 1)} ⫸` },
  { id: 'ar_waves', cat: 'ar', name: 'أمواج عربية ناعمة', fn: (t) => `〰 ${tatweelArabic(t, 1)} 〰` },
  { id: 'ar_soft', cat: 'ar', name: 'زخرفة هادئة للبايو', fn: (t) => `ـ ${tatweelArabic(t, 1)} ـ` },
  { id: 'ar_classic_dec', cat: 'ar', name: 'تزيين كلاسيكي', fn: (t) => `°•. ${tatweelArabic(t, 1)} .•°` },
  { id: 'ar_bracket', cat: 'ar', name: 'أقواس فخمة', fn: (t) => `【 ${tatweelArabic(t, 1)} 】` },
  { id: 'ar_star_line', cat: 'ar', name: 'خط النجوم العربي', fn: (t) => `⋆｡˚ ${tatweelArabic(t, 1)} ˚｡⋆` },

  // --- Visual Calligraphy Fonts + PNG Export (7) ---
  { id: 'cal_amiri', cat: 'cal', name: 'خط النسخ الأصيل (Amiri)', font: "'Amiri', serif", fn: (t) => t },
  { id: 'cal_ruqaa', cat: 'cal', name: 'خط الرقعة الكلاسيكي (Aref Ruqaa)', font: "'Aref Ruqaa', serif", fn: (t) => t },
  { id: 'cal_kufi', cat: 'cal', name: 'الخط الكوفي الحديث (Reem Kufi)', font: "'Reem Kufi', sans-serif", fn: (t) => t },
  { id: 'cal_messiri', cat: 'cal', name: 'خط المسيري (El Messiri)', font: "'El Messiri', sans-serif", fn: (t) => t },
  { id: 'cal_lalezar', cat: 'cal', name: 'خط العناوين العريض (Lalezar)', font: "'Lalezar', cursive", fn: (t) => t },
  { id: 'cal_tajawal', cat: 'cal', name: 'خط تجوال العصري (Tajawal)', font: "'Tajawal', sans-serif", fn: (t) => t },
  { id: 'cal_cairo', cat: 'cal', name: 'خط القاهرة الثقيل (Cairo Black)', font: "'Cairo', sans-serif", fn: (t) => t },

  // --- Frames & Gaming/Bio Decorations (10) ---
  { id: 'fr_wings', cat: 'frames', name: 'أجنحة النجوم', fn: (t) => `★彡 ${t} 彡★` },
  { id: 'fr_tribal', cat: 'frames', name: 'إطار الأساطير (PUBG/FF)', fn: (t) => `꧁༒ ${t} ༒꧂` },
  { id: 'fr_crown', cat: 'frames', name: 'تاج الملوك', fn: (t) => `👑 『 ${t} 』 👑` },
  { id: 'fr_spark', cat: 'frames', name: 'توهج وبريق', fn: (t) => `✦ ✧ ${t} ✧ ✦` },
  { id: 'fr_floral', cat: 'frames', name: 'إطار وردي ناعم', fn: (t) => `❀ ━ ${t} ━ ❀` },
  { id: 'fr_sword', cat: 'frames', name: 'درع المحارب', fn: (t) => `⚔️ 【 ${t} 】 ⚔️` },
  { id: 'fr_fire', cat: 'frames', name: 'ناري للستوري', fn: (t) => `🔥 ⚡ ${t} ⚡ 🔥` },
  { id: 'fr_heart', cat: 'frames', name: 'قلوب أنيقة', fn: (t) => `❥• ${t} •❥` },
  { id: 'fr_diamond', cat: 'frames', name: 'ألماس فاخر', fn: (t) => `❖ ── ${t} ── ❖` },
  { id: 'fr_vip', cat: 'frames', name: 'وسام VIP', fn: (t) => `♛『 ${t} 』♛` }
];

const SYMBOL_GROUPS = [
  { title: 'تيجان وملكية', items: ['👑', '♛', '♚', '⚜️', '🏆', '💎', '❖', '۞'] },
  { title: 'نجوم وبريق', items: ['✦', '✧', '★', '☆', '⋆', '✨', '⚡', '🔥'] },
  { title: 'قلوب ورموز ناعمة', items: ['❤️', '🖤', '🤍', '❥', '♡', '❀', '✿', '🌸'] },
  { title: 'أقواس وفواصل للبايو', items: ['『', '』', '【', '】', '﴿', '﴾', '꧁', '꧂', '༒', '⫷', '⫸', '━'] },
  { title: 'ألعاب ورياضة', items: ['⚔️', '🛡️', '🎯', '⚽', '🎮', '🦅', '🦁', '🐺'] }
];

function showToast(msg = 'تم النسخ بنجاح ✓') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 1450);
}

window.copyRaw = async function (text, btn = null) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  if (btn) {
    const prev = btn.textContent;
    btn.textContent = '✓ تم النسخ';
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = prev;
      btn.classList.remove('copied');
    }, 1250);
  }
  recordHistory(text);
  showToast('تم النسخ بنجاح ✓');
};

const HIST_KEY = 'zakhrafa_pro_history_v1';
let copyHistory = JSON.parse(localStorage.getItem(HIST_KEY) || '[]');

function recordHistory(text) {
  if (!text) return;
  copyHistory = [text, ...copyHistory.filter((x) => x !== text)].slice(0, 12);
  try { localStorage.setItem(HIST_KEY, JSON.stringify(copyHistory)); } catch {}
  updateCounts();
  if (currentTab === 'history') renderHistory();
}

function renderHistory() {
  const box = document.getElementById('historyList');
  if (!box) return;
  if (!copyHistory.length) {
    box.innerHTML = '<div style="text-align:center; color:var(--muted); padding:20px;">السجل فارغ حالياً — انسخ أي زخرفة لتظهر هنا.</div>';
    return;
  }
  box.innerHTML = copyHistory.map((item) => `
    <div class="history-item">
      <span>${escapeHtml(item)}</span>
      <button class="copy-btn" style="flex:0 0 auto; padding:6px 14px;" onclick="copyEncoded(this, '${encodeURIComponent(item)}')">📋 نسخ</button>
    </div>
  `).join('');
}

window.clearHistory = function () {
  copyHistory = [];
  localStorage.removeItem(HIST_KEY);
  updateCounts();
  renderHistory();
  showToast('تم مسح السجل');
};

window.copyEncoded = function (btn, encoded) {
  window.copyRaw(decodeURIComponent(encoded), btn);
};

window.insertSymbol = function (sym) {
  const input = document.getElementById('textInput');
  input.value = `${input.value} ${sym}`.trim();
  renderAll();
  window.copyRaw(sym);
};

function renderSymbols() {
  const box = document.getElementById('symbolsGroups');
  box.innerHTML = SYMBOL_GROUPS.map((g) => `
    <div class="sym-group">
      <h4>${escapeHtml(g.title)}</h4>
      <div class="sym-row">
        ${g.items.map((sym) => `<button class="sym-btn" onclick="insertSymbol('${sym}')" title="إضافة ونسخ">${sym}</button>`).join('')}
      </div>
    </div>
  `).join('');
}

function updateCounts() {
  const byCat = (c) => STYLES.filter((s) => s.cat === c).length;
  document.getElementById('cnt-all').textContent = STYLES.length;
  document.getElementById('cnt-en').textContent = byCat('en');
  document.getElementById('cnt-ar').textContent = byCat('ar');
  document.getElementById('cnt-cal').textContent = byCat('cal');
  document.getElementById('cnt-frames').textContent = byCat('frames');
  document.getElementById('cnt-fav').textContent = favIds.size;
  const histEl = document.getElementById('cnt-hist');
  if (histEl) histEl.textContent = copyHistory.length;
  document.getElementById('stylesCountChip').textContent = `${STYLES.length} نمط`;
}

function renderBioPreview(raw) {
  const box = document.getElementById('bioMockPreview');
  if (!box) return;
  const isArabic = /[\u0600-\u06FF]/.test(raw);
  const decorated = isArabic ? `♛ ${tatweelArabic(raw, 1)} ♛` : mapAlpha(raw, 0x1D4D0, 0x1D4EA);
  if (previewPlatform === 'ig') {
    box.innerHTML = `
      <div class="bio-avatar">${escapeHtml([...raw][0] || 'Z')}</div>
      <div>
        <div style="font-weight:900; font-size:1rem;">${escapeHtml(decorated)}</div>
        <div style="font-size:0.78rem; color:var(--muted);">@official_profile • حساب موثّق ✦</div>
      </div>
    `;
  } else {
    box.innerHTML = `
      <div class="bio-avatar">🎮</div>
      <div>
        <div style="font-weight:900; font-size:1rem;">꧁༒ ${escapeHtml(decorated)} ༒꧂</div>
        <div style="font-size:0.78rem; color:var(--muted);">Clan Leader • Level 85 🏆</div>
      </div>
    `;
  }
}

window.exportStylePng = function (styleId) {
  const styleObj = STYLES.find((s) => s.id === styleId);
  if (!styleObj) return;
  const raw = document.getElementById('textInput').value.trim() || 'مصطفى';
  const text = styleObj.fn(raw);
  const canvas = document.getElementById('exportCanvas');
  const sizeVal = document.getElementById('pngSizeSelect')?.value || '1200x630';
  const bgMode = document.getElementById('pngBgSelect')?.value || 'dark';
  const [w, h] = sizeVal.split('x').map(Number);
  canvas.width = w || 1200;
  canvas.height = h || 630;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (bgMode !== 'transparent') {
    if (bgMode === 'light') {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (bgMode === 'gold') {
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#451a03');
      grad.addColorStop(0.5, '#b45309');
      grad.addColorStop(1, '#451a03');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#090b12');
      grad.addColorStop(0.5, '#1e1b4b');
      grad.addColorStop(1, '#090b12');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.strokeStyle = bgMode === 'light' ? '#0f172a' : '#f59e0b';
    ctx.lineWidth = 8;
    ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);
  }

  ctx.fillStyle = bgMode === 'light' ? '#0f172a' : '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontFamily = styleObj.font || "'Cairo', sans-serif";
  const fontSize = canvas.height > 1200 ? 96 : 84;
  ctx.font = `700 ${fontSize}px ${fontFamily}`;
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 - 10, canvas.width - 140);

  if (bgMode !== 'transparent') {
    ctx.fillStyle = bgMode === 'light' ? '#b45309' : '#fbbf24';
    ctx.font = "700 26px 'Cairo', sans-serif";
    ctx.fillText('Zakhrafa Pro', canvas.width / 2, canvas.height - 72);
  }

  const link = document.createElement('a');
  link.download = `zakhrafa-${styleId}-${sizeVal}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  showToast('تم تحميل الصورة PNG ✓');
};

// --- MIX & MATCH CUSTOMIZER ---
const MIX_FONTS = [
  { id: 'none', name: 'بدون تغيير (النص الأصلي)', fn: (t) => t },
  { id: 'tat1', name: 'كشيدة عربية ناعمة', fn: (t) => tatweelArabic(t, 1) },
  { id: 'tat2', name: 'تطويل ملكي فاخر', fn: (t) => tatweelArabic(t, 2) },
  { id: 'tash', name: 'تشكيل أدبي + كشيدة', fn: (t) => ornateArabic(tatweelArabic(t, 1), DIACRITICS_1) },
  { id: 'en_script', name: 'English Royal Script', fn: (t) => mapAlpha(t, 0x1D4D0, 0x1D4EA) },
  { id: 'en_bold', name: 'English Bold Serif', fn: (t) => mapAlpha(t, 0x1D400, 0x1D41A, 0x1D7CE) },
  { id: 'en_fraktur', name: 'English Gothic', fn: (t) => mapFraktur(t) },
  { id: 'en_double', name: 'English Double-Struck', fn: (t) => mapDoubleStruck(t) },
  { id: 'en_small', name: 'English Small Caps', fn: (t) => [...t.toLowerCase()].map((c) => SMALL_CAPS[c] || c).join('') },
  { id: 'en_circle', name: 'English Bubbles', fn: (t) => mapCircled(t) }
];

const MIX_FRAMES = [
  { id: 'none', name: 'بدون إطار', wrap: (t) => t },
  { id: 'crown', name: '👑 『 تاج الملوك 』 👑', wrap: (t) => `👑 『 ${t} 』 👑` },
  { id: 'tribal', name: '꧁༒ إطار الأساطير ༒꧂', wrap: (t) => `꧁༒ ${t} ༒꧂` },
  { id: 'wings', name: '★彡 أجنحة النجوم 彡★', wrap: (t) => `★彡 ${t} 彡★` },
  { id: 'quran', name: '﴿ أقواس مزخرفة ﴾', wrap: (t) => `﴿ ${t} ﴾` },
  { id: 'diamond', name: '❖ ── ألماس فاخر ── ❖', wrap: (t) => `❖ ── ${t} ── ❖` },
  { id: 'spark', name: '✦ ✧ بريق ✧ ✦', wrap: (t) => `✦ ✧ ${t} ✧ ✦` },
  { id: 'fire', name: '🔥 ⚡ ناري ⚡ 🔥', wrap: (t) => `🔥 ⚡ ${t} ⚡ 🔥` },
  { id: 'heart', name: '❥• قلوب أنيقة •❥', wrap: (t) => `❥• ${t} •❥` }
];

function initMixControls() {
  const fSel = document.getElementById('mixFontSelect');
  const frSel = document.getElementById('mixFrameSelect');
  if (!fSel || !frSel) return;
  fSel.innerHTML = MIX_FONTS.map((f) => `<option value="${f.id}">${escapeHtml(f.name)}</option>`).join('');
  frSel.innerHTML = MIX_FRAMES.map((fr) => `<option value="${fr.id}">${escapeHtml(fr.name)}</option>`).join('');
}

window.renderMixResult = function () {
  const raw = document.getElementById('textInput').value.trim() || 'مصطفى';
  const fId = document.getElementById('mixFontSelect')?.value || 'tat1';
  const frId = document.getElementById('mixFrameSelect')?.value || 'crown';
  const fontObj = MIX_FONTS.find((x) => x.id === fId) || MIX_FONTS[0];
  const frameObj = MIX_FRAMES.find((x) => x.id === frId) || MIX_FRAMES[0];
  const out = frameObj.wrap(fontObj.fn(raw));
  const box = document.getElementById('mixResultOutput');
  if (box) box.textContent = out;
  return out;
};

window.copyMixResult = function (btn) {
  window.copyRaw(window.renderMixResult(), btn);
};

window.randomizeMix = function (stayInMix = false) {
  const fSel = document.getElementById('mixFontSelect');
  const frSel = document.getElementById('mixFrameSelect');
  if (fSel && frSel) {
    fSel.selectedIndex = Math.floor(Math.random() * MIX_FONTS.length);
    frSel.selectedIndex = 1 + Math.floor(Math.random() * (MIX_FRAMES.length - 1));
  }
  if (!stayInMix) {
    const mixTabBtn = Array.from(document.querySelectorAll('.tab-btn')).find((b) => b.textContent.includes('صانع مخصص'));
    if (mixTabBtn) window.setTab('mix', mixTabBtn);
  } else {
    window.renderMixResult();
  }
  showToast('تم توليد تشكيلة عشوائية 🎲');
};

// --- MULTI-LINE BIO BUILDER ---
window.renderBioBuilder = function () {
  const l1 = document.getElementById('bioLine1')?.value.trim() || 'مصطفى';
  const l2 = document.getElementById('bioLine2')?.value.trim() || '';
  const l3 = document.getElementById('bioLine3')?.value.trim() || '';
  const tpl = document.getElementById('bioTemplateSelect')?.value || 'royal';
  const isAr = /[\u0600-\u06FF]/.test(l1);
  const styledName = isAr ? tatweelArabic(l1, 1) : mapAlpha(l1, 0x1D4D0, 0x1D4EA);

  let lines = [];
  if (tpl === 'royal') {
    lines.push(`♛ ━━ ${styledName} ━━ ♛`);
    if (l2) lines.push(`✦ ${l2}`);
    if (l3) lines.push(`❖ ${l3}`);
  } else if (tpl === 'gamer') {
    lines.push(`꧁༒ ${styledName} ༒꧂`);
    if (l2) lines.push(`⚔️ ${l2}`);
    if (l3) lines.push(`🏆 ${l3}`);
  } else {
    lines.push(`✦ ${styledName} ✦`);
    if (l2) lines.push(`• ${l2}`);
    if (l3) lines.push(`↳ ${l3}`);
  }
  const out = lines.join('\n');
  const box = document.getElementById('bioBuilderOutput');
  if (box) box.textContent = out;
  return out;
};

window.copyBioBuilder = function (btn) {
  window.copyRaw(window.renderBioBuilder(), btn);
};

window.shareCurrentText = function () {
  const raw = document.getElementById('textInput').value.trim();
  const base = `${window.location.origin}${window.location.pathname}`;
  const url = raw ? `${base}?t=${encodeURIComponent(raw)}` : base;
  window.copyRaw(url);
  showToast('تم نسخ رابط المشاركة 🔗');
};

window.renderAll = function () {
  updateCounts();
  const raw = document.getElementById('textInput').value.trim() || 'مصطفى';
  renderBioPreview(raw);
  renderMixResult();
  renderBioBuilder();

  const pngBar = document.getElementById('pngOptionsBar');
  const mixPanel = document.getElementById('mixPanel');
  const bioPanel = document.getElementById('bioBuilderPanel');
  const symPanel = document.getElementById('symbolsPanel');
  const histPanel = document.getElementById('historyPanel');
  const grid = document.getElementById('stylesGrid');

  pngBar.classList.toggle('hidden', currentTab !== 'cal');
  mixPanel.classList.toggle('hidden', currentTab !== 'mix');
  bioPanel.classList.toggle('hidden', currentTab !== 'bio');
  symPanel.classList.toggle('hidden', currentTab !== 'symbols');
  histPanel.classList.toggle('hidden', currentTab !== 'history');

  const isSpecialTab = ['mix', 'bio', 'symbols', 'history'].includes(currentTab);
  grid.classList.toggle('hidden', isSpecialTab);
  if (currentTab === 'history') renderHistory();
  if (isSpecialTab) return;

  const query = (document.getElementById('styleSearch')?.value || '').trim().toLowerCase();
  const list = STYLES.filter((s) => {
    const matchTab = currentTab === 'fav' ? favIds.has(s.id) : (currentTab === 'all' || s.cat === currentTab);
    const matchSearch = !query || s.name.toLowerCase().includes(query);
    return matchTab && matchSearch;
  });

  if (!list.length) {
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; color:var(--muted); padding:34px;">لا توجد نتائج مطابقة حالياً.</div>';
    return;
  }

  const catLabels = { en: 'English', ar: 'عربي', cal: 'خط فني', frames: 'إطار' };
  grid.innerHTML = list.map((s) => {
    const out = s.fn(raw);
    const isFav = favIds.has(s.id);
    const fontStyle = s.font ? `font-family:${s.font}; font-size:1.42rem;` : '';
    const pngBtn = s.cat === 'cal'
      ? `<button class="png-btn" onclick="exportStylePng('${s.id}')">🖼️ حفظ PNG</button>`
      : '';
    return `
      <article class="style-card">
        <div class="style-head">
          <span>${escapeHtml(s.name)}</span>
          <span class="cat-tag">${catLabels[s.cat] || ''}</span>
        </div>
        <div class="style-output" style="${fontStyle}">${escapeHtml(out)}</div>
        <div class="card-actions">
          <button class="copy-btn" onclick="copyEncoded(this, '${encodeURIComponent(out)}')">📋 نسخ</button>
          ${pngBtn}
          <button class="fav-btn ${isFav ? 'active' : ''}" onclick="toggleFav('${s.id}')" title="حفظ بالمفضلة">♥</button>
        </div>
      </article>
    `;
  }).join('');
};

window.toggleFav = function (id) {
  if (favIds.has(id)) favIds.delete(id); else favIds.add(id);
  localStorage.setItem(FAV_KEY, JSON.stringify([...favIds]));
  renderAll();
};

window.setTab = function (tab, btn) {
  currentTab = tab;
  document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  renderAll();
};

window.setPreset = function (txt) {
  document.getElementById('textInput').value = txt;
  renderAll();
};

window.clearInput = function () {
  document.getElementById('textInput').value = '';
  document.getElementById('textInput').focus();
  renderAll();
};

window.toggleBioPreview = function () {
  const on = document.getElementById('livePreviewToggle').checked;
  document.getElementById('bioPreviewBox').classList.toggle('hidden', !on);
};

window.setPreviewPlatform = function (platform, btn) {
  previewPlatform = platform;
  document.querySelectorAll('.mini-pill').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  renderAll();
};

window.toggleTheme = function () {
  document.body.classList.toggle('light');
  const isLight = document.body.classList.contains('light');
  document.getElementById('themeToggleBtn').textContent = isLight ? '🌙 ليلي' : '☀️ فاتح';
};

// Hydrate from ?t= share parameter
const urlText = new URLSearchParams(window.location.search).get('t');
if (urlText) {
  document.getElementById('textInput').value = urlText.slice(0, 120);
}

initMixControls();
renderSymbols();
renderAll();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
