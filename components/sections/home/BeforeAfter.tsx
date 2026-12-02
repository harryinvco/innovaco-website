'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { AnimatePresence, motion } from 'framer-motion'
import { SectionHeading } from '@/components/shared/SectionHeading'
import { cn } from '@/lib/utils'

interface GalleryItem {
  id: string
  /**
   * Two separate shots the site labels itself. Only the mattress job was
   * photographed this way; everything else arrived as a finished composite.
   */
  pair?: { before: string; after: string }
  /** Composites that already carry their own before/after labels baked in */
  images: string[]
}

const gallery: GalleryItem[] = [
  {
    id: 'sofa',
    images: [
      '/images/sofa-grey-before-after.webp',
      '/images/sofa-beige-before-after.webp',
      '/images/sofa-pink-before-after.webp',
    ],
  },
  {
    id: 'mattress',
    pair: {
      before: '/images/mattress-before.webp',
      after: '/images/mattress-after.webp',
    },
    images: ['/images/mattress-before-after.webp'],
  },
  {
    id: 'leather',
    images: [
      '/images/leather-corner-before-after.webp',
      '/images/leather-sofa-before-after.webp',
    ],
  },
  { id: 'radiator', images: ['/images/radiator-before-after.webp'] },
]

export function BeforeAfter() {
  const t = useTranslations('homepage.gallery')
  const [active, setActive] = useState(0)
  const current = gallery[active]

  return (
    <section className="section relative overflow-hidden bg-ink-50/60">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(38,120,209,0.05),transparent_65%)]" />

      <div className="container-page relative">
        <SectionHeading
          eyebrow={t('badge')}
          title={t('title')}
          subtitle={t('subtitle')}
        />

        <div className="mt-10 flex justify-center">
          <div
            role="tablist"
            aria-label={t('title')}
            className="inline-flex flex-wrap justify-center gap-1 rounded-xl border border-ink-100 bg-white p-1 shadow-sm"
          >
            {gallery.map((item, i) => (
              <button
                key={item.id}
                role="tab"
                aria-selected={active === i}
                onClick={() => setActive(i)}
                className={cn(
                  'rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-200 sm:px-5',
                  active === i
                    ? 'bg-crystal-500 text-white shadow-sm'
                    : 'text-ink-400 hover:text-ink-800'
                )}
              >
                {t(item.id)}
              </button>
            ))}
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-3xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              {current.pair && (
                <div className="mb-4 grid grid-cols-2 gap-3 sm:gap-4">
                  {[
                    { src: current.pair.before, label: t('before'), tone: 'bg-ink-900/80' },
                    { src: current.pair.after, label: t('after'), tone: 'bg-crystal-500' },
                  ].map((panel) => (
                    <figure
                      key={panel.label}
                      className="group relative overflow-hidden rounded-2xl"
                    >
                      <Image
                        src={panel.src}
                        alt={`${t(current.id)} — ${panel.label}`}
                        width={640}
                        height={480}
                        sizes="(max-width: 768px) 45vw, 380px"
                        className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
                      <figcaption
                        className={cn(
                          'absolute bottom-3 left-3 rounded-lg px-3 py-1.5 text-xs font-bold text-white backdrop-blur-sm',
                          panel.tone
                        )}
                      >
                        {panel.label}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}

              {/* Columns, not a grid: these composites carry their own
                  before/after labels, so cropping them to a shared aspect
                  would cut the labels off. */}
              <div
                className={cn(
                  'gap-4',
                  current.images.length > 1 && 'sm:columns-2 sm:gap-4'
                )}
              >
                {current.images.map((src) => (
                  <Image
                    key={src}
                    src={src}
                    alt={t(current.id)}
                    width={1400}
                    height={1400}
                    sizes="(max-width: 640px) 92vw, 380px"
                    className="mb-4 h-auto w-full break-inside-avoid rounded-2xl shadow-card"
                  />
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-2 flex justify-center gap-2">
          {gallery.map((item, i) => (
            <button
              key={item.id}
              onClick={() => setActive(i)}
              aria-label={t(item.id)}
              className={cn(
                'h-2.5 rounded-full transition-all duration-300',
                active === i ? 'w-8 bg-crystal-500' : 'w-2.5 bg-ink-200 hover:bg-ink-300'
              )}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
