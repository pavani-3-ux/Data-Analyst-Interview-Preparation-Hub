import React, { useState } from "react";
import { MessageSquare, Heart, Share2, CornerDownRight, Send } from "lucide-react";
import { UserState } from "../types";

interface CommunityViewProps {
  user: UserState;
}

export default function CommunityView({ user }: CommunityViewProps) {
  const [posts, setPosts] = useState<any[]>([
    {
      id: "p1",
      title: "How detailed should Simpson's Paradox explanation be for Uber SQL interview?",
      author: "Marcus V.",
      category: "SQL Help",
      likes: 12,
      repliesCount: 4,
      content: "Hi all! I have an upcoming SQL technical loop next Tuesday. In the past, people reported questions correlating delivery trends that required flagging Simpson's Paradox. What is the optimal visual metaphor to explain it?"
    },
    {
      id: "p2",
      title: "Shared Stripe Analytics Mock Interview Transcript",
      author: "Diana Prince",
      category: "Interview Experiences",
      likes: 34,
      repliesCount: 8,
      content: "Just finished the round! Focus was 40% writing window functions and 60% explaining why transaction declines occur. Make sure you quantify your performance savings using logical examples!"
    }
  ]);

  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("SQL Help");

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const postObj = {
      id: `p-${Date.now()}`,
      title: newTitle,
      author: user.name,
      category: selectedCategory,
      likes: 0,
      repliesCount: 0,
      content: newContent
    };

    setPosts([postObj, ...posts]);
    setNewTitle("");
    setNewContent("");
  };

  const handleLike = (id: string) => {
    setPosts(posts.map(p => p.id === id ? { ...p, likes: p.likes + 1 } : p));
  };

  return (
    <div id="community-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Feed list */}
      <div className="lg:col-span-8 space-y-4">
        {posts.map((post) => (
          <div key={post.id} className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <div>
              <span className="text-[9px] uppercase font-bold text-indigo-500 font-mono bg-indigo-500/10 px-2 py-0.5 rounded-full">{post.category}</span>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-2 font-sans">{post.title}</h4>
              <p className="text-xs text-slate-400 font-mono mt-0.5">Submitted by {post.author}</p>
            </div>

            <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed font-sans select-text">
              {post.content}
            </p>

            <div className="pt-3 border-t dark:border-slate-850 flex items-center gap-4 text-xs text-slate-400">
              <button 
                id={`like-post-${post.id}`}
                onClick={() => handleLike(post.id)}
                className="flex items-center gap-1 hover:text-indigo-500 cursor-pointer transition-all"
              >
                <Heart className="w-4 h-4 text-rose-500 fill-rose-500/10" />
                <span>{post.likes} Likes</span>
              </button>

              <div className="flex items-center gap-1">
                <MessageSquare className="w-4 h-4" />
                <span>{post.repliesCount} Replies</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* New post creation */}
      <div className="lg:col-span-4 space-y-6">
        <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 pb-2 border-b border-slate-150 dark:border-slate-800">
            Create Discussion Thread
          </h4>

          <form onSubmit={handleCreatePost} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase font-mono">Forum Category</label>
              <select
                id="community-select-category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full text-xs bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border dark:border-slate-750 dark:text-slate-205 cursor-pointer outline-none focus:border-indigo-500"
              >
                <option value="SQL Help">SQL Help</option>
                <option value="Interview Experiences">Interview Experiences</option>
                <option value="Resumes">Resumes</option>
                <option value="Study Groups">Study Groups</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase font-mono">Thread Title</label>
              <input
                id="community-post-title"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ask your technical query here..."
                className="w-full text-xs bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border dark:border-slate-750 placeholder:text-slate-500 outline-none focus:border-indigo-500 dark:text-slate-105"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase font-mono font-sans">Thread content</label>
              <textarea
                id="community-post-content"
                rows={4}
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Specify exact interview schemas, error trace codes or general summaries here..."
                className="w-full text-xs bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border dark:border-slate-750 placeholder:text-slate-500 leading-relaxed outline-none focus:border-indigo-500 dark:text-slate-100"
              />
            </div>

            <button
              id="community-post-submit"
              type="submit"
              disabled={!newTitle.trim() || !newContent.trim()}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-550 text-white font-bold rounded-xl text-xs transition-all flex justify-center items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" /> Publish Discussion
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
