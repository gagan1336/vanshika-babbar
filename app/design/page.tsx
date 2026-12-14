import type { Metadata } from 'next'
import { listProducts } from '@/lib/db'
import {
  listAtelierFabrics,
  listAtelierGarments,
  listAtelierOptions,
  listSignatureLooks,
} from '@/lib/atelier-db'
import { getConfiguratorData } from '@/lib/configurator-loader'
import { getRackLookBySlug } from '@/lib/rack-db'
import { SpatialAtelierShell } from '@/components/atelier-table/spatial-atelier'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Custom Suits — Spatial Live Virtual Fitting | Vanshika Babbar',
  description:
    'Experience Vanshika Babbar’s animated 3D spatial suit try-on salon and bespoke customizer—scroll curved Italian suit commissions, scan them live onto the model, and configure every cloth, lapel, lining, button, monogram, and tape measurement.',
  keywords: [
    'Custom suits online',
    'Virtual suit fitting Dubai',
    '3D virtual suit try on',
    'Bespoke tailor Delhi',
    'Italian suits Vanshika Babbar',
  ],
  alternates: {
    canonical: '/design',
  },
}

export default async function DesignPage({
  searchParams,
}: {
  searchParams: Promise<{ look?: string; customise?: string; mode?: string }>
}) {
  const params = await searchParams
  const products = listProducts()
  const garments = listAtelierGarments(false)
  const fabrics = listAtelierFabrics(false)
  const options = listAtelierOptions(false)
  const signatureLooks = listSignatureLooks(false)
  const configurator = getConfiguratorData()
  const preloadedLook = params.look ? getRackLookBySlug(params.look) : null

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
        initialLookSlug={params.look || null}
        initialCustomiseOpen={
          params.customise === '1' || params.mode === 'customiser' || Boolean(preloadedLook)
        }
        garments={garments}
        fabrics={fabrics}
        options={options}
        signatureLooks={signatureLooks}
        optionTags={optionTags}
        initialDesign={preloadedLook?.customiseDesign}
      />
    </main>
  )
}
