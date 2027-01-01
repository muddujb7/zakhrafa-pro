'use strict';

let currentTab = 'all';
const FAV_KEY = 'zakhrafa_pro_favs_v2';
const HIST_KEY = 'zakhrafa_pro_history_v2';
let favIds = new Set(JSON.parse(localStorage.getItem(FAV_KEY) || '[]'));
let copyHistory = JSON.parse(localStorage.getItem(HIST_KEY) || '[]');

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normalizeDigits(text) {
  return String(text ?? '').replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

function mapAlpha(text, upperStart, lowerStart, digitStart = null) {
  const src = digitStart !== null ? normalizeDigits(text) : text;
  return [...src].map((ch) => {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) return String.fromCodePoint(upperStart + (code - 65));
    if (code >= 97 && code <= 122) return String.fromCodePoint(lowerStart + (code - 97));
    if (digitStart !== null && code >= 48 && code <= 57) return String.fromCodePoint(digitStart + (code - 48));
    return ch;
  }).join('');
}

const SCRIPT_EXC = { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ', e: 'ℯ', g: 'ℊ', o: 'ℴ' };
function mapScript(text) {
  return [...normalizeDigits(text)].map((ch) => {
    if (SCRIPT_EXC[ch]) return SCRIPT_EXC[ch];
    const c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x1D49C + (c - 65));
    if (c >= 97 && c <= 122) return String.fromCodePoint(0x1D4B6 + (c - 97));
    if (c >= 48 && c <= 57) return String.fromCodePoint(0x1D7CE + (c - 48));
    return ch;
  }).join('');
}

const FRAKTUR_EXC = { C: 'ℭ', H: 'ℌ', I: 'ℑ', R: 'ℜ', Z: 'ℨ' };
function mapFraktur(text) {
  return [...normalizeDigits(text)].map((ch) => {
    if (FRAKTUR_EXC[ch]) return FRAKTUR_EXC[ch];
    const c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x1D504 + (c - 65));
    if (c >= 97 && c <= 122) return String.fromCodePoint(0x1D51E + (c - 97));
    if (c >= 48 && c <= 57) return String.fromCodePoint(0x1D7CE + (c - 48));
    return ch;
  }).join('');
}

const DOUBLE_EXC = { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' };
function mapDoubleStruck(text) {
  return [...normalizeDigits(text)].map((ch) => {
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
  n:'ɴ', o:'ᴏ', p:'ᴘ', q:'ǫ', r:'ʀ', s:'s', t:'ᴛ', u:'ᴜ', v:'ᴠ', w:'ᴡ', x:'x', y:'ʏ', z:'ᴢ',
  0:'⁰', 1:'¹', 2:'²', 3:'³', 4:'⁴', 5:'⁵', 6:'⁶', 7:'⁷', 8:'⁸', 9:'⁹'
};

const SUPERSCRIPT = {
  a:'ᵃ', b:'ᵇ', c:'ᶜ', d:'ᵈ', e:'ᵉ', f:'ᶠ', g:'ᵍ', h:'ʰ', i:'ⁱ', j:'ʲ', k:'ᵏ', l:'ˡ', m:'ᵐ',
  n:'ⁿ', o:'ᵒ', p:'ᵖ', q:'q', r:'ʳ', s:'ˢ', t:'ᵗ', u:'ᵘ', v:'ᵛ', w:'ʷ', x:'ˣ', y:'ʸ', z:'ᶻ',
  0:'⁰', 1:'¹', 2:'²', 3:'³', 4:'⁴', 5:'⁵', 6:'⁶', 7:'⁷', 8:'⁸', 9:'⁹'
};

const SUBSCRIPT = {
  a:'ₐ', e:'ₑ', h:'ₕ', i:'ᵢ', j:'ⱼ', k:'ₖ', l:'ₗ', m:'ₘ', n:'ₙ', o:'ₒ', p:'ₚ', r:'ᵣ', s:'ₛ',
  t:'ₜ', u:'ᵤ', v:'ᵥ', x:'ₓ', 0:'₀', 1:'₁', 2:'₂', 3:'₃', 4:'₄', 5:'₅', 6:'₆', 7:'₇', 8:'₈', 9:'₉'
};

const FLIP_MAP = {
  a:'ɐ', b:'q', c:'ɔ', d:'p', e:'ǝ', f:'ɟ', g:'ƃ', h:'ɥ', i:'ᴉ', j:'ɾ', k:'ʞ', l:'l', m:'ɯ',
  n:'u', o:'o', p:'d', q:'b', r:'ɹ', s:'s', t:'ʇ', u:'n', v:'ʌ', w:'ʍ', x:'x', y:'ʎ', z:'z',
  A:'∀', B:'q', C:'Ɔ', D:'p', E:'Ǝ', F:'Ⅎ', G:'פ', H:'H', I:'I', J:'ſ', K:'ʞ', L:'˥', M:'W',
  N:'N', O:'O', P:'Ԁ', Q:'Q', R:'ɹ', S:'S', T:'┴', U:'∩', V:'Λ', W:'M', X:'X', Y:'⅄', Z:'Z',
  0:'0', 1:'Ɩ', 2:'ᄅ', 3:'Ɛ', 4:'ㄣ', 5:'ϛ', 6:'9', 7:'ㄥ', 8:'8', 9:'6'
};

function mapCircled(text) {
  return [...normalizeDigits(text)].map((ch) => {
    const c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x24B6 + c - 65);
    if (c >= 97 && c <= 122) return String.fromCodePoint(0x24D0 + c - 97);
    if (c >= 49 && c <= 57) return String.fromCodePoint(0x2460 + c - 49);
    if (c === 48) return '⓪';
    return ch;
  }).join('');
}

function mapNegCircled(text) {
  return [...normalizeDigits(text).toUpperCase()].map((ch) => {
    const c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x1F150 + c - 65);
    if (c >= 49 && c <= 57) return String.fromCodePoint(0x2776 + c - 49);
    if (c === 48) return '⓿';
    return ch;
  }).join('');
}

function mapSquared(text) {
  return [...normalizeDigits(text).toUpperCase()].map((ch) => {
    const c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x1F130 + c - 65);
    if (c >= 48 && c <= 57) return `${ch}\uFE0F\u20E3`;
    return ch;
  }).join('');
}

