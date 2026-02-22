"use client";
import { useState } from "react";

interface Section {
  id: string;
  type: "hook" | "intro" | "main" | "demo" | "cta" | "outro";
  title: string;
  notes: string;
  duration: number; // seconds
}

const SECTION_TYPES = [
  { type: "hook", label: "🎣 Hook", color: "border-red-500", defaultDuration: 15 },
  { type: "intro", label: "👋 Intro", color: "border-blue-500", defaultDuration: 30 },
  { type: "main", label: "📝 Main Point", color: "border-green-500", defaultDuration: 120 },
  { type: "demo", label: "💻 Demo", color: "border-purple-500", defaultDuration: 180 },
  { type: "cta", label: "🔔 CTA", color: "border-yellow-500", defaultDuration: 15 },
  { type: "outro", label: "👋 Outro", color: "border-gray-500", defaultDuration: 20 },
] as const;

const uid = () => Math.random().toString(36).slice(2, 9);

const formatTime = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
};

export default function Home() {
  const [title, setTitle] = useState("");
  const [sections, setSections] = useState<Section[]>([
    { id: uid(), type: "hook", title: "Opening hook", notes: "", duration: 15 },
    { id: uid(), type: "intro", title: "Introduction", notes: "", duration: 30 },
    { id: uid(), type: "main", title: "Main content", notes: "", duration: 120 },
    { id: uid(), type: "cta", title: "Like & Subscribe", notes: "", duration: 15 },
    { id: uid(), type: "outro", title: "Outro", notes: "", duration: 20 },
  ]);

  const totalDuration = sections.reduce((s, sec) => s + sec.duration, 0);

  const addSection = (type: Section["type"]) => {
    const st = SECTION_TYPES.find((t) => t.type === type)!;
    setSections([...sections, { id: uid(), type, title: "", notes: "", duration: st.defaultDuration }]);
  };

  const updateSection = (id: string, updates: Partial<Section>) => {
    setSections(sections.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  };

  const removeSection = (id: string) => {
    setSections(sections.filter((s) => s.id !== id));
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= sections.length) return;
    const copy = [...sections];
    [copy[idx], copy[newIdx]] = [copy[newIdx], copy[idx]];
    setSections(copy);
  };

  const exportMarkdown = () => {
    let md = `# ${title || "Untitled Video"}\n`;
    md += `**Total Duration:** ${formatTime(totalDuration)}\n\n`;
    let elapsed = 0;
    for (const s of sections) {
      const st = SECTION_TYPES.find((t) => t.type === s.type)!;
      md += `## ${st.label} - ${s.title} [${formatTime(elapsed)}]\n`;
      if (s.notes) md += `${s.notes}\n`;
      md += `*Duration: ${formatTime(s.duration)}*\n\n`;
      elapsed += s.duration;
    }
    navigator.clipboard.writeText(md);
    alert("Copied to clipboard!");
  };

  let elapsed = 0;

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">🎬 Script Outliner</h1>
          <p className="text-gray-400">Structure your YouTube videos</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-mono font-bold">{formatTime(totalDuration)}</div>
          <div className="text-gray-500 text-sm">total duration</div>
        </div>
      </div>

      <input
        type="text"
        placeholder="Video title..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-lg mb-6 focus:outline-none focus:border-blue-500"
      />

      {/* Timeline */}
      <div className="flex gap-0.5 mb-6 rounded-lg overflow-hidden h-3">
        {sections.map((s) => {
          const st = SECTION_TYPES.find((t) => t.type === s.type)!;
          const pct = totalDuration > 0 ? (s.duration / totalDuration) * 100 : 0;
          return (
            <div
              key={s.id}
              className={`${st.color.replace("border", "bg")} opacity-60`}
              style={{ width: `${pct}%` }}
              title={`${st.label}: ${formatTime(s.duration)}`}
            />
          );
        })}
      </div>

      {/* Sections */}
      <div className="space-y-3 mb-6">
        {sections.map((s, idx) => {
          const st = SECTION_TYPES.find((t) => t.type === s.type)!;
          const timestamp = formatTime(elapsed);
          elapsed += s.duration;
          return (
            <div key={s.id} className={`bg-gray-900 rounded-xl p-4 border-l-4 ${st.color}`}>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xs text-gray-500 font-mono w-10">{timestamp}</span>
                <span className="text-sm bg-gray-800 px-2 py-0.5 rounded">{st.label}</span>
                <input
                  type="text"
                  placeholder="Section title..."
                  value={s.title}
                  onChange={(e) => updateSection(s.id, { title: e.target.value })}
                  className="flex-1 bg-transparent border-b border-gray-700 px-1 py-0.5 text-sm focus:outline-none focus:border-blue-500"
                />
                <input
                  type="number"
                  value={s.duration}
                  onChange={(e) => updateSection(s.id, { duration: Math.max(0, parseInt(e.target.value) || 0) })}
                  className="w-16 bg-gray-800 rounded px-2 py-0.5 text-sm text-center"
                />
                <span className="text-xs text-gray-500">sec</span>
                <button onClick={() => moveSection(idx, -1)} className="text-gray-500 hover:text-white">↑</button>
                <button onClick={() => moveSection(idx, 1)} className="text-gray-500 hover:text-white">↓</button>
                <button onClick={() => removeSection(s.id)} className="text-red-500 hover:text-red-400">×</button>
              </div>
              <textarea
                placeholder="Notes, talking points..."
                value={s.notes}
                onChange={(e) => updateSection(s.id, { notes: e.target.value })}
                className="w-full bg-gray-800 rounded-lg px-3 py-2 text-sm text-gray-300 resize-none focus:outline-none min-h-[60px]"
              />
            </div>
          );
        })}
      </div>

      {/* Add Section */}
      <div className="flex flex-wrap gap-2 mb-6">
        {SECTION_TYPES.map((st) => (
          <button
            key={st.type}
            onClick={() => addSection(st.type as Section["type"])}
            className="bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-lg text-sm"
          >
            + {st.label}
          </button>
        ))}
      </div>

      {/* Export */}
      <button onClick={exportMarkdown} className="bg-blue-600 hover:bg-blue-500 px-6 py-2 rounded-lg font-medium">
        📋 Copy as Markdown
      </button>
    </main>
  );
}
