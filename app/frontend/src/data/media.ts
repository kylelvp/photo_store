/**
 * 生成素材的访问地址映射。
 * 键为图片生成时使用的文件名，值为 CDN 上的长期地址。
 */
export const MEDIA: Record<string, string> = {
  'work-cover-linen-shirt-detail.jpg':
    'https://mgx-backend-cdn.metadl.com/generate/images/1692355/2026-12-14/4kxfbhicandq/work-cover-linen-shirt-detail.png',
  'work-cover-skincare-banner.jpg':
    'https://mgx-backend-cdn.metadl.com/generate/images/1692355/2026-12-14/4kxfbuiaanga/work-cover-skincare-banner.png',
  'work-cover-earbuds-hero.jpg':
    'https://mgx-backend-cdn.metadl.com/generate/images/1692355/2026-12-14/4kxfcbacanfq/work-cover-earbuds-hero.png',
  'work-cover-snack-detail.jpg':
    'https://mgx-backend-cdn.metadl.com/generate/images/1692355/2026-12-14/4kxfcoacanfa/work-cover-snack-detail.png',
  'work-cover-boucle-sofa-detail.jpg':
    'https://mgx-backend-cdn.metadl.com/generate/images/1692355/2026-12-14/4kxfc2ycaneq/work-cover-boucle-sofa-detail.png',
  'work-cover-baby-toy.jpg':
    'https://mgx-backend-cdn.metadl.com/generate/images/1692355/2026-12-14/4kxfdhycanea/work-cover-baby-toy.png',
  'work-cover-ring-hero.jpg':
    'https://mgx-backend-cdn.metadl.com/generate/images/1692355/2026-12-14/4kxfduycandq/work-cover-ring-hero.png',
  'work-cover-running-shoes.jpg':
    'https://mgx-backend-cdn.metadl.com/generate/images/1692355/2026-12-14/4kxfebycanga/work-cover-running-shoes.png',
  'work-cover-kettle-appliance.jpg':
    'https://mgx-backend-cdn.metadl.com/generate/images/1692355/2026-12-14/4kxfeoqcanfq/work-cover-kettle-appliance.png',
  'work-cover-lipstick-campaign.jpg':
    'https://mgx-backend-cdn.metadl.com/generate/images/1692355/2026-12-14/4kxfe3qcanfa/work-cover-lipstick-campaign.png',
  'designer-avatar-01.jpg':
    'https://mgx-backend-cdn.metadl.com/generate/images/1692355/2026-12-14/4kxffiicaneq/designer-avatar-01.png',
  'designer-avatar-02.jpg':
    'https://mgx-backend-cdn.metadl.com/generate/images/1692355/2026-12-14/4kxffvicanea/designer-avatar-02.png',
  'designer-avatar-03.jpg':
    'https://mgx-backend-cdn.metadl.com/generate/images/1692355/2026-12-14/4kxfgcacandq/designer-avatar-03.png',
  'designer-avatar-04.jpg':
    'https://mgx-backend-cdn.metadl.com/generate/images/1692355/2026-12-14/4kxfgpacanga/designer-avatar-04.png',
  'designer-avatar-05.jpg':
    'https://mgx-backend-cdn.metadl.com/generate/images/1692355/2026-12-14/4kxfg3ycanfq/designer-avatar-05.png',
  'designer-avatar-06.jpg':
    'https://mgx-backend-cdn.metadl.com/generate/images/1692355/2026-12-14/4kxfhiqcanfa/designer-avatar-06.png',
  'designer-avatar-07.jpg':
    'https://mgx-backend-cdn.metadl.com/generate/images/1692355/2026-12-14/4kxfhvqcaneq/designer-avatar-07.png',
  'designer-avatar-08.jpg':
    'https://mgx-backend-cdn.metadl.com/generate/images/1692355/2026-12-14/4kxficicanea/designer-avatar-08.png',
};

export function media(filename: string): string | undefined {
  return MEDIA[filename];
}
