"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  Briefcase,
  Layers,
  Sparkles,
  MessageSquare,
  Plus,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

export default function AdminOverviewPage() {
  const [stats, setStats] = useState({
    projects: 0,
    experiences: 0,
    skills: 0,
    messages: 0,
    unreadMessages: 0,
  });
  const [recentMessages, setRecentMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isConfigured, setIsConfigured] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      setLoading(true);
      const supabase = createClient();
      if (!supabase) {
        setIsConfigured(false);
        setLoading(false);
        return;
      }

      try {
        const [
          { count: projectsCount },
          { count: experiencesCount },
          { count: skillsCount },
          { count: messagesCount },
          { count: unreadCount },
          { data: latestMsgs },
        ] = await Promise.all([
          supabase.from("projects").select("*", { count: "exact", head: true }),
          supabase.from("experiences").select("*", { count: "exact", head: true }),
          supabase.from("skills").select("*", { count: "exact", head: true }),
          supabase.from("contact_messages").select("*", { count: "exact", head: true }),
          supabase
            .from("contact_messages")
            .select("*", { count: "exact", head: true })
            .eq("is_read", false),
          supabase
            .from("contact_messages")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(5),
        ]);

        setStats({
          projects: projectsCount || 0,
          experiences: experiencesCount || 0,
          skills: skillsCount || 0,
          messages: messagesCount || 0,
          unreadMessages: unreadCount || 0,
        });

        if (latestMsgs) setRecentMessages(latestMsgs);
      } catch (err) {
        console.error("Error fetching admin stats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Overview Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">
            Kelola data dinamis portofolio dan tinjau pesan masuk pengunjung
          </p>
        </div>
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-2 bg-primary hover:bg-blue-600 text-white font-medium text-sm px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-primary/20 w-fit"
        >
          <Plus size={16} />
          <span>Tambah Proyek Baru</span>
        </Link>
      </div>

      {/* Supabase Not Configured Warning */}
      {!isConfigured && (
        <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-300 flex items-start gap-3">
          <AlertTriangle size={20} className="shrink-0 mt-0.5" />
          <div className="text-sm space-y-1">
            <p className="font-semibold">Koneksi Supabase Belum Terhubung</p>
            <p className="text-amber-400/80">
              Tambahkan variabel lingkungan <code className="bg-amber-500/20 px-1 py-0.5 rounded text-amber-200">NEXT_PUBLIC_SUPABASE_URL</code> dan <code className="bg-amber-500/20 px-1 py-0.5 rounded text-amber-200">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> di file <code className="bg-amber-500/20 px-1 py-0.5 rounded text-amber-200">.env.local</code> dan di Vercel Dashboard agar dashboard dapat beroperasi penuh.
            </p>
          </div>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Projects Card */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between hover:border-slate-700 transition-all">
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
              Total Proyek
            </p>
            <h3 className="text-3xl font-bold text-white mt-1">
              {loading ? "..." : stats.projects}
            </h3>
            <Link
              href="/admin/projects"
              className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-2"
            >
              <span>Kelola proyek</span>
              <ArrowRight size={12} />
            </Link>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
            <Briefcase size={22} />
          </div>
        </div>

        {/* Experiences Card */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between hover:border-slate-700 transition-all">
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
              Pengalaman
            </p>
            <h3 className="text-3xl font-bold text-white mt-1">
              {loading ? "..." : stats.experiences}
            </h3>
            <Link
              href="/admin/experiences"
              className="inline-flex items-center gap-1 text-xs text-purple-400 hover:underline mt-2"
            >
              <span>Kelola pengalaman</span>
              <ArrowRight size={12} />
            </Link>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
            <Layers size={22} />
          </div>
        </div>

        {/* Skills Card */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between hover:border-slate-700 transition-all">
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
              Tech Stack & Skills
            </p>
            <h3 className="text-3xl font-bold text-white mt-1">
              {loading ? "..." : stats.skills}
            </h3>
            <Link
              href="/admin/skills"
              className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:underline mt-2"
            >
              <span>Kelola skills</span>
              <ArrowRight size={12} />
            </Link>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Sparkles size={22} />
          </div>
        </div>

        {/* Messages Card */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between hover:border-slate-700 transition-all">
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
              Pesan Pengunjung
            </p>
            <div className="flex items-baseline gap-2 mt-1">
              <h3 className="text-3xl font-bold text-white">
                {loading ? "..." : stats.messages}
              </h3>
              {stats.unreadMessages > 0 && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
                  {stats.unreadMessages} baru
                </span>
              )}
            </div>
            <Link
              href="/admin/messages"
              className="inline-flex items-center gap-1 text-xs text-amber-400 hover:underline mt-2"
            >
              <span>Buka kotak masuk</span>
              <ArrowRight size={12} />
            </Link>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
            <MessageSquare size={22} />
          </div>
        </div>
      </div>

      {/* Quick Setup Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Setup Instructions */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h2 className="text-lg font-semibold text-white">Panduan Sinkronisasi Supabase</h2>
            <span className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full font-medium border border-primary/20">
              Database Studio
            </span>
          </div>
          
          <div className="space-y-3 text-sm text-slate-300">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
              <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                1
              </div>
              <div>
                <p className="font-medium text-white">Jalankan Skrip Database</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Salin isi file <code className="text-primary font-mono">supabase/schema.sql</code> lalu jalankan di menu <strong>SQL Editor</strong> di dashboard Supabase.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
              <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                2
              </div>
              <div>
                <p className="font-medium text-white">Buat Akun Admin</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Buka menu <strong>Authentication &rarr; Users &rarr; Add User</strong> di Supabase untuk membuat email dan password login admin Anda.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
              <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                3
              </div>
              <div>
                <p className="font-medium text-white">Pasang API Keys di Vercel</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Tambahkan <code className="text-primary font-mono">NEXT_PUBLIC_SUPABASE_URL</code> dan <code className="text-primary font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> di Settings &rarr; Environment Variables proyek Vercel Anda.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Latest Messages Preview */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <h2 className="text-lg font-semibold text-white">Pesan Terbaru</h2>
              <Link
                href="/admin/messages"
                className="text-xs text-primary hover:underline"
              >
                Semua
              </Link>
            </div>

            {recentMessages.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-sm">
                <MessageSquare size={32} className="mx-auto mb-2 opacity-40" />
                Belum ada pesan masuk
              </div>
            ) : (
              <div className="space-y-3">
                {recentMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">{msg.name}</span>
                      <span className="text-[10px] text-slate-500 flex items-center gap-1">
                        <Clock size={10} />
                        {new Date(msg.created_at).toLocaleDateString("id-ID")}
                      </span>
                    </div>
                    <p className="text-slate-400 line-clamp-2">{msg.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/admin/messages"
            className="w-full mt-4 py-2.5 text-center text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors"
          >
            Buka Inbox Pesan
          </Link>
        </div>
      </div>
    </div>
  );
}
