import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { listProducts } from '@/lib/db'
import {
  getSavedDesignByCode,
  listAtelierFabrics,
  listAtelierGarments,
  listAtelierOptions,
  listSignatureLooks,
  sheetRowToSavedDesign,
} from '@/lib/atelier-db'
import { isGoogleSheetsConfigured, readSheetRows } from '@/lib/sheets-sync'
import { getConfiguratorData } from '@/lib/configurator-loader'
import { SpatialAtelierShell } from '@/components/atelier-table/spatial-atelier'

export const dynamic = 'force-dynamic'

async function resolveSavedDesign(code: string) {
  let saved = getSavedDesignByCode(code)
  if (!saved && isGoogleSheetsConfigured()) {
    const rows = await readSheetRows('Saved_Designs')
    const match = rows?.find((r) => String(r.designCode || '').toUpperCase() === code.toUpperCase())
    if (match) {
      saved = sheetRowToSavedDesign(match, 1)
    }
  }
  return saved
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const saved = await resolveSavedDesign(id)
  if (!saved) {
    return { title: 'Saved Design Not Found' }
  }
  return {
    title: `${saved.title} (${saved.designCode}) — Custom Suits Virtual Fitting | Vanshika Babbar`,
    description: `Saved custom suit specification at Vanshika Babbar. Reference ${saved.designCode} · Estimated ₹${saved.priceInr.toLocaleString('en-IN')} / AED ${saved.priceAed.toLocaleString('en-US')}.`,
    alternates: {
      canonical: `/design/${saved.designCode}`,
    },
    openGraph: {
      title: `${saved.title} · Vanshika Babbar Custom Suits`,
      description: `Custom Suit Specification (${saved.designCode})`,
    },
  }
}

export default async function SavedDesignPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const saved = await resolveSavedDesign(id)
  if (!saved) notFound()

  const products = listProducts()
  const garments = listAtelierGarments(false)
  const fabrics = listAtelierFabrics(false)
  const options = listAtelierOptions(false)
  const signatureLooks = listSignatureLooks(false)
  const configurator = getConfiguratorData()

  const optionTags: Record<string, string> = {}
  for (const opt of configurator.options) {
    if (opt.tag) {
      optionTags[`${opt.stepKey}:${opt.group}:${opt.id}`] = opt.tag
    }
  }

  return (
    <main>
      <SpatialAtelierShell
        products={products}
        initialLookSlug={null}
        initialCustomiseOpen={true}
        garments={garments}
        fabrics={fabrics}
        options={options}
        signatureLooks={signatureLooks}
        optionTags={optionTags}
        initialDesign={saved.design}
        initialDesignCode={saved.designCode}
      />
    </main>
  )
}
