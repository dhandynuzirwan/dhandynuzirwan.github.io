"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { Skill } from "@/types/database";
import { getImgPath } from "@/utils/image";
import {
  Plus,
  Edit2,
  Trash2,
  Sparkles,
  Upload,
  X,
  AlertCircle,
  Loader2,
} from "lucide-react";

export default function AdminSkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [uploadingIcon, setUploadingIcon] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    icon: "",
    category: "tech",
    sort_order: 0,
  });

  const fetchSkills = async () => {
    setLoading(true);
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("skills")
        .select("*")
        .order("sort_order", { ascending: true });

      if (error) throw error;
      if (data) setSkills(data as Skill[]);
    } catch (err: any) {
      console.error("Error fetching skills:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const openAddModal = () => {
    setEditingSkill(null);
    setFormData({
      name: "",
      icon: "",
      category: "tech",
      sort_order: (skills.length + 1),
    });
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const openEditModal = (skill: Skill) => {
    setEditingSkill(skill);
    setFormData({
      name: skill.name || "",
      icon: skill.icon || "",
      category: skill.category || "tech",
      sort_order: skill.sort_order || 0,
    });
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const handleIconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const supabase = createClient();
    if (!supabase) return;

    setUploadingIcon(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `skill-${Date.now()}.${fileExt}`;
      const filePath = `skills/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("portfolio-assets")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from("portfolio-assets")
        .getPublicUrl(filePath);

      setFormData((prev) => ({
        ...prev,
        icon: publicUrlData.publicUrl,
      }));
    } catch (err: any) {
      alert(`Upload gagal: ${err.message}`);
    } finally {
      setUploadingIcon(false);
    }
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
        name: formData.name,
        icon: formData.icon,
        category: formData.category,
        sort_order: Number(formData.sort_order),
      };

      if (editingSkill) {
        const { error } = await supabase
          .from("skills")
          .update(payload)
          .eq("id", editingSkill.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("skills").insert([payload]);
        if (error) throw error;
      }

      setIsModalOpen(false);
      fetchSkills();
    } catch (err: any) {
      console.error("Submit error:", err);
      setErrorMsg(err.message || "Gagal menyimpan skill");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    if (!supabase) return;

    try {
      const { error } = await supabase.from("skills").delete().eq("id", id);
      if (error) throw error;
      setDeleteConfirmId(null);
      fetchSkills();
    } catch (err: any) {
      alert(`Gagal menghapus skill: ${err.message}`);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Tech Stack & Skills</h1>
          <p className="text-sm text-slate-400 mt-1">
            Kelola daftar keahlian, framework, library, dan icon tools yang ditampilkan pada portofolio
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 bg-primary hover:bg-blue-600 text-white font-medium text-sm px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-primary/20 w-fit"
        >
          <Plus size={16} />
          <span>Tambah Skill Baru</span>
        </button>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-slate-500">
          <Loader2 size={32} className="animate-spin mb-3 text-primary" />
          <p className="text-sm">Memuat data keahlian...</p>
        </div>
      ) : skills.length === 0 ? (
        <div className="py-20 text-center rounded-2xl bg-slate-900 border border-slate-800 p-8">
          <div className="w-12 h-12 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <Sparkles size={22} />
          </div>
          <h3 className="text-base font-semibold text-white">Belum ada skill</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Tambahkan skill pertama Anda atau gunakan data seed Supabase.
          </p>
          <button
            onClick={openAddModal}
            className="mt-4 inline-flex items-center gap-2 bg-primary text-white text-xs px-3.5 py-2 rounded-xl"
          >
            <Plus size={14} />
            <span>Tambah Skill</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {skills.map((skill) => (
            <div
              key={skill.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-4 hover:border-slate-700 transition-all flex flex-col items-center justify-between text-center relative group"
            >
              {/* Order Badge */}
              <span className="absolute top-2.5 left-2.5 text-[10px] font-mono text-slate-500">
                #{skill.sort_order}
              </span>

              {/* Icon */}
              <div className="w-14 h-14 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-center p-2.5 my-3">
                {skill.icon ? (
                  <Image
                    src={getImgPath(skill.icon)}
                    alt={skill.name}
                    width={36}
                    height={36}
                    className="object-contain"
                  />
                ) : (
                  <Sparkles size={24} className="text-slate-600" />
                )}
              </div>

              {/* Name */}
              <h4 className="font-semibold text-sm text-white mb-3 line-clamp-1">
                {skill.name}
              </h4>

              {/* Actions */}
              <div className="w-full flex items-center justify-center gap-2 pt-2 border-t border-slate-800/80">
                <button
                  onClick={() => openEditModal(skill)}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                  title="Edit"
                >
                  <Edit2 size={13} />
                </button>

                {deleteConfirmId === skill.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleDelete(skill.id)}
                      className="px-1.5 py-0.5 text-[10px] bg-red-500 text-white rounded font-medium"
                    >
                      Ya
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(null)}
                      className="text-[10px] text-slate-400 hover:text-white"
                    >
                      X
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setDeleteConfirmId(skill.id)}
                    className="p-1.5 rounded-lg bg-slate-800 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                    title="Hapus"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Skill Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-slate-800">
              <h2 className="text-lg font-bold text-white">
                {editingSkill ? "Edit Skill" : "Tambah Skill Baru"}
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
                  Nama Skill / Teknologi *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Contoh: Laravel, React, Docker"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Icon (URL atau Upload SVG/PNG)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    placeholder="/images/... atau https://..."
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                  />
                  <label className="cursor-pointer inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white rounded-xl transition-colors shrink-0">
                    {uploadingIcon ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Upload size={13} />
                    )}
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleIconUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Kategori
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
                  >
                    <option value="tech">Backend / Frontend</option>
                    <option value="tools">Tools & DevOps</option>
                    <option value="design">UI/UX & Design</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Urutan
                  </label>
                  <input
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) => setFormData({ ...formData, sort_order: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
                  />
                </div>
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
