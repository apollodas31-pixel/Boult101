import React from 'react';
import { useParams } from 'react-router-dom';
import { blogPosts } from '../../data/blog';
import './BlogPostPage.css';
import { Helmet } from 'react-helmet';

const BlogPostPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = blogPosts.find(p => p.slug === slug);

  if (!post) {
    return <div>Post not found</div>;
  }

  return (
    <div className="blog-post-page">
       <Helmet>
        <title>{post.title} | VeoResume Blog</title>
        <meta name="description" content={post.excerpt} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.excerpt} />
        <meta property="og:image" content={post.image} />
        <meta property="og:type" content="article" />
        <meta property="article:published_time" content={post.date} />
        <meta property="article:author" content={post.author} />
        <script type="application/ld+json">
          {`
            {
              "@context": "https://schema.org",
              "@type": "BlogPosting",
              "headline": "${post.title}",
              "image": "${post.image}",  
              "author": {
                "@type": "Person",
                "name": "${post.author}"
              },
              "publisher": {
                "@type": "Organization",
                "name": "VeoResume",
                "logo": {
                  "@type": "ImageObject",
                  "url": "/src/assets/veo-logo.svg"
                }
              },
              "datePublished": "${post.date}",
              "description": "${post.excerpt}"
            }
          `}
        </script>
      </Helmet>
      <div className="blog-post-header">
        <h1>{post.title}</h1>
        <p className="blog-post-meta">
          By {post.author} on {post.date}
        </p>
      </div>
      <img src={post.image} alt={post.title} className="blog-post-banner" />
      <div className="blog-post-content" dangerouslySetInnerHTML={{ __html: post.content }}></div>
    </div>
  );
};

export default BlogPostPage; 