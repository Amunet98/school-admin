import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

/** ne ⇄ en toggle. i18next-browser-languagedetector persists the choice to localStorage. */
export function LanguageToggle() {
  const { i18n, t } = useTranslation('common')
  const isNepali = i18n.resolvedLanguage === 'ne'

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-label={t('language')}
      onClick={() => void i18n.changeLanguage(isNepali ? 'en' : 'ne')}
    >
      {isNepali ? 'English' : 'नेपाली'}
    </Button>
  )
}
