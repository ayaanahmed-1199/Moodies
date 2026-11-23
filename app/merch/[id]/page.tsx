import { MerchDetail } from '@/components/merch/merch-detail'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <MerchDetail id={id} />
}