function mapNegSquared(text) {
  return [...normalizeDigits(text).toUpperCase()].map((ch) => {
    const c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x1F170 + c - 65);
    if (c >= 48 && c <= 57) return `${ch}\uFE0F\u20E3`;
    return ch;
  }).join('');
}

function mapParenthesized(text) {
  return [...normalizeDigits(text).toLowerCase()].map((ch) => {
    const c = ch.charCodeAt(0);
    if (c >= 97 && c <= 122) return String.fromCodePoint(0x249C + c - 97);
    if (c >= 49 && c <= 57) return String.fromCodePoint(0x2474 + c - 49);
    if (c === 48) return '(0)';
    return ch;
  }).join('');
}

function mapFullwidth(text) {
  return [...normalizeDigits(text)].map((ch) => {
    const c = ch.charCodeAt(0);
    if (c >= 33 && c <= 126) return String.fromCodePoint(0xFF01 + c - 33);
    return ch;
  }).join('');
}

const AR_BASE_RE = /^[\u0621-\u064A\u066E-\u06D3]$/;
const AR_COMB_RE = /[\u064B-\u065F\u0670\u0610-\u061A\u06D6-\u06ED]/;
const NON_CONN_AR = new Set(['ا','أ','إ','آ','ٱ','د','ذ','ر','ز','و','ؤ','ة','ء','ى','ـ',' ']);
const AR_VOWEL_LETTERS = new Set(['ا','أ','إ','آ','ٱ','و','ؤ','ي','ى','ة','ء','ـ']);

function splitArabicGraphemes(text) {
  const clusters = [];
  for (const ch of String(text ?? '')) {
    if (AR_COMB_RE.test(ch) && clusters.length > 0) {
      clusters[clusters.length - 1] += ch;
    } else {
      clusters.push(ch);
    }
  }
  return clusters;
}

function tatweelArabic(text, count = 1, rhythmic = false) {
  const clusters = splitArabicGraphemes(text);
  return clusters.map((cluster, idx) => {
    const base = cluster[0];
    const nextCluster = clusters[idx + 1];
    if (!nextCluster) return cluster;
    const nextBase = nextCluster[0];
    if (NON_CONN_AR.has(base) || nextBase === 'ـ') return cluster;
    if (base === 'ل' && ['ا', 'أ', 'إ', 'آ'].includes(nextBase)) return cluster;
    if (AR_BASE_RE.test(base) && AR_BASE_RE.test(nextBase)) {
      const len = rhythmic ? ((idx % 3) + 1) : count;
      return cluster + 'ـ'.repeat(len);
    }
    return cluster;
  }).join('');
}

const DIACRITICS_SOFT = ['َ', 'ُ', 'ِ', 'ْ'];
const DIACRITICS_RICH = ['َ', 'ُ', 'ِ', 'ّ', 'َ', 'ْ'];
function ornateArabic(text, set = DIACRITICS_SOFT) {
  return splitArabicGraphemes(text).map((cluster, i) => {
    const base = cluster[0];
    // Preserve existing harakat 100% and never put harakat on vowel/silent letters
    if (cluster.length > 1) return cluster;
    if (AR_BASE_RE.test(base) && !AR_VOWEL_LETTERS.has(base)) {
      return cluster + set[i % set.length];
    }
    return cluster;
  }).join('');
}

