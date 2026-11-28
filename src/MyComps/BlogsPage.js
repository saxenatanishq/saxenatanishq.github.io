import React from "react";
import blogs from "../blogsData";
import SectionHead from "./SectionHead";

// ~200 words per minute, at least 1 minute.
export const readingTime = (paragraphs) => {
  const words = paragraphs.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200)) + " min read";
};

// Text inside [[double brackets]] is "redacted" by the TVA: a solid bar
// that reveals on hover or keyboard focus.
export const renderParagraph = (text) =>
  text.split(/\[\[(.+?)\]\]/).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="redacted" tabIndex={0} title="Redacted by the TVA">
        {part}
      </span>
    ) : (
      part
    )
  );

const BlogsPage = () => {
  return (
    <main className="main">
      <div className="container">
        <section className="section blogs">
          <SectionHead label="Blogs" title="Field notes." />

          {blogs.length === 0 ? (
            <p className="blog-empty">No blogs for now.</p>
          ) : (
            blogs.map((post) => (
              <article key={post.id} className="blog-post">
                <div className="blog-header">
                  <h2 className="blog-title">{post.title}</h2>
                  <span className="blog-date">
                    {post.date ? post.date + " · " : ""}
                    {readingTime(post.body)}
                  </span>
                </div>
                <div className="blog-body">
                  {post.body.map((paragraph, i) => (
                    <p key={i}>{renderParagraph(paragraph)}</p>
                  ))}
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
};

export default BlogsPage;
