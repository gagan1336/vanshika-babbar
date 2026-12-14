import { ImageResponse } from 'next/og'
import { getSavedDesignByCode, listAtelierFabrics } from '@/lib/atelier-db'

export const runtime = 'nodejs'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const saved = getSavedDesignByCode(id)
  const fabrics = listAtelierFabrics(true)
  const fab = saved ? fabrics.find((f) => f.id === saved.design.fabricId) : undefined

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#19100C',
          color: '#FAF7F2',
          padding: '64px',
          border: '2px solid #B59663',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 20, letterSpacing: 6, color: '#B59663' }}>
            VANSHIKA BABBAR · CUSTOM SUITS
          </div>
          <div style={{ fontSize: 18, color: '#CDB284' }}>
            {saved ? `REF ${saved.designCode}` : 'BESPOKE COMMISSION'}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 48 }}>
          <div
            style={{
              width: 140,
              height: 180,
              backgroundColor: fab?.swatchHex || '#2E1E17',
              border: '2px solid #B59663',
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontSize: 48, fontWeight: 300 }}>
              {saved?.title || 'Bespoke Suit Specification'}
            </div>
            <div style={{ fontSize: 24, color: '#CDB284' }}>
              {saved
                ? `${saved.design.style.breasted.toUpperCase()} · ${saved.design.style.lapelType.toUpperCase()} LAPEL · ${fab?.gsm || ''} GSM`
                : 'Italian Cloth · Indian Craftsmanship'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(181,150,99,0.35)', paddingTop: 24, fontSize: 22 }}>
          <div>Dubai, UAE · New Delhi, India</div>
          <div style={{ color: '#B59663' }}>
            {saved
              ? `₹${saved.priceInr.toLocaleString('en-IN')} / AED ${saved.priceAed.toLocaleString('en-US')}`
              : 'By Private Appointment'}
          </div>
        </div>
      </div>
    ),
    { ...size }
  )
}