// Stylistic Arabic letter-form maps (preserve harakat attached to each base letter!)
const AR_ALT_LIGHT = {
  ك: 'ڪ', ه: 'ھ', ي: 'ے', ع: '؏', ل: 'ڸ', م: '۾', س: 'ښ', د: 'ﮃ'
};
const AR_ALT_HEAVY = {
  ا: 'إ', ب: 'ٻ', ت: 'ټ', ث: 'ٽ', ج: 'چ', ح: 'ځ', خ: 'څ', د: 'ﮃ', ذ: 'ڌ',
  ر: 'ڒ', ز: 'ژ', س: 'ښ', ش: 'ڜ', ص: 'ڝ', ض: 'ڞ', ط: 'ڟ', ظ: 'ڠ', ع: '؏',
  غ: 'ۼ', ف: 'ڤ', ق: 'ڨ', ك: 'ڪ', ل: 'ڸ', م: '۾', ن: 'ڻ', ه: 'ھ', و: 'ۄ', ي: 'ے', ى: 'ے'
};
const AR_ALT_PERSO = {
  ك: 'ک', ي: 'ی', ه: 'ہ', ت: 'ت', ن: 'ں', و: 'ؤ'
};

function mapArabicAlt(text, altMap, withTatweel = 0) {
  const mapped = splitArabicGraphemes(text).map((cluster) => {
    const base = cluster[0];
    const marks = cluster.slice(1);
    const rep = altMap[base] || base;
    return rep + marks;
  }).join('');
  return withTatweel > 0 ? tatweelArabic(mapped, withTatweel) : mapped;
}

function joinArabicGraphemes(text, sep) {
  return splitArabicGraphemes(text)
    .map((c) => (c === ' ' ? '   ' : c))
    .join(sep)
    .replace(new RegExp(`(${sep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})?   (${sep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})?`, 'g'), '   ');
}

