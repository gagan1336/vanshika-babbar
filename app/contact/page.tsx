import type { Metadata } from 'next'
import { BRAND } from '@/lib/brand-config'
import { SiteNav } from '@/components/site-nav'
import { SiteFooter } from '@/components/site-footer'
import { AppointmentForm } from '@/components/appointment-form'
import { WhatsAppEnquiryButton } from '@/components/whatsapp-concierge'

export const metadata: Metadata = {
  title: 'Contact — Dubai & Delhi Bespoke Tailoring Concierge',
  description:
    'Contact Vanshika Babbar for bespoke suit enquiries, business styling, formalwear commissions, and private appointments in Dubai and Delhi.',
  alternates: {
    canonical: '/contact',
  },
}

export default function ContactPage() {
  return (
    <>
      <SiteNav />
      <main className="pt-18 sm:pt-24">
        <section className="bg-chocolate py-14 text-ivory sm:py-24">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
            <span className="text-[10px] uppercase tracking-luxe text-gold">
              Client Correspondence
            </span>
            <h1 className="mt-4 max-w-4xl font-serif text-4xl font-light leading-[1.02] text-ivory sm:text-6xl">
              Direct Atelier Contact{' '}
              <span className="italic text-gold-light">&amp; Private Enquiries</span>
            </h1>
            <p className="mt-6 max-w-2xl text-[15px] leading-[1.9] text-ivory/75">
              Reach our concierge in Dubai or New Delhi for wardrobe consultations, sample
              catalogue enquiries, or press and private client correspondence.
            </p>
          </div>
        </section>

        <section className="bg-ivory py-20 sm:py-28">
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-14 px-6 sm:px-10 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-5">
              <div className="border border-chocolate/12 bg-alabaster p-7">
                <span className="text-[10px] uppercase tracking-luxe text-gold">
                  Direct Channels
                </span>
                <div className="mt-5 space-y-5">
                  <div>
                    <div className="text-[10px] uppercase tracking-luxe text-taupe">
                      Telephone (Click-to-Call)
                    </div>
                    {BRAND.contactPhone ? (
                      <a
                        href={`tel:${BRAND.contactPhone.replace(/\s+/g, '')}`}
                        className="mt-1 block font-serif text-2xl text-chocolate hover:text-gold"
                      >
                        {BRAND.contactPhone}
                      </a>
                    ) : (
                      <p className="mt-1 text-[13px] text-taupe">
                        Official Phone Number · Pending Client Confirmation
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="text-[10px] uppercase tracking-luxe text-taupe">
                      Email Address
                    </div>
                    {BRAND.contactEmail ? (
                      <a
                        href={`mailto:${BRAND.contactEmail}`}
                        className="mt-1 block font-serif text-2xl text-chocolate hover:text-gold"
                      >
                        {BRAND.contactEmail}
                      </a>
                    ) : (
                      <p className="mt-1 text-[13px] text-taupe">
                        Official Email Address · Pending Client Confirmation
                      </p>
                    )}
                  </div>

                  <div className="pt-2">
                    <WhatsAppEnquiryButton
                      label="Message via WhatsApp Concierge"
                      variant="dark"
                      className="w-full"
                    />
                  </div>
                </div>
              </div>

              <div className="border border-chocolate/12 bg-beige/55 p-7">
                <span className="text-[10px] uppercase tracking-luxe text-gold">
                  Locations
                </span>
                <div className="mt-4 space-y-5 text-[14px]">
                  <div>
                    <h2 className="font-serif text-2xl font-light text-chocolate">
                      Dubai, UAE
                    </h2>
                    <p className="mt-1 text-taupe">{BRAND.locations.Dubai.address}</p>
                  </div>
                  <div className="border-t border-chocolate/10 pt-4">
                    <h2 className="font-serif text-2xl font-light text-chocolate">
                      Delhi, India
                    </h2>
                    <p className="mt-1 text-taupe">{BRAND.locations.Delhi.address}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <AppointmentForm
                mode="contact"
                defaultService="General Consultation"
                heading="Send a Private Enquiry"
                subheading="Every enquiry receives a unique Lead ID and is routed directly to our Dubai or Delhi team."
              />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
