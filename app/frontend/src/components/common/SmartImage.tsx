import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { media } from '@/data/media';
import { cn } from '@/lib/utils';

interface SmartImageProps {
  /** 生成素材的文件名，由 media() 解析；解析失败时渲染占位 */
  file: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
}

/**
 * 统一图片容器：素材缺失或加载失败时用纸面底纹占位，避免破图。
 */
export function SmartImage({ file, alt, className, imgClassName, eager }: SmartImageProps) {
  const src = media(file);
  const [failed, setFailed] = useState(false);
  const showPlaceholder = !src || failed;

  return (
    <div className={cn('relative overflow-hidden bg-surface-2', className)}>
      {showPlaceholder ? (
        <div
          className="grid-paper absolute inset-0 flex items-center justify-center"
          role="img"
          aria-label={`${alt}（图片待补充）`}
        >
          <ImageOff className="h-6 w-6 text-ink/25" strokeWidth={1.5} />
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          onError={() => setFailed(true)}
          className={cn('h-full w-full object-cover', imgClassName)}
        />
      )}
    </div>
  );
}
