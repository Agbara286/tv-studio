"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Article = {
  id: number;
  title: string;
  category: string;
};

export default function Dashboard() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 1. Fetch articles when the page loads
  const fetchArticles = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/articles`);
      const json = await res.json();
      setArticles(json.data || []);
    } catch (error) {
      console.error("Failed to fetch articles", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  // 2. The Delete Function
  const handleDelete = async (id: number) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this article?");
    if (!confirmDelete) return;

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/articles/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        
        setArticles(articles.filter((article) => article.id !== id));
      } else {
        alert("Failed to delete article.");
      }
    } catch (error) {
      console.error("Error deleting:", error);
    }
  };

  return (
    <main className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-2xl">
        
        <div className="flex justify-between items-center mb-8 border-b pb-4">
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">Manage Articles</h1>
            <p className="text-slate-500 mt-1">View, edit, or remove published stories.</p>
          </div>
          <Link href="/" className="bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition font-bold">
            + Write New
          </Link>
        </div>

        {isLoading ? (
          <p className="text-center text-slate-500 py-8">Loading database...</p>
        ) : articles.length === 0 ? (
          <p className="text-center text-slate-500 py-8">No articles found.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {articles.map((article) => (
              <div key={article.id} className="flex items-center justify-between p-4 border-2 border-slate-100 rounded-lg hover:border-slate-200 transition">
                <div>
                  <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block mb-1">
                    {article.category}
                  </span>
                  <h2 className="text-lg font-bold text-slate-800">{article.title}</h2>
                </div>
                
                <div className="flex gap-2">
              
                  {/* EDIT LINK */}
                  <Link 
                    href={`/dashboard/edit/${article.id}`}
                    className="bg-blue-100 text-blue-600 px-4 py-2 rounded-md font-bold hover:bg-blue-200 transition"
                  >
                    Edit
                  </Link>
                  {/* DELETE BUTTON */}
                  <button 
                    onClick={() => handleDelete(article.id)}
                    className="bg-red-100 text-red-600 px-4 py-2 rounded-md font-bold hover:bg-red-200 transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}