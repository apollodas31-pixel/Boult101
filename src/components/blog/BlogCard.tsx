import React from 'react';
import { Link } from 'react-router-dom';
import { BlogPost } from '../../data/blog';
import './BlogCard.css';

interface BlogCardProps {
  post: BlogPost;
}

const BlogCard: React.FC<BlogCardProps> = ({ post }) => {
  return (
    <Link to={`/blog/${post.slug}`} className="blog-card">
      <img src={post.image} alt={post.title} className="blog-card-image" />
      <div className="blog-card-content">
        <p className="blog-card-category">{post.category}</p>
        <h3 className="blog-card-title">{post.title}</h3>
        <p className="blog-card-excerpt">{post.excerpt}</p>
        <Link to={`/blog/${post.slug}`} className="blog-card-readmore">Read More</Link>
        <div className="blog-card-footer">
          <p className="blog-card-author">{post.author}</p>
          <p className="blog-card-date">{post.date}</p>
        </div>
      </div>
    </Link>
  );
};

export default BlogCard; 