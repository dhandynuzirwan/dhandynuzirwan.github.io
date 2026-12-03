"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Education } from "@/types/database";
import {
  Plus,
  Edit2,
  Trash2,
  GraduationCap,
  X,
  AlertCircle,
  Loader2,
} from "lucide-react";

export default function AdminEducationPage() {
  const [educationList, setEducationList] = useState<Education[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEdu, setEditingEdu] = useState<Education | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title_id: "",
    title_en: "",
    description_id: "",
    description_en: "",
    sort_order: 0,
  });

  const fetchEducation = async () => {
    setLoading(true);
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("education")
        .select("*")
        .order("sort_order", { ascending: true });

      if (error) throw error;
      if (data) setEducationList(data as Education[]);
    } catch (err: any) {
      console.error("Error fetching education:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEducation();
  }, []);

  const openAddModal = () => {
    setEditingEdu(null);
    setFormData({
      title_id: "",
      title_en: "",
      description_id: "",
      description_en: "",
      sort_order: (educationList.length + 1),
    });
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const openEditModal = (edu: Education) => {
    setEditingEdu(edu);
    setFormData({
      title_id: edu.title_id || "",
      title_en: edu.title_en || "",
      description_id: edu.description_id || "",
      description_en: edu.description_en || "",
      sort_order: edu.sort_order || 0,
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
      const payload = {
        title_id: formData.title_id,
        title_en: formData.title_en || formData.title_id,
        description_id: formData.description_id,
        description_en: formData.description_en || formData.description_id,
        sort_order: Number(formData.sort_order),
      };

      if (editingEdu) {
        const { error } = await supabase
          .from("education")
          .update(payload)
          .eq("id", editingEdu.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("education").insert([payload]);
        if (error) throw error;
      }

      setIsModalOpen(false);
      fetchEducation();
    } catch (err: any) {
      console.error("Submit error:", err);
      setErrorMsg(err.message || "Gagal menyimpan pendidikan");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    if (!supabase) return;

    try {
      const { error } = await supabase.from("education").delete().eq("id", id);
      if (error) throw error;
      setDeleteConfirmId(null);
      fetchEducation();
    } catch (err: any) {
      alert(`Gagal menghapus: ${err.message}`);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Pendidikan & Sertifikasi</h1>
          <p className="text-sm text-slate-400 mt-1">
            Kelola riwayat pendidikan formal, bootcamp, dan sertifikasi keahlian
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 bg-primary hover:bg-blue-600 text-white font-medium text-sm px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-primary/20 w-fit"
        >
          <Plus size={16} />
          <span>Tambah Pendidikan</span>
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-slate-500">
          <Loader2 size={32} className="animate-spin mb-3 text-primary" />
          <p className="text-sm">Memuat data pendidikan...</p>
        </div>
      ) : educationList.length === 0 ? (
        <div className="py-20 text-center rounded-2xl bg-slate-900 border border-slate-800 p-8">
          <div className="w-12 h-12 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <GraduationCap size={22} />
          </div>
          <h3 className="text-base font-semibold text-white">Belum ada riwayat pendidikan</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Tambahkan riwayat kuliah, sekolah, atau sertifikasi Anda.
          </p>
          <button
            onClick={openAddModal}
            className="mt-4 inline-flex items-center gap-2 bg-primary text-white text-xs px-3.5 py-2 rounded-xl"
          >
            <Plus size={14} />
            <span>Tambah Pendidikan Baru</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {educationList.map((edu) => (
            <div
              key={edu.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex-1 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-primary bg-primary/10 px-2 py-0.5 rounded">
                    #{edu.sort_order}
                  </span>
                  <h3 className="text-base font-bold text-white">{edu.title_id}</h3>
                </div>
                <p className="text-xs text-slate-300">{edu.description_id}</p>
                {edu.title_en !== edu.title_id && (
                  <p className="text-[11px] text-slate-500 italic">EN: {edu.title_en}</p>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => openEditModal(edu)}
                  className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                  title="Edit"
                >
                  <Edit2 size={15} />
                </button>

                {deleteConfirmId === edu.id ? (
                  <div className="flex items-center gap-1 bg-red-500/10 border border-red-500/20 rounded-xl p-1">
                    <button
                      onClick={() => handleDelete(edu.id)}
                      className="px-2 py-1 text-xs bg-red-500 text-white rounded font-medium"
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
                    onClick={() => setDeleteConfirmId(edu.id)}
                    className="p-2 rounded-xl bg-slate-800 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                    title="Hapus"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-slate-800">
              <h2 className="text-lg font-bold text-white">
                {editingEdu ? "Edit Pendidikan" : "Tambah Pendidikan Baru"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle size={14} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Institusi & Tahun (Indonesia) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title_id}
                  onChange={(e) => setFormData({ ...formData, title_id: e.target.value })}
                  placeholder="Contoh: Universitas Ahmad Dahlan / 2021 - 2025"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Institusi & Tahun (English)
                </label>
                <input
                  type="text"
                  value={formData.title_en}
                  onChange={(e) => setFormData({ ...formData, title_en: e.target.value })}
                  placeholder="Example: Ahmad Dahlan University / 2021 - 2025"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Jurusan / Deskripsi (Indonesia) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={formData.description_id}
                  onChange={(e) => setFormData({ ...formData, description_id: e.target.value })}
                  placeholder="Contoh: Program Studi Informatika, Fakultas Teknologi Industri (IPK: 3.71)"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Jurusan / Deskripsi (English)
                </label>
                <textarea
                  rows={2}
                  value={formData.description_en}
                  onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                  placeholder="Example: Department of Informatics, Faculty of Industrial Technology"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                />
              </div>

              <div className="w-32">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Urutan
                </label>
                <input
                  type="number"
                  value={formData.sort_order}
                  onChange={(e) => setFormData({ ...formData, sort_order: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white bg-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-white bg-primary hover:bg-blue-600 transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  {submitting && <Loader2 size={14} className="animate-spin" />}
                  <span>Simpan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
