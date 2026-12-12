import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { getArticleByIdOrSlug } from '../../features/articles/services/articleApi';
import ArticleReader from '../../features/articles/components/ArticleReader';
import { ArticleEngagementTracker } from '../../features/articles/hooks/useArticleEngagement';
import CommentList from '../../features/comments/components/CommentList';
import NewsletterBox from '../../features/newsletter/components/NewsletterBox';
import { HeroSkeleton } from '../../components/ui/Skeleton';
import SEOHead from '../../components/SEOHead';
import NotFoundPage from './NotFoundPage';

export default function ArticlePage() {
  const { slug } = useParams();
  const location = useLocation();
  const [result, setResult] = useState(null);
  const loading = result?.slug !== slug;
  const article = loading ? null : result.article;
  const notFound = !loading && result.notFound;
  const error = !loading ? result.error : '';

  useEffect(() => {
    if (!slug) return;
    let isCurrent = true;

    getArticleByIdOrSlug(slug)
      .then((data) => {
        if (isCurrent) setResult({ slug, article: data, notFound: false, error: '' });
      })
      .catch((err) => {
        if (!isCurrent) return;
        const missing = err?.status === 404 || err?.message === 'Article not found';
        setResult({
          slug,
          article: null,
          notFound: missing,
          error: missing ? '' : err?.message || 'Could not load this article.',
        });
      })
    return () => {
      isCurrent = false;
    };
  }, [slug]);

  if (notFound) return <NotFoundPage story />;

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <HeroSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <p className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xs" role="alert">
          {error}
        </p>
      </div>
    );
  }

  if (!article) return null;

  const title = article.seo?.metaTitle || article.title;
  const description = article.seo?.metaDescription || article.excerpt;
  const origin = window.location.origin;
  const url = `${origin}${location.pathname}`;
  const image = article.featuredImage?.publicUrl || `${origin}/og-default.png`;
  const imageAlt = article.featuredImage?.altText || article.title;
  const byline = article.byline || 'Daymark Editorial';
  const tagNames = (article.tags || []).map((tag) => tag.name || tag).filter(Boolean);
  const keywordList = [...new Set([...(article.seo?.keywords || []), ...tagNames])];
  const keywords = keywordList.join(', ');

  const breadcrumbs = [
    { name: 'Home', url: `${origin}/` },
    ...(article.category?.slug
      ? [{ name: article.category.name, url: `${origin}/category/${article.category.slug}` }]
      : []),
    { name: article.title, url },
  ];

  return (
    <>
      <SEOHead
        title={`${title} | Daymark`}
        description={description}
        keywords={keywords || undefined}
        url={url}
        image={image}
        imageAlt={imageAlt}
        type="article"
        robots="index,follow,max-image-preview:large"
        publishedTime={article.publishedAt}
        modifiedTime={article.updatedAt || article.publishedAt}
        section={article.category?.name}
        articleTags={tagNames}
        structuredData={[
          {
            '@context': 'https://schema.org',
            '@type': 'NewsArticle',
            headline: article.title,
            description,
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': url,
            },
            datePublished: article.publishedAt,
            dateModified: article.updatedAt || article.publishedAt,
            ...(article.category?.name ? { articleSection: article.category.name } : {}),
            ...(keywords ? { keywords } : {}),
            author: {
              '@type': byline === 'Daymark Editorial' ? 'Organization' : 'Person',
              name: byline,
            },
            publisher: {
              '@type': 'NewsMediaOrganization',
              name: 'Daymark',
              url: `${origin}/`,
              logo: {
                '@type': 'ImageObject',
                url: `${origin}/logo.png`,
              },
            },
            image: [image],
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbs.map((item, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: item.name,
              item: item.url,
            })),
          },
        ]}
      />
      <ArticleEngagementTracker
        key={`${article._id}:${location.key}`}
        articleId={article._id}
      />
      <ArticleReader article={article} />

      {/* Mid-article newsletter box */}
      <div className="max-w-3xl mx-auto px-4">
        <NewsletterBox />
      </div>

      {/* Comments */}
      <CommentList key={article._id} articleId={article._id} />
    </>
  );
}
