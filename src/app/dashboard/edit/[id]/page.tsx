"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    summary: "",
    content: "",
  });

  // 1. Fetch the existing article data when the page loads
  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/articles/${id}`);
        const data = await res.json();
        if (res.ok) {
          setFormData({
            title: data.title,
            category: data.category,
            summary: data.summary,
            content: data.content,
          });
        }
      } catch (error) {
        console.error("Failed to load article");
      }
    };
    fetchArticle();
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 2. Send the updated data back to Go
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/articles/${id}`, {
        method: "PUT", // <-- We use PUT for updating!
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("Failed to update");

      setMessage({ type: "success", text: "Article updated! Returning to dashboard..." });
      
      // Kick them back to the dashboard after 2 seconds
      setTimeout(() => router.push("/dashboard"), 2000);
      
    } catch (err) {
      setMessage({ type: "error", text: "Failed to update article." });
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-2xl">
        <div className="flex justify-between items-center mb-8 border-b pb-4">
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">Edit Article</h1>
            <p className="text-slate-500 mt-1">Fix typos and update the story.</p>
          </div>
          <Link href="/dashboard" className="text-blue-600 font-bold hover:underline">
            &larr; Cancel
          </Link>
        </div>

        {message.text && (
          <div className={`p-4 rounded-md mb-6 font-medium ${message.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-bold text-slate-700 mb-1">Headline</label>
              <input type="text" name="title" required value={formData.title} onChange={handleChange} className="w-full border-2 border-slate-200 rounded-lg p-3" />
            </div>
            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-bold text-slate-700 mb-1">Category</label>
              <input type="text" name="category" required value={formData.category} onChange={handleChange} className="w-full border-2 border-slate-200 rounded-lg p-3" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Summary snippet</label>
            <textarea name="summary" required rows={2} value={formData.summary} onChange={handleChange} className="w-full border-2 border-slate-200 rounded-lg p-3" />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Full Story</label>
            <textarea name="content" required rows={8} value={formData.content} onChange={handleChange} className="w-full border-2 border-slate-200 rounded-lg p-3" />
          </div>

          <button type="submit" disabled={isLoading} className="w-full bg-blue-600 text-white font-bold py-4 rounded-lg hover:bg-blue-700 transition disabled:bg-blue-400">
            {isLoading ? "Saving changes..." : "Save Updates"}
          </button>
        </form>
      </div>
    </main>
  );
}