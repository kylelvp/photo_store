import { Link } from 'react-router-dom';
import { Eye, Heart } from 'lucide-react';
import type { Work } from '@/data/types';
import { useSiteData } from '@/lib/useSiteData';
import { formatCount, relativeDate } from '@/lib/format';
import { SmartImage } from '@/components/common/SmartImage';

interface WorkCardProps {
  work: Work;
}

export function WorkCard({ work }: WorkCardProps) {
  const { designerMap } = useSiteData();
  const author = designerMap.get(work.authorId);

  return (
    <article className="card-hover group overflow-hidden rounded-[10px] border border-line bg-surface">
      <Link to={`/works/${work.id}`} className="block">
        <div className="relative">
          <SmartImage
            file={work.cover}
            alt={`${work.title}作品封面`}
            className="aspect-[4/3] w-full"
            imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <span className="absolute bottom-2.5 right-2.5 rounded-sm bg-ink/85 px-2 py-0.5 text-[11px] font-medium text-paper">
            {work.type}
          </span>
        </div>
      </Link>

      <div className="p-4">
        <Link to={`/works/${work.id}`}>
          <h3 className="truncate text-[15px] font-semibold text-ink transition-colors group-hover:text-brand">
            {work.title}
          </h3>
        </Link>
        <div className="mt-1.5 flex items-center gap-1.5 text-[12px] text-muted">
          <span>{author?.name ?? '匿名设计师'}</span>
          <span aria-hidden>·</span>
          <span>{relativeDate(work.publishedAt)}</span>
        </div>
        <div className="mt-3 flex items-center gap-4 border-t border-line pt-3 text-[12px] text-muted">
          <span className="inline-flex items-center gap-1">
            <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="font-num">{formatCount(work.views)}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Heart className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="font-num">{formatCount(work.likes)}</span>
          </span>
          <span className="ml-auto truncate text-[11px] text-muted">{work.categories[0]}</span>
        </div>
      </div>
    </article>
  );
}
