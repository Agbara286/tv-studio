"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

// Initialize Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

export default function StudioDashboard() {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [imageFile, setImageFile] = useState<File | null>(null); 

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    author: "",
    summary: "",
    content: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ type: "", text: "" });

    try {
      let finalImageUrl = "";

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("article-images")
          .upload(fileName, imageFile);

        if (uploadError) throw new Error("Image upload failed");

        const { data: publicUrlData } = supabase.storage
          .from("article-images")
          .getPublicUrl(fileName);

        finalImageUrl = publicUrlData.publicUrl;
      }

      const payload = {
        ...formData,
        image_url: finalImageUrl,
      };

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/articles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to save article");

      setFormData({ title: "", category: "", summary: "", content: "" ,author: "",});
      setImageFile(null);
    
      const fileInput = document.getElementById('image-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
      setMessage({ type: "success", text: "Article & Image published successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
      
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Failed to publish." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-900 p-4 md:p-8">
      <div className="max-w-3xl mx-auto bg-white p-5 md:p-8 rounded-xl shadow-2xl">
        
        {/* MOBILE OPTIMIZED HEADER */}
        <div className="flex flex-col md:flex-row md:justify-between items-start md:items-center mb-6 md:mb-8 border-b pb-4 gap-4 md:gap-0">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight">State TV Newsroom</h1>
            <p className="text-sm md:text-base text-slate-500 mt-1">Sanity-style CMS uploader.</p>
          </div>
          <a 
            href="/dashboard" 
            className="w-full md:w-auto text-center bg-blue-50 md:bg-transparent text-blue-600 font-bold py-3 md:py-0 rounded-lg md:rounded-none hover:underline"
          >
            Manage Articles &rarr;
          </a>
        </div>

        {message.text && (
          <div className={`p-4 rounded-md mb-6 font-medium text-sm md:text-base ${message.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 md:space-y-6">
          
          {/* MOBILE OPTIMIZED GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
            
            <div className="col-span-1 md:col-span-2">
              <label className="block text-sm font-bold text-slate-700 mb-1">Headline</label>
              <input type="text" name="title" required value={formData.title} onChange={handleChange} className="w-full border-2 border-slate-200 rounded-lg p-3 md:p-4 text-base focus:border-blue-500 outline-none transition" />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Category</label>
              <select 
                name="category" 
                required 
                value={formData.category} 
                onChange={handleChange} 
                className="w-full border-2 border-slate-200 rounded-lg p-3 md:p-4 text-base bg-white focus:border-blue-500 outline-none transition appearance-none"
              >
                <option value="" disabled>Select a category...</option>
                <option value="Politics">Politics</option>
                <option value="Sports">Sports</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Business">Business</option>
                <option value="Tech">Tech</option>
                <option value="Crime">Crime</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Author Name</label>
              <input type="text" name="author" required value={formData.author} onChange={handleChange} className="w-full border-2 border-slate-200 rounded-lg p-3 md:p-4 text-base focus:border-blue-500 outline-none transition" placeholder="e.g. Nebianet Usaini" />
            </div>
          </div>

          {/* MOBILE OPTIMIZED FILE UPLOAD */}
          <div className="bg-slate-50 p-4 md:p-5 rounded-lg border-2 border-dashed border-slate-300">
            <label className="block text-sm font-bold text-slate-700 mb-2">Upload Cover Image</label>
            <input 
              id="image-upload"
              type="file" 
              accept="image/*"
              onChange={handleFileChange} 
              className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200 transition cursor-pointer" 
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Summary snippet</label>
            <textarea name="summary" required rows={2} value={formData.summary} onChange={handleChange} className="w-full border-2 border-slate-200 rounded-lg p-3 md:p-4 text-base focus:border-blue-500 outline-none transition resize-none" />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Full Story</label>
            <textarea name="content" required rows={8} value={formData.content} onChange={handleChange} className="w-full border-2 border-slate-200 rounded-lg p-3 md:p-4 text-base focus:border-blue-500 outline-none transition resize-y" />
          </div>

          <button type="submit" disabled={isLoading} className="w-full bg-slate-900 text-white font-bold py-4 text-lg rounded-lg hover:bg-slate-800 transition disabled:bg-slate-400 active:scale-[0.98]">
            {isLoading ? "Uploading & Broadcasting..." : "Publish to State TV"}
          </button>
        </form>

      </div>
    </main>
  );
}