import { useEffect } from 'react';

interface JsonLdProps {
  /** Stable identifier so the script can be replaced on route change. */
  id: string;
  data: Record<string, unknown>;
}

/** Injects one JSON-LD graph block into <head> for crawlers. */
export function JsonLd({ id, data }: JsonLdProps) {
  useEffect(() => {
    const scriptId = `jsonld-${id}`;
    let node = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!node) {
      node = document.createElement('script');
      node.id = scriptId;
      node.type = 'application/ld+json';
      document.head.appendChild(node);
    }
    node.textContent = JSON.stringify(data);
  }, [id, data]);

  return null;
}

export const ORGANIZATION_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: '巧匠',
  alternateName: 'Qiaojiang',
  url: 'https://qiaojiang.design',
  description:
    '巧匠是电商视觉设计人才按月雇佣平台，提供作品集复核、三天试用、薪资托管与争议处理服务。',
  areaServed: 'CN',
  knowsAbout: ['电商美工', '详情页设计', '主图设计', '店铺视觉', '设计人才雇佣'],
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'sales',
      telephone: '+86-571-8888-0000',
      email: 'hello@qiaojiang.design',
      availableLanguage: ['zh-CN'],
    },
  ],
};

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `https://qiaojiang.design${item.path}`,
    })),
  };
}

export function faqLd(items: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}