const STYLES = [
  // --- English Unicode Fonts (30) ---
  { id: 'en_bold', cat: 'en', name: 'Bold Serif', fn: (t) => mapAlpha(t, 0x1D400, 0x1D41A, 0x1D7CE) },
  { id: 'en_italic', cat: 'en', name: 'Italic Serif', fn: (t) => mapAlpha(t, 0x1D434, 0x1D44E, 0x1D7E2) },
  { id: 'en_bold_italic', cat: 'en', name: 'Bold Italic', fn: (t) => mapAlpha(t, 0x1D468, 0x1D482, 0x1D7CE) },
  { id: 'en_script', cat: 'en', name: 'Calligraphy Script', fn: (t) => mapScript(t) },
  { id: 'en_bold_script', cat: 'en', name: 'Royal Bold Script', fn: (t) => mapAlpha(t, 0x1D4D0, 0x1D4EA, 0x1D7CE) },
  { id: 'en_fraktur', cat: 'en', name: 'Gothic Fraktur', fn: (t) => mapFraktur(t) },
  { id: 'en_bold_fraktur', cat: 'en', name: 'Bold Gothic', fn: (t) => mapAlpha(t, 0x1D56C, 0x1D586, 0x1D7CE) },
  { id: 'en_double', cat: 'en', name: 'Double-Struck', fn: (t) => mapDoubleStruck(t) },
  { id: 'en_sans', cat: 'en', name: 'Modern Sans', fn: (t) => mapAlpha(t, 0x1D5A0, 0x1D5BA, 0x1D7E2) },
  { id: 'en_sans_bold', cat: 'en', name: 'Sans Bold', fn: (t) => mapAlpha(t, 0x1D5D4, 0x1D5EE, 0x1D7EC) },
  { id: 'en_sans_italic', cat: 'en', name: 'Sans Italic', fn: (t) => mapAlpha(t, 0x1D608, 0x1D622, 0x1D7E2) },
  { id: 'en_sans_bi', cat: 'en', name: 'Sans Bold Italic', fn: (t) => mapAlpha(t, 0x1D63C, 0x1D656, 0x1D7EC) },
  { id: 'en_mono', cat: 'en', name: 'Typewriter Mono', fn: (t) => mapAlpha(t, 0x1D670, 0x1D68A, 0x1D7F6) },
  { id: 'en_small_caps', cat: 'en', name: 'Small Caps', fn: (t) => [...normalizeDigits(t).toLowerCase()].map((c) => SMALL_CAPS[c] || c).join('') },
  { id: 'en_super', cat: 'en', name: 'Tiny Superscript', fn: (t) => [...normalizeDigits(t).toLowerCase()].map((c) => SUPERSCRIPT[c] || c).join('') },
  { id: 'en_sub', cat: 'en', name: 'Tiny Subscript', fn: (t) => [...normalizeDigits(t).toLowerCase()].map((c) => SUBSCRIPT[c] || c).join('') },
  { id: 'en_fullwidth', cat: 'en', name: 'Aesthetic Wide', fn: (t) => mapFullwidth(t) },
  { id: 'en_circled', cat: 'en', name: 'Bubble Circled', fn: (t) => mapCircled(t) },
  { id: 'en_neg_circled', cat: 'en', name: 'Dark Bubbles', fn: (t) => mapNegCircled(t) },
  { id: 'en_squared', cat: 'en', name: 'Boxed Squared', fn: (t) => mapSquared(t) },
  { id: 'en_neg_squared', cat: 'en', name: 'Dark Squares', fn: (t) => mapNegSquared(t) },
  { id: 'en_paren', cat: 'en', name: 'Parenthesized', fn: (t) => mapParenthesized(t) },
  { id: 'en_flip', cat: 'en', name: 'Upside Down', fn: (t) => [...normalizeDigits(t)].reverse().map((c) => FLIP_MAP[c] || c).join('') },
  { id: 'en_strike', cat: 'en', name: 'Strikethrough', fn: (t) => [...t].map((c) => (c === ' ' ? ' ' : c + '\u0336')).join('') },
  { id: 'en_slash', cat: 'en', name: 'Slash Through', fn: (t) => [...t].map((c) => (c === ' ' ? ' ' : c + '\u0338')).join('') },
  { id: 'en_underline', cat: 'en', name: 'Underline', fn: (t) => [...t].map((c) => (c === ' ' ? ' ' : c + '\u0332')).join('') },
  { id: 'en_double_ul', cat: 'en', name: 'Double Underline', fn: (t) => [...t].map((c) => (c === ' ' ? ' ' : c + '\u0333')).join('') },
  { id: 'en_spaced', cat: 'en', name: 'Spaced Out', fn: (t) => [...t].join(' ') },
  { id: 'en_brackets', cat: 'en', name: 'Editorial Brackets', fn: (t) => `〔 ${mapAlpha(t, 0x1D5D4, 0x1D5EE, 0x1D7EC)} 〕` },
  { id: 'en_double_angle', cat: 'en', name: 'Classic Angle', fn: (t) => `《 ${mapAlpha(t, 0x1D400, 0x1D41A, 0x1D7CE)} 》` },

  // --- Arabic Unicode Styles (Distinct Letter-Forms, Tatweel & Harakat) (16) ---
  { id: 'ar_alt_light', cat: 'ar', name: 'زخرفة حروف ناعمة (بديلة)', fn: (t) => mapArabicAlt(t, AR_ALT_LIGHT, 1) },
  { id: 'ar_alt_heavy', cat: 'ar', name: 'حروف مزخرفة كاملة (نادر)', fn: (t) => mapArabicAlt(t, AR_ALT_HEAVY, 1) },
  { id: 'ar_alt_heavy_raw', cat: 'ar', name: 'حروف مزخرفة بدون تطويل', fn: (t) => mapArabicAlt(t, AR_ALT_HEAVY, 0) },
  { id: 'ar_alt_perso', cat: 'ar', name: 'أسلوب نستعليق / فارسي', fn: (t) => mapArabicAlt(t, AR_ALT_PERSO, 1) },
  { id: 'ar_tatweel_1', cat: 'ar', name: 'كشيدة عربية ناعمة', fn: (t) => tatweelArabic(t, 1) },
  { id: 'ar_tatweel_2', cat: 'ar', name: 'تطويل ملكي متوازن', fn: (t) => tatweelArabic(t, 2) },
  { id: 'ar_tatweel_rhythm', cat: 'ar', name: 'تطويل إيقاعي متدرج', fn: (t) => tatweelArabic(t, 1, true) },
  { id: 'ar_tashkeel_1', cat: 'ar', name: 'تشكيل أدبي ذكي', fn: (t) => ornateArabic(t, DIACRITICS_SOFT) },
  { id: 'ar_tashkeel_2', cat: 'ar', name: 'تشكيل + كشيدة ناعمة', fn: (t) => ornateArabic(tatweelArabic(t, 1), DIACRITICS_RICH) },
  { id: 'ar_tashkeel_alt', cat: 'ar', name: 'حروف بديلة + تشكيل + كشيدة', fn: (t) => ornateArabic(mapArabicAlt(t, AR_ALT_LIGHT, 1), DIACRITICS_SOFT) },
  { id: 'ar_dots', cat: 'ar', name: 'حروف مفصولة بنقاط', fn: (t) => joinArabicGraphemes(t, '•') },
  { id: 'ar_stars_in', cat: 'ar', name: 'نجوم بين الحروف', fn: (t) => joinArabicGraphemes(t, '✦') },
  { id: 'ar_dash_sep', cat: 'ar', name: 'تمديد متقطع بين الحروف', fn: (t) => joinArabicGraphemes(t, 'ـ') },
  { id: 'ar_quran', cat: 'ar', name: 'أقواس مزخرفة ﴿ ﴾', fn: (t) => `﴿ ${tatweelArabic(t, 1)} ﴾` },
  { id: 'ar_andalus', cat: 'ar', name: 'زخرفة أندلسية ۞', fn: (t) => `۞ ${mapArabicAlt(t, AR_ALT_LIGHT, 1)} ۞` },
  { id: 'ar_editorial', cat: 'ar', name: 'اقتباس أنيق « »', fn: (t) => `« ${tatweelArabic(t, 1)} »` },

  // --- Visual Calligraphy & Editorial Fonts + PNG Export (30) ---
  { id: 'cal_amiri', cat: 'cal', name: 'خط النسخ الأصيل (Amiri)', font: "'Amiri', serif", fn: (t) => t },
  { id: 'cal_ruqaa', cat: 'cal', name: 'خط الرقعة الكلاسيكي (Aref Ruqaa)', font: "'Aref Ruqaa', serif", fn: (t) => t },
  { id: 'cal_rakkas', cat: 'cal', name: 'خط رقاص الإعلاني (Rakkas)', font: "'Rakkas', cursive", fn: (t) => t },
  { id: 'cal_lemonada', cat: 'cal', name: 'خط اليد الأنيق (Lemonada)', font: "'Lemonada', cursive", fn: (t) => t },
  { id: 'cal_gulzar', cat: 'cal', name: 'خط نستعليق الفارسي (Gulzar)', font: "'Gulzar', serif", fn: (t) => t },
  { id: 'cal_mirza', cat: 'cal', name: 'خط ميرزا الكلاسيكي (Mirza)', font: "'Mirza', serif", fn: (t) => t },
  { id: 'cal_katibeh', cat: 'cal', name: 'خط كتيبة الرفيع (Katibeh)', font: "'Katibeh', serif", fn: (t) => t },
  { id: 'cal_reem_kufi', cat: 'cal', name: 'الكوفي الهندسي (Reem Kufi)', font: "'Reem Kufi', sans-serif", fn: (t) => t },
  { id: 'cal_kufam', cat: 'cal', name: 'خط كوفام الحديث (Kufam)', font: "'Kufam', sans-serif", fn: (t) => t },
  { id: 'cal_noto_kufi', cat: 'cal', name: 'الكوفي الحديث (Noto Kufi)', font: "'Noto Kufi Arabic', sans-serif", fn: (t) => t },
  { id: 'cal_qahiri', cat: 'cal', name: 'خط قاهري الهندسي (Qahiri)', font: "'Qahiri', sans-serif", fn: (t) => t },
  { id: 'cal_blaka', cat: 'cal', name: 'خط بلاكا المزخرف (Blaka)', font: "'Blaka', cursive", fn: (t) => t },
  { id: 'cal_marhey', cat: 'cal', name: 'خط مرحي الحيوي (Marhey)', font: "'Marhey', sans-serif", fn: (t) => t },
  { id: 'cal_noto_naskh', cat: 'cal', name: 'النسخ الرقمي (Noto Naskh)', font: "'Noto Naskh Arabic', serif", fn: (t) => t },
  { id: 'cal_scheherazade', cat: 'cal', name: 'الخط التراثي (Scheherazade)', font: "'Scheherazade New', serif", fn: (t) => t },
  { id: 'cal_lateef', cat: 'cal', name: 'الخط الأدبي اللطيف (Lateef)', font: "'Lateef', serif", fn: (t) => t },
  { id: 'cal_messiri', cat: 'cal', name: 'خط المسيري (El Messiri)', font: "'El Messiri', sans-serif", fn: (t) => t },
  { id: 'cal_harmattan', cat: 'cal', name: 'الخط المغربي الناعم (Harmattan)', font: "'Harmattan', sans-serif", fn: (t) => t },
  { id: 'cal_markazi', cat: 'cal', name: 'الخط المركزي الكلاسيكي (Markazi)', font: "'Markazi Text', serif", fn: (t) => t },
  { id: 'cal_ibm', cat: 'cal', name: 'الخط التحريري (IBM Plex Arabic)', font: "'IBM Plex Sans Arabic', sans-serif", fn: (t) => t },
  { id: 'cal_readex', cat: 'cal', name: 'الخط الهندسي المرن (Readex Pro)', font: "'Readex Pro', sans-serif", fn: (t) => t },
  { id: 'cal_vazirmatn', cat: 'cal', name: 'خط وزير الحديث (Vazirmatn)', font: "'Vazirmatn', sans-serif", fn: (t) => t },
  { id: 'cal_rubik', cat: 'cal', name: 'خط روبيك المتناسق (Rubik)', font: "'Rubik', sans-serif", fn: (t) => t },
  { id: 'cal_mada', cat: 'cal', name: 'خط مدى النظيف (Mada)', font: "'Mada', sans-serif", fn: (t) => t },
  { id: 'cal_tajawal', cat: 'cal', name: 'خط تجوال العصري (Tajawal)', font: "'Tajawal', sans-serif", fn: (t) => t },
  { id: 'cal_almarai', cat: 'cal', name: 'خط المراعي النظيف (Almarai)', font: "'Almarai', sans-serif", fn: (t) => t },
  { id: 'cal_changa', cat: 'cal', name: 'خط تشانغا الحديث (Changa)', font: "'Changa', sans-serif", fn: (t) => t },
  { id: 'cal_baloo', cat: 'cal', name: 'الخط الدائري المرن (Baloo)', font: "'Baloo Bhaijaan 2', cursive", fn: (t) => t },
  { id: 'cal_lalezar', cat: 'cal', name: 'خط العناوين العريض (Lalezar)', font: "'Lalezar', cursive", fn: (t) => t },
  { id: 'cal_cairo', cat: 'cal', name: 'خط القاهرة الثقيل (Cairo)', font: "'Cairo', sans-serif", fn: (t) => t },

  // --- Clean Classy Frames (12) ---
  { id: 'fr_wings', cat: 'frames', name: 'أجنحة النجوم', fn: (t) => `★彡 ${t} 彡★` },
  { id: 'fr_tribal', cat: 'frames', name: 'إطار كلاسيكي فاخر', fn: (t) => `꧁༒ ${t} ༒꧂` },
  { id: 'fr_crown', cat: 'frames', name: 'تاج ورموز ملكية', fn: (t) => `♛ 『 ${t} 』 ♛` },
  { id: 'fr_spark', cat: 'frames', name: 'توهج هادئ', fn: (t) => `✦ ✧ ${t} ✧ ✦` },
  { id: 'fr_floral', cat: 'frames', name: 'إطار ناعم', fn: (t) => `❀ ━ ${t} ━ ❀` },
  { id: 'fr_diamond', cat: 'frames', name: 'إطار ألماس', fn: (t) => `❖ ── ${t} ── ❖` },
  { id: 'fr_heart', cat: 'frames', name: 'قلب أنيق', fn: (t) => `❥• ${t} •❥` },
  { id: 'fr_laurel', cat: 'frames', name: 'إطار فني مزدوج', fn: (t) => `╔══ ${t} ══╗` },
  { id: 'fr_corner', cat: 'frames', name: 'زوايا هندسية', fn: (t) => `「 ${t} 」` },
  { id: 'fr_double_corner', cat: 'frames', name: 'زوايا مزدوجة', fn: (t) => `『 ${t} 』` },
  { id: 'fr_ornament', cat: 'frames', name: 'زخرفة متناظرة', fn: (t) => `༺ ${t} ༻` },
  { id: 'fr_crest', cat: 'frames', name: 'وسام نجمي', fn: (t) => `✵ ── ${t} ── ✵` }
];

