import { MerchForm } from '@/components/merch/merch-form'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <MerchForm editingId={id} />
}
