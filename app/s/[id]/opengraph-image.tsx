import { shareImage, SHARE_IMAGE_SIZE } from '@/lib/share-image'

export const runtime = 'nodejs'
export const size = SHARE_IMAGE_SIZE
export const contentType = 'image/png'
export const alt = 'A Headline Guessr score'

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return shareImage(id)
}
