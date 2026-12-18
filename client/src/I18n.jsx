import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { detectLang, translate, writeCookie } from './i18n';

function messageFor(el, lang) {
  if (el.validity.valueMissing) return translate(lang, 'valid.required');
  if (el.validity.typeMismatch) return translate(lang, 'valid.email');
  if (el.validity.tooShort || el.validity.tooLong) return translate(lang, 'valid.short');
  if (el.validity.rangeUnderflow || el.validity.rangeOverflow) return translate(lang, 'valid.range');
  return '';
}

function paintValidity(el, lang) {
  if (!el || !el.willValidate) return;
  el.setCustomValidity('');
  if (!el.validity.valid) el.setCustomValidity(messageFor(el, lang));
}

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(detectLang);

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'ro';
    if (document.cookie.indexOf('ric_lang=') === -1) {
      writeCookie('ric_lang', lang, 60 * 60 * 24 * 365);
    }
    const onClick = (event) => {
      const button = event.target.closest && event.target.closest('button, input[type="submit"]');
      if (!button || !button.form || button.type !== 'submit') return;
      Array.prototype.forEach.call(button.form.elements, (el) => paintValidity(el, lang));
    };
    const onInput = (event) => {
      if (event.target && event.target.setCustomValidity) event.target.setCustomValidity('');
    };
    document.addEventListener('click', onClick, true);
    document.addEventListener('input', onInput, true);
    document.addEventListener('change', onInput, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('input', onInput, true);
      document.removeEventListener('change', onInput, true);
    };
  }, [lang]);

  const value = useMemo(() => ({
    lang,
    setLang: (next) => {
      const safe = next === 'en' ? 'en' : 'ro';
      writeCookie('ric_lang', safe, 60 * 60 * 24 * 365);
      setLangState(safe);
    },
    t: (key, vars) => translate(lang, key, vars),
  }), [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
