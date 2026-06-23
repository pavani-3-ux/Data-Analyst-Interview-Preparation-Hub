import React, { useState } from "react";
import { Search, FileText, ChevronRight, Download, BookOpen, Tag } from "lucide-react";
import { RESOURCE_LIBRARY } from "../data";
import { ResourceItem } from "../types";

export default function ResourcesView() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [previewItem, setPreviewItem] = useState<ResourceItem | null>(RESOURCE_LIBRARY[0]);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const categories = ["All", "SQL", "Python", "Statistics", "Behavioral"];

  const filteredResources = RESOURCE_LIBRARY.filter(res => {
    const termMatch = res.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                      res.description.toLowerCase().includes(searchTerm.toLowerCase());
    const catMatch = selectedCategory === "All" || res.category === selectedCategory;
    return termMatch && catMatch;
  });

  return (
    <div id="resources-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Search and filtered lists */}
      <div className="lg:col-span-6 space-y-4">
        <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm space-y-3">
          {/* Search Input bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute top-3.5 left-3.5" />
            <input
              id="resources-search-input"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search cheat sheets, notebook formulas..."
              className="w-full text-xs bg-slate-50 dark:bg-slate-800 border border-slate-205 dark:border-slate-705 py-2.5 pl-10 pr-4 rounded-xl outline-none focus:border-indigo-500 font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-500"
            />
          </div>

          {/* Category sliders */}
          <div className="flex gap-1.5 flex-wrap">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                  selectedCategory === cat
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-350"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Resources loop list */}
        <div className="space-y-3">
          {filteredResources.map((res) => {
            const isPreviewActive = previewItem?.id === res.id;
            return (
              <button
                key={res.id}
                id={`resource-item-${res.id}`}
                onClick={() => setPreviewItem(res)}
                className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                  isPreviewActive 
                  ? "bg-indigo-50 dark:bg-indigo-500/5 border-indigo-200 dark:border-indigo-500/20 shadow-sm" 
                  : "bg-white dark:bg-slate-900/60 border-slate-150 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <div className="flex gap-3 items-start">
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-500 shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                       <span className="text-[9px] uppercase font-mono font-bold text-indigo-500 tracking-wide">{res.type}</span>
                       <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-50 dark:bg-slate-800 px-1 py-0.5 rounded uppercase">{res.category}</span>
                    </div>
                    <h5 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mt-1">{res.title}</h5>
                    <p className="text-xs text-slate-500 mt-0.5 leading-normal max-w-sm">{res.description}</p>
                  </div>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-2" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Resource visual preview */}
      <div className="lg:col-span-6">
        {previewItem ? (
          <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="pb-3 border-b border-slate-150 dark:border-slate-800 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-mono uppercase bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded">{previewItem.type}</span>
                <h4 className="text-base font-bold text-slate-800 dark:text-slate-100 mt-1.5">{previewItem.title}</h4>
              </div>
              <button 
                onClick={() => {
                  setDownloadSuccess(previewItem.title);
                  setTimeout(() => setDownloadSuccess(null), 3000);
                }}
                className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 border dark:border-slate-700/80 text-slate-600 dark:text-slate-300 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
              >
                <Download className="w-4 h-4" /> Download PDF
              </button>
            </div>

            {downloadSuccess === previewItem.title && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                Successfully downloaded "{previewItem.title}" local PDF copy.
              </div>
            )}

            <div className="rounded-xl bg-slate-950 text-slate-200 p-5 font-mono text-xs whitespace-pre-wrap leading-relaxed border border-slate-850 h-96 overflow-y-auto select-text">
              {previewItem.content}
            </div>
          </div>
        ) : (
          <div className="dark:bg-slate-900/20 bg-slate-50 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center h-80 flex flex-col items-center justify-center space-y-4">
            <BookOpen className="w-12 h-12 text-slate-300" />
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">No preview active</h4>
            <p className="text-xs text-slate-500 max-w-xs leading-normal">
              Select one of our technical summaries on the left to review math sheets or query notes right inside the hub.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
