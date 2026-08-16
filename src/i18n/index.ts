import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

import commonEn from '@/locales/en/common.json'
import authEn from '@/locales/en/auth.json'
import navEn from '@/locales/en/nav.json'
import adminEn from '@/locales/en/admin.json'
import teacherEn from '@/locales/en/teacher.json'
import guardianEn from '@/locales/en/guardian.json'

import commonNe from '@/locales/ne/common.json'
import authNe from '@/locales/ne/auth.json'
import navNe from '@/locales/ne/nav.json'
import adminNe from '@/locales/ne/admin.json'
import teacherNe from '@/locales/ne/teacher.json'
import guardianNe from '@/locales/ne/guardian.json'

export const defaultNS = 'common'

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { common: commonEn, auth: authEn, nav: navEn, admin: adminEn, teacher: teacherEn, guardian: guardianEn },
      ne: { common: commonNe, auth: authNe, nav: navNe, admin: adminNe, teacher: teacherNe, guardian: guardianNe },
    },
    fallbackLng: 'ne',
    // Nepali is the pilot default; English is opt-in via the toggle.
    lng: undefined,
    defaultNS,
    ns: ['common', 'auth', 'nav', 'admin', 'teacher', 'guardian'],
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'school_admin.lang',
    },
  })

// If nothing is cached yet, force the Nepali default rather than trusting navigator language.
if (!localStorage.getItem('school_admin.lang')) {
  void i18n.changeLanguage('ne')
}

// Keep the document lang attribute in sync (a11y/SEO); Nepali is written LTR so dir never changes.
function syncDocumentLang(lng: string) {
  document.documentElement.lang = lng
}
i18n.on('languageChanged', syncDocumentLang)
syncDocumentLang(i18n.resolvedLanguage ?? 'ne')

export default i18n