const SYMBOL_GROUPS = [
  { title: 'تيجان وأوسمة', items: ['♛', '♚', '⚜️', '❖', '۞', '✵', '✴', '✦'] },
  { title: 'نجوم وفواصل هادئة', items: ['✧', '★', '☆', '⋆', '·', '•', '─', '━'] },
  { title: 'رموز ناعمة', items: ['❥', '♡', '❀', '✿', '✾', '❁', '☾', '☽'] },
  { title: 'أقواس وإطارات', items: ['『', '』', '「', '」', '【', '】', '﴿', '﴾', '«', '»', '꧁', '꧂', '༺', '༻'] }
];

function showToast(msg = 'تم النسخ بنجاح') {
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

window.copyEncoded = function (btn, encoded) {
  window.copyRaw(decodeURIComponent(encoded), btn);
};

function recordHistory(text) {
  if (!text) return;
  copyHistory = [text, ...copyHistory.filter((x) => x !== text)].slice(0, 12);
  try { localStorage.setItem(HIST_KEY, JSON.stringify(copyHistory)); } catch {}
  updateCounts();
  if (currentTab === 'saved') renderSavedPanel();
}

window.clearHistory = function () {
  copyHistory = [];
  localStorage.removeItem(HIST_KEY);
  updateCounts();
  renderSavedPanel();
  showToast('تم مسح السجل');
};

window.insertSymbol = function (sym) {
  const input = document.getElementById('textInput');
  input.value = input.value.trim() ? `${input.value.trim()} ${sym}` : sym;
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
  document.getElementById('cnt-ar').textContent = byCat('ar');
  document.getElementById('cnt-en').textContent = byCat('en');
  document.getElementById('cnt-cal').textContent = byCat('cal');
  document.getElementById('cnt-frames').textContent = byCat('frames');
  document.getElementById('cnt-saved').textContent = favIds.size + copyHistory.length;
  document.getElementById('stylesCountChip').textContent = `${STYLES.length} نمط`;
}

window.exportStylePng = async function (styleId) {
  const raw = document.getElementById('textInput').value.trim();
  if (!raw) {
    showToast('اكتب نصاً أولاً لتصدير الصورة');
    return;
  }
  const styleObj = STYLES.find((s) => s.id === styleId);
  if (!styleObj) return;

  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready; } catch {}
  }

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
      ctx.fillStyle = '#fafafa';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (bgMode === 'gold') {
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#271a06');
      grad.addColorStop(0.5, '#785616');
      grad.addColorStop(1, '#1c1304');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#09090b');
      grad.addColorStop(0.5, '#18181b');
      grad.addColorStop(1, '#09090b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.strokeStyle = bgMode === 'light' ? '#18181b' : '#d4af37';
    ctx.lineWidth = 6;
    ctx.strokeRect(32, 32, canvas.width - 64, canvas.height - 64);
  }

  ctx.fillStyle = bgMode === 'light' ? '#18181b' : '#fafafa';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontFamily = styleObj.font || "'Cairo', sans-serif";
  const fontSize = canvas.height > 1200 ? 96 : 84;
  ctx.font = `700 ${fontSize}px ${fontFamily}`;
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 - 10, canvas.width - 140);

  if (bgMode !== 'transparent') {
    ctx.fillStyle = bgMode === 'light' ? '#b4860b' : '#d4af37';
    ctx.font = "600 24px 'Cairo', sans-serif";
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
  { id: 'none', name: 'النص الأصلي بدون تعديل', fn: (t) => t },
  { id: 'tat1', name: 'كشيدة عربية ناعمة', fn: (t) => tatweelArabic(t, 1) },
  { id: 'tat2', name: 'تطويل ملكي متوازن', fn: (t) => tatweelArabic(t, 2) },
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
  { id: 'crown', name: '♛ 『 إطار ملكي 』 ♛', wrap: (t) => `♛ 『 ${t} 』 ♛` },
  { id: 'tribal', name: '꧁༒ إطار كلاسيكي ༒꧂', wrap: (t) => `꧁༒ ${t} ༒꧂` },
  { id: 'wings', name: '★彡 أجنحة النجوم 彡★', wrap: (t) => `★彡 ${t} 彡★` },
  { id: 'quran', name: '﴿ أقواس مزخرفة ﴾', wrap: (t) => `﴿ ${t} ﴾` },
  { id: 'diamond', name: '❖ ── ألماس ── ❖', wrap: (t) => `❖ ── ${t} ── ❖` },
  { id: 'spark', name: '✦ ✧ بريق ✧ ✦', wrap: (t) => `✦ ✧ ${t} ✧ ✦` },
  { id: 'ornament', name: '༺ زخرفة متناظرة ༻', wrap: (t) => `༺ ${t} ༻` },
  { id: 'corner', name: '「 زوايا نظيفة 」', wrap: (t) => `「 ${t} 」` }
];

