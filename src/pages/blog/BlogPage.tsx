import React from 'react';
import { blogPosts } from '../../data/blog';
import BlogCard from '../../components/blog/BlogCard';
import './BlogPage.css';
import { Helmet } from 'react-helmet';

const BlogPage = () => {
  return (
    <div className="blog-page">
      <Helmet>
        <title>Blog | VeoResume</title>
        <meta name="description" content="Read the latest articles on resume writing, career advice, and job search strategies from the experts at VeoResume." />
        <meta property="og:title" content="Blog | VeoResume" />
        <meta property="og:description" content="Read the latest articles on resume writing, career advice, and job search strategies from the experts at VeoResume." />
        <link rel="canonical" href="https://nemos-veo-res.netlify.app/blog" />
      </Helmet>
      <section className="blog-hero">
        <h1>VeoResume Blog</h1>
        <p>Your source for expert tips on resume building, career development, and landing your dream job. Stay ahead with the latest in AI-powered career tools and job search strategies.</p>
        <a href="/resume/new" className="blog-cta">Start Your Resume</a>
      </section>
      <div className="blog-grid">
        {blogPosts.map(post => (
          <BlogCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
};

export default BlogPage; 