"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ContactMessage } from "@/types/database";
import {
  MessageSquare,
  Mail,
  Phone,
  Trash2,
  CheckCircle,
  Clock,
  Loader2,
  User,
  Inbox,
} from "lucide-react";

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchMessages = async () => {
    setLoading(true);
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    try {
      let query = supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false });

      if (filter === "unread") {
        query = query.eq("is_read", false);
      }

      const { data, error } = await query;
      if (error) throw error;
      if (data) setMessages(data as ContactMessage[]);
    } catch (err: any) {
      console.error("Error fetching messages:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, [filter]);

  const toggleReadStatus = async (msg: ContactMessage) => {
    const supabase = createClient();
    if (!supabase) return;

    try {
      const { error } = await supabase
        .from("contact_messages")
        .update({ is_read: !msg.is_read })
        .eq("id", msg.id);

      if (error) throw error;

      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, is_read: !m.is_read } : m))
      );
    } catch (err: any) {
      alert(`Gagal memperbarui status: ${err.message}`);
    }
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    if (!supabase) return;

    try {
      const { error } = await supabase
        .from("contact_messages")
        .delete()
        .eq("id", id);

      if (error) throw error;
      setDeleteConfirmId(null);
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch (err: any) {
      alert(`Gagal menghapus pesan: ${err.message}`);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Pesan Masuk Pengunjung</h1>
          <p className="text-sm text-slate-400 mt-1">
            Daftar pesan dan formulir kontak yang dikirim oleh pengunjung portofolio
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === "all"
                ? "bg-primary text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Semua Pesan
          </button>
          <button
            onClick={() => setFilter("unread")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === "unread"
                ? "bg-primary text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Hanya yang Belum Dibaca
          </button>
        </div>
      </div>

      {/* Messages List */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-slate-500">
          <Loader2 size={32} className="animate-spin mb-3 text-primary" />
          <p className="text-sm">Memuat pesan masuk...</p>
        </div>
      ) : messages.length === 0 ? (
        <div className="py-20 text-center rounded-2xl bg-slate-900 border border-slate-800 p-8">
          <div className="w-12 h-12 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <Inbox size={22} />
          </div>
          <h3 className="text-base font-semibold text-white">Tidak ada pesan masuk</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            {filter === "unread"
              ? "Semua pesan sudah ditandai sebagai telah dibaca."
              : "Formulir kontak di website Anda belum menerima pesan baru."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-2xl border transition-all p-5 ${
                msg.is_read
                  ? "bg-slate-900/60 border-slate-800/80"
                  : "bg-slate-900 border-primary/40 shadow-lg shadow-primary/5"
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-3 flex-1">
                  {/* Sender Info Header */}
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold">
                        <User size={14} />
                      </div>
                      <span className="font-bold text-white text-sm">{msg.name}</span>
                    </div>

                    {!msg.is_read && (
                      <span className="text-[10px] font-semibold bg-primary text-white px-2 py-0.5 rounded-full">
                        Baru
                      </span>
                    )}

                    <span className="text-xs text-slate-500 flex items-center gap-1 ml-auto md:ml-0">
                      <Clock size={12} />
                      {msg.created_at
                        ? new Date(msg.created_at).toLocaleString("id-ID", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })
                        : ""}
                    </span>
                  </div>

                  {/* Contacts */}
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    <a
                      href={`mailto:${msg.email}`}
                      className="flex items-center gap-1.5 hover:text-primary transition-colors"
                    >
                      <Mail size={13} className="text-slate-500" />
                      <span>{msg.email}</span>
                    </a>
                    {msg.phone && (
                      <a
                        href={`tel:${msg.phone}`}
                        className="flex items-center gap-1.5 hover:text-primary transition-colors"
                      >
                        <Phone size={13} className="text-slate-500" />
                        <span>{msg.phone}</span>
                      </a>
                    )}
                  </div>

                  {/* Message Body */}
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/60 text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
                    {msg.message}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0">
                  <button
                    onClick={() => toggleReadStatus(msg)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5 ${
                      msg.is_read
                        ? "bg-slate-800 text-slate-400 hover:text-white"
                        : "bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30"
                    }`}
                  >
                    <CheckCircle size={13} />
                    <span>{msg.is_read ? "Tandai Belum Dibaca" : "Tandai Dibaca"}</span>
                  </button>

                  {deleteConfirmId === msg.id ? (
                    <div className="flex items-center gap-1 bg-red-500/10 border border-red-500/20 rounded-xl p-1">
                      <button
                        onClick={() => handleDelete(msg.id)}
                        className="px-2 py-1 text-xs bg-red-500 text-white rounded-lg font-medium"
                      >
                        Hapus
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(null)}
                        className="px-1 text-xs text-slate-400 hover:text-white"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirmId(msg.id)}
                      className="p-2 rounded-xl bg-slate-800 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                      title="Hapus Pesan"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
