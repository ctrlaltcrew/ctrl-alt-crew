import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";
import "./Home.css";
import "./Blog.css";
import { Helmet } from "react-helmet";
import { handleError, USER_ERRORS } from "@/lib/errorHandler";

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  cover_image: string | null;
  author: string;
  created_at: string;
}

const Blog = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .eq("published", true)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setPosts(data || []);
    } catch (error) {
      setFailed(true);
      handleError(error, USER_ERRORS.LOAD_FAILED);
    } finally {
      setLoading(false);
    }
  };

  const getExcerpt = (content: string) => {
    const plainText = content.replace(/<[^>]*>/g, "");
    return plainText.length > 150 ? plainText.substring(0, 150) + "..." : plainText;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const shown = posts.filter((p) => p.title.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <>
      <Helmet>
        <title>Blog - Ctrl Alt Crew | AI & Tech Insights</title>
        <meta
          name="description"
          content="Read the latest articles about AI, machine learning, software development, and tech innovations from Ctrl Alt Crew."
        />
      </Helmet>

      <div className="motion-home dark min-h-screen">
        <Navigation />
        <main>
          <header className="container mx-auto grid items-center gap-8 px-4 pb-12 pt-32 md:grid-cols-2">
            <div>
              <h1 className="text-5xl md:text-7xl">Notes from<strong>the keyboard.</strong></h1>
              <p className="mt-6 max-w-md text-lg opacity-80">AI, software and the things we learn while building.</p>
              {posts.length > 1 && (
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search articles" aria-label="Search articles"
                  className="mt-8 w-full max-w-sm rounded-full border border-white/25 bg-white/5 px-6 py-3.5 outline-none focus:border-[#FFC928]" />
              )}
            </div>
            <div className="pages hidden md:block" aria-hidden="true"><span /><span /><span /></div>
          </header>

          <section className="container mx-auto px-4 pb-28 pt-8">
            {loading ? (
              <div className="flex min-h-[20rem] items-center justify-center" role="status" aria-label="Loading articles">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
              </div>
            ) : shown.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-white/25 px-6 py-24 text-center text-xl" role="status">
                {failed ? "Articles couldn’t load. Please refresh and try again." : query ? "No articles match your search." : "No articles yet. The compiler is still running…"}
              </p>
            ) : (
              <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {shown.map((post, i) => (
                  <article key={post.id} className={i === 0 ? "md:col-span-2 lg:col-span-3" : ""}>
                    <Link to={`/blog/${post.slug}`} className={`post ${i === 0 ? "md:grid md:grid-cols-2" : ""}`}>
                      <div className={`overflow-hidden ${i === 0 ? "h-64 md:h-full md:min-h-[22rem]" : "h-52"}`}>
                        {post.cover_image ? (
                          <img src={post.cover_image} alt="" loading="lazy" className="cover h-full w-full object-cover" />
                        ) : (
                          <div className="cover flex h-full items-center justify-center bg-[#FFC928] text-4xl font-bold text-[#1C1D20]" aria-hidden="true">CTRL ALT</div>
                        )}
                      </div>
                      <div className="p-8">
                        <p className="text-sm opacity-60">{post.author}, {formatDate(post.created_at)}</p>
                        <h2 className={`mt-3 ${i === 0 ? "text-3xl md:text-5xl" : "text-2xl"}`}>{post.title}</h2>
                        <p className="mt-4 opacity-75">{getExcerpt(post.content)}</p>
                        <span className="mt-6 inline-block font-semibold text-primary">Read article</span>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default Blog;