function initMixControls() {
  const fSel = document.getElementById('mixFontSelect');
  const frSel = document.getElementById('mixFrameSelect');
  if (!fSel || !frSel) return;
  fSel.innerHTML = MIX_FONTS.map((f) => `<option value="${f.id}">${escapeHtml(f.name)}</option>`).join('');
  frSel.innerHTML = MIX_FRAMES.map((fr) => `<option value="${fr.id}">${escapeHtml(fr.name)}</option>`).join('');
}

window.renderMixResult = function () {
  const raw = document.getElementById('textInput').value.trim();
  const box = document.getElementById('mixResultOutput');
  if (!box) return '';
  if (!raw) {
    box.textContent = 'اكتب نصاً بالأعلى أولاً...';
    box.style.opacity = '0.55';
    return '';
  }
  box.style.opacity = '1';
  const fId = document.getElementById('mixFontSelect')?.value || 'tat1';
  const frId = document.getElementById('mixFrameSelect')?.value || 'crown';
  const fontObj = MIX_FONTS.find((x) => x.id === fId) || MIX_FONTS[0];
  const frameObj = MIX_FRAMES.find((x) => x.id === frId) || MIX_FRAMES[0];
  const out = frameObj.wrap(fontObj.fn(raw));
  box.textContent = out;
  return out;
};

