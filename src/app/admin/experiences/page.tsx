"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Experience } from "@/types/database";
import {
  Plus,
  Edit2,
  Trash2,
  Layers,
  X,
  AlertCircle,
  Loader2,
  Building,
  Calendar,
} from "lucide-react";

export default function AdminExperiencesPage() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal & Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExp, setEditingExp] = useState<Experience | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    year: "",
    title: "",
    company: "",
    type: "Penuh Waktu",
    description_id: "",
    description_en: "",
    sort_order: 0,
  });

  const fetchExperiences = async () => {
    setLoading(true);
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("experiences")
        .select("*")
        .order("sort_order", { ascending: true });

      if (error) throw error;
      if (data) setExperiences(data as Experience[]);
    } catch (err: any) {
      console.error("Error fetching experiences:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperiences();
  }, []);

  const openAddModal = () => {
    setEditingExp(null);
    setFormData({
      year: "",
      title: "",
      company: "",
      type: "Penuh Waktu",
      description_id: "",
      description_en: "",
      sort_order: (experiences.length + 1),
    });
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const openEditModal = (exp: Experience) => {
    setEditingExp(exp);
    setFormData({
      year: exp.year || "",
      title: exp.title || "",
      company: exp.company || "",
      type: exp.type || "Penuh Waktu",
      description_id: exp.description_id || "",
      description_en: exp.description_en || "",
      sort_order: exp.sort_order || 0,
    });
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    const supabase = createClient();
    if (!supabase) {
      setErrorMsg("Koneksi Supabase belum tersedia.");
      setSubmitting(false);
      return;
    }

    try {
      const targetOrder = Number(formData.sort_order);

      const { data: currentList, error: listError } = await supabase
        .from("experiences")
        .select("id, sort_order")
        .order("sort_order", { ascending: true });

      if (listError) throw listError;

      const existingItems = (currentList || []) as Array<{ id: string; sort_order: number }>;
      const updates: Array<{ id: string; sort_order: number }> = [];

      if (editingExp) {
        const oldOrder = Number(editingExp.sort_order ?? 0);
        if (targetOrder < oldOrder) {
          for (const item of existingItems) {
            if (item.id !== editingExp.id && item.sort_order >= targetOrder && item.sort_order < oldOrder) {
              updates.push({ id: item.id, sort_order: item.sort_order + 1 });
            }
          }
        } else if (targetOrder > oldOrder) {
          for (const item of existingItems) {
            if (item.id !== editingExp.id && item.sort_order > oldOrder && item.sort_order <= targetOrder) {
              updates.push({ id: item.id, sort_order: item.sort_order - 1 });
            }
          }
        }
      } else {
        for (const item of existingItems) {
          if (item.sort_order >= targetOrder) {
            updates.push({ id: item.id, sort_order: item.sort_order + 1 });
          }
        }
      }

      if (updates.length > 0) {
        const results = await Promise.all(
          updates.map((u) =>
            supabase.from("experiences").update({ sort_order: u.sort_order }).eq("id", u.id)
          )
        );
        const failed = results.find((r) => r.error);
        if (failed?.error) throw failed.error;
      }

      const payload = {
        year: formData.year,
        title: formData.title,
        company: formData.company,
        type: formData.type,
        description_id: formData.description_id,
        description_en: formData.description_en || formData.description_id,
        sort_order: targetOrder,
      };

      if (editingExp) {
        const { error } = await supabase
          .from("experiences")
          .update(payload)
          .eq("id", editingExp.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("experiences").insert([payload]);
        if (error) throw error;
      }

      setIsModalOpen(false);
      fetchExperiences();
    } catch (err: any) {
      console.error("Submit error:", err);
      setErrorMsg(err.message || "Gagal menyimpan pengalaman");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    if (!supabase) return;

    try {
      const { error } = await supabase.from("experiences").delete().eq("id", id);
      if (error) throw error;
      setDeleteConfirmId(null);
      fetchExperiences();
    } catch (err: any) {
      alert(`Gagal menghapus pengalaman: ${err.message}`);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Pengalaman Kerja & Organisasi</h1>
          <p className="text-sm text-slate-400 mt-1">
            Kelola riwayat karir profesional, magang, pekerjaan lepas, dan kompetisi
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 bg-primary hover:bg-blue-600 text-white font-medium text-sm px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-primary/20 w-fit"
        >
          <Plus size={16} />
          <span>Tambah Pengalaman</span>
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-slate-500">
          <Loader2 size={32} className="animate-spin mb-3 text-primary" />
          <p className="text-sm">Memuat data pengalaman...</p>
        </div>
      ) : experiences.length === 0 ? (
        <div className="py-20 text-center rounded-2xl bg-slate-900 border border-slate-800 p-8">
          <div className="w-12 h-12 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <Layers size={22} />
          </div>
          <h3 className="text-base font-semibold text-white">Belum ada pengalaman</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Tambahkan riwayat karir atau jalankan skrip seed Supabase untuk mengisi data awal.
          </p>
          <button
            onClick={openAddModal}
            className="mt-4 inline-flex items-center gap-2 bg-primary text-white text-xs px-3.5 py-2 rounded-xl"
          >
            <Plus size={14} />
            <span>Tambah Pengalaman Baru</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {experiences.map((exp) => (
            <div
              key={exp.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-mono font-semibold text-primary bg-primary/10 border border-primary/20 px-2.5 py-0.5 rounded-md flex items-center gap-1.5">
                    <Calendar size={12} />
                    <span>{exp.year}</span>
                  </span>
                  <span className="text-xs bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded-md">
                    {exp.type || "Penuh Waktu"}
                  </span>
                  <span className="text-xs font-mono text-slate-500">
                    Urutan: #{exp.sort_order}
                  </span>
                </div>

                <div className="flex items-baseline gap-2">
                  <h3 className="text-lg font-bold text-white">{exp.title}</h3>
                  <span className="text-sm text-slate-400 flex items-center gap-1">
                    <Building size={14} className="text-slate-500" />
                    <span>{exp.company}</span>
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
                  {exp.description_id}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-slate-800/80">
                <button
                  onClick={() => openEditModal(exp)}
                  className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                  title="Edit Pengalaman"
                >
                  <Edit2 size={16} />
                </button>

                {deleteConfirmId === exp.id ? (
                  <div className="flex items-center gap-1 bg-red-500/10 border border-red-500/20 rounded-xl p-1">
                    <button
                      onClick={() => handleDelete(exp.id)}
                      className="px-2.5 py-1 text-xs bg-red-500 text-white rounded-lg font-medium"
                    >
                      Hapus
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(null)}
                      className="px-1.5 text-xs text-slate-400 hover:text-white"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setDeleteConfirmId(exp.id)}
                    className="p-2 rounded-xl bg-slate-800 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                    title="Hapus Pengalaman"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Experience Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl my-8">
            <div className="flex items-center justify-between p-6 border-b border-slate-800">
              <h2 className="text-xl font-bold text-white">
                {editingExp ? "Edit Pengalaman Kerja" : "Tambah Pengalaman Baru"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
              {errorMsg && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-2">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Tahun / Periode *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    placeholder="Contoh: 2025 - Sekarang"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Tipe Pekerjaan
                  </label>
                  <input
                    type="text"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    placeholder="Penuh Waktu / Magang / Paruh Waktu / Freelance"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Posisi / Jabatan *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Contoh: Fullstack Developer"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Perusahaan / Instansi *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="Contoh: PT Arsa Jaya Prima"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Deskripsi Tanggung Jawab & Kontribusi (ID) *
                </label>
                <textarea
                  rows={4}
                  required
                  value={formData.description_id}
                  onChange={(e) => setFormData({ ...formData, description_id: e.target.value })}
                  placeholder="Ceritakan peran, proyek yang dikembangkan, dan teknologi yang digunakan..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Deskripsi Tanggung Jawab (English)
                </label>
                <textarea
                  rows={3}
                  value={formData.description_en}
                  onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                  placeholder="Describe your role and responsibilities in English..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Urutan Tampil
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                  <input
                    type="number"
                    min={1}
                    value={formData.sort_order}
                    onChange={(e) => setFormData({ ...formData, sort_order: Number(e.target.value) })}
                    className="w-36 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-primary"
                  />
                  <span className="text-[11px] text-slate-500">
                    Jika diisi nomor urutan yang sudah ada, data lain akan bergeser otomatis.
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-primary hover:bg-blue-600 transition-colors flex items-center gap-2 shadow-lg shadow-primary/20 disabled:opacity-50"
                >
                  {submitting && <Loader2 size={16} className="animate-spin" />}
                  <span>{editingExp ? "Simpan Perubahan" : "Tambah Pengalaman"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
