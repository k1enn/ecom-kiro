import { useTranslation } from 'react-i18next'
import { BatteryMedium, Banknote, ShieldCheck } from 'lucide-react'

export default function Footer() {
  const { t } = useTranslation()
  const points = [
    { icon: ShieldCheck, text: t('footer.graded') },
    { icon: BatteryMedium, text: t('footer.battery') },
    { icon: Banknote, text: t('footer.payOnDelivery') },
  ]
  return (
    <footer className="bg-hero text-hero-muted">
      <iframe
        title="Bitexco Financial Tower"
        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.5163082747276!2d106.70180097491865!3d10.771711659280871!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752f3acf87eaeb%3A0xc969a1975f3be32a!2sBitexco%20Financial%20Tower!5e0!3m2!1svi!2s!4v1796442528389!5m2!1svi!2s"
        className="block h-80 w-full border-0"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-6 py-12 md:grid-cols-[1fr_auto]">
        <div>
          <p className="text-xl font-semibold tracking-tight text-hero-foreground">Take Ownership</p>
          <p className="font-serif text-lg text-hero-accent italic">{t('tagline')}</p>
        </div>
        <ul className="space-y-3">
          {points.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3">
              <Icon aria-hidden className="size-5 text-hero-accent" />
              {text}
            </li>
          ))}
        </ul>
        <p className="border-t border-hero-foreground/15 pt-6 text-sm md:col-span-2">{t('footer.credit')}</p>
      </div>
    </footer>
  )
}