window.copyMixResult = function (btn) {
  const res = window.renderMixResult();
  if (!res) { showToast('اكتب نصاً بالأعلى أولاً'); return; }
  window.copyRaw(res, btn);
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
};

function renderStyleCard(s, raw) {
  const out = s.fn(raw);
  const isFav = favIds.has(s.id);
  const fontStyle = s.font ? `font-family:${s.font}; font-size:1.58rem; line-height:2.05;` : '';
  const pngBtn = s.cat === 'cal'
    ? `<button class="png-btn" onclick="exportStylePng('${s.id}')">حفظ PNG</button>`
    : '';
  const catLabels = { en: 'English', ar: 'عربي', cal: 'خط فني', frames: 'إطار' };
  return `
    <article class="style-card">
      <div class="style-head">
        <span>${escapeHtml(s.name)}</span>
        <span class="cat-tag">${catLabels[s.cat] || ''}</span>
      </div>
      <div class="style-output" dir="auto" style="${fontStyle}">${escapeHtml(out)}</div>
      <div class="card-actions">
        <button class="copy-btn" onclick="copyEncoded(this, '${encodeURIComponent(out)}')">نسخ</button>
        ${pngBtn}
        <button class="fav-btn ${isFav ? 'active' : ''}" onclick="toggleFav('${s.id}')" title="حفظ بالمفضلة">♥</button>
      </div>
    </article>
  `;
}

function renderSavedPanel() {
  const raw = document.getElementById('textInput').value.trim();
  const favGrid = document.getElementById('favGrid');
  const histBox = document.getElementById('historyList');
  if (favGrid) {
    const favStyles = STYLES.filter((s) => favIds.has(s.id));
    if (!favStyles.length) {
      favGrid.innerHTML = '<div class="empty-state">لا توجد خطوط في المفضلة بعد — اضغط ♥ على أي نمط لحفظه هنا.</div>';
    } else if (!raw) {
      favGrid.innerHTML = '<div class="empty-state">اكتب نصاً بالأعلى لمعاينة خطوطك المفضلة.</div>';
    } else {
      favGrid.innerHTML = favStyles.map((s) => renderStyleCard(s, raw)).join('');
    }
  }
  if (histBox) {
    if (!copyHistory.length) {
      histBox.innerHTML = '<div class="empty-state">السجل فارغ حالياً — انسخ أي نص ليظهر هنا.</div>';
    } else {
      histBox.innerHTML = copyHistory.map((item) => `
        <div class="history-item">
          <span>${escapeHtml(item)}</span>
          <button class="copy-btn" style="flex:0 0 auto; padding:6px 14px;" onclick="copyEncoded(this, '${encodeURIComponent(item)}')">نسخ</button>
        </div>
      `).join('');
    }
  }
}

window.shareCurrentText = function () {
  const raw = document.getElementById('textInput').value.trim();
  const base = `${window.location.origin}${window.location.pathname}`;
  const url = raw ? `${base}?t=${encodeURIComponent(raw)}` : base;
  window.copyRaw(url);
  showToast('تم نسخ رابط المشاركة');
};

window.renderAll = function () {
  updateCounts();
  const inputEl = document.getElementById('textInput');
  const raw = inputEl.value.trim();
  document.getElementById('charCounter').textContent = `${inputEl.value.length} / 140`;
  document.getElementById('clearInputBtn').classList.toggle('hidden', !inputEl.value.length);

  renderMixResult();

  const pngBar = document.getElementById('pngOptionsBar');
  const mixPanel = document.getElementById('mixPanel');
  const symPanel = document.getElementById('symbolsPanel');
  const savedPanel = document.getElementById('savedPanel');
  const grid = document.getElementById('stylesGrid');

  pngBar.classList.toggle('hidden', currentTab !== 'cal');
  mixPanel.classList.toggle('hidden', currentTab !== 'mix');
  symPanel.classList.toggle('hidden', currentTab !== 'symbols');
  savedPanel.classList.toggle('hidden', currentTab !== 'saved');

  const isSpecialTab = ['mix', 'symbols', 'saved'].includes(currentTab);
  grid.classList.toggle('hidden', isSpecialTab);
  if (currentTab === 'saved') renderSavedPanel();
  if (isSpecialTab) return;

  if (!raw) {
    grid.innerHTML = '<div class="empty-state">اكتب اسمك أو أي نص في المربع بالأعلى لتظهر لك جميع الخطوط والزخارف فوراً</div>';
    return;
  }

  const query = (document.getElementById('styleSearch')?.value || '').trim().toLowerCase();
  const list = STYLES.filter((s) => {
    const matchTab = currentTab === 'all' || s.cat === currentTab;
    const matchSearch = !query || s.name.toLowerCase().includes(query);
    return matchTab && matchSearch;
  });

  if (!list.length) {
    grid.innerHTML = '<div class="empty-state">لا توجد خطوط مطابقة لبحثك.</div>';
    return;
  }

  grid.innerHTML = list.map((s) => renderStyleCard(s, raw)).join('');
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

window.clearInput = function () {
  document.getElementById('textInput').value = '';
  document.getElementById('textInput').focus();
  renderAll();
};

window.toggleTheme = function () {
  document.body.classList.toggle('light');
  const isLight = document.body.classList.contains('light');
  document.getElementById('themeToggleBtn').textContent = isLight ? '🌙 ليلي' : '☀️ فاتح';
};

const urlText = new URLSearchParams(window.location.search).get('t');
if (urlText) {
  document.getElementById('textInput').value = urlText.slice(0, 140);
}

initMixControls();
renderSymbols();
renderAll();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
