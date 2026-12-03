"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { Project } from "@/types/database";
import { getImgPath } from "@/utils/image";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  ExternalLink,
  Upload,
  X,
  AlertCircle,
  Loader2,
  Check,
} from "lucide-react";

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    title_id: "",
    title_en: "",
    client: "",
    slug: "",
    skills: "",
    description_id: "",
    description_en: "",
    goals_id: "",
    goals_en: "",
    image: "",
    gallery: "",
    sort_order: 0,
    is_featured: true,
  });

  const [uploadingImage, setUploadingImage] = useState(false);

  const fetchProjects = async () => {
    setLoading(true);
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (error) throw error;
      if (data) setProjects(data as Project[]);
    } catch (err: any) {
      console.error("Error fetching projects:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const openAddModal = () => {
    setEditingProject(null);
    setFormData({
      title_id: "",
      title_en: "",
      client: "",
      slug: "",
      skills: "",
      description_id: "",
      description_en: "",
      goals_id: "",
      goals_en: "",
      image: "",
      gallery: "",
      sort_order: (projects.length + 1),
      is_featured: true,
    });
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const openEditModal = (proj: Project) => {
    setEditingProject(proj);
    setFormData({
      title_id: proj.title_id || "",
      title_en: proj.title_en || "",
      client: proj.client || "",
      slug: proj.slug || "",
      skills: Array.isArray(proj.skills) ? proj.skills.join(", ") : "",
      description_id: proj.description_id || "",
      description_en: proj.description_en || "",
      goals_id: proj.goals_id || "",
      goals_en: proj.goals_en || "",
      image: proj.image || "",
      gallery: Array.isArray(proj.gallery) ? proj.gallery.join("\n") : "",
      sort_order: proj.sort_order || 0,
      is_featured: proj.is_featured ?? true,
    });
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isGallery = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const supabase = createClient();
    if (!supabase) {
      alert("Supabase client belum tersedia.");
      return;
    }

    setUploadingImage(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const filePath = `projects/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("portfolio-assets")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from("portfolio-assets")
        .getPublicUrl(filePath);

      if (isGallery) {
        setFormData((prev) => ({
          ...prev,
          gallery: prev.gallery ? `${prev.gallery}\n${publicUrlData.publicUrl}` : publicUrlData.publicUrl,
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          image: publicUrlData.publicUrl,
        }));
      }
    } catch (err: any) {
      console.error("Upload error:", err);
      alert(`Upload gagal: ${err.message}`);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveGalleryImage = (indexToRemove: number) => {
    const updatedGallery = formData.gallery
      .split("\n")
      .map((g) => g.trim())
      .filter(Boolean)
      .filter((_, idx) => idx !== indexToRemove);

    setFormData((prev) => ({
      ...prev,
      gallery: updatedGallery.join("\n"),
    }));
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
      const skillsArray = formData.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const galleryArray = formData.gallery
        .split("\n")
        .map((g) => g.trim())
        .filter(Boolean);

      const payload = {
        title_id: formData.title_id,
        title_en: formData.title_en || formData.title_id,
        client: formData.client,
        slug: formData.slug,
        skills: skillsArray,
        description_id: formData.description_id,
        description_en: formData.description_en || formData.description_id,
        goals_id: formData.goals_id,
        goals_en: formData.goals_en || formData.goals_id,
        image: formData.image,
        gallery: galleryArray.length > 0 ? galleryArray : [formData.image],
        sort_order: Number(formData.sort_order),
        is_featured: formData.is_featured,
        updated_at: new Date().toISOString(),
      };

      if (editingProject) {
        const { error } = await supabase
          .from("projects")
          .update(payload)
          .eq("id", editingProject.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("projects").insert([payload]);
        if (error) throw error;
      }

      setIsModalOpen(false);
      fetchProjects();
    } catch (err: any) {
      console.error("Submit error:", err);
      setErrorMsg(err.message || "Gagal menyimpan proyek");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    if (!supabase) return;

    try {
      const { error } = await supabase.from("projects").delete().eq("id", id);
      if (error) throw error;
      setDeleteConfirmId(null);
      fetchProjects();
    } catch (err: any) {
      alert(`Gagal menghapus proyek: ${err.message}`);
    }
  };

  const filteredProjects = projects.filter((p) => {
    const query = searchQuery.toLowerCase();
    return (
      p.title_id?.toLowerCase().includes(query) ||
      p.title_en?.toLowerCase().includes(query) ||
      p.client?.toLowerCase().includes(query) ||
      p.skills?.some((s) => s.toLowerCase().includes(query))
    );
  });

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Proyek & Portofolio</h1>
          <p className="text-sm text-slate-400 mt-1">
            Kelola karya terbaru, screenshot galeri, deskripsi, dan teknologi yang digunakan
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 bg-primary hover:bg-blue-600 text-white font-medium text-sm px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-primary/20 w-fit"
        >
          <Plus size={16} />
          <span>Tambah Proyek Baru</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex items-center gap-4 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 max-w-md">
        <Search size={18} className="text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari berdasarkan nama, klien, atau skill..."
          className="bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none w-full"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery("")} className="text-slate-500 hover:text-white">
            <X size={16} />
          </button>
        )}
      </div>

      {/* Project Table / Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-slate-500">
          <Loader2 size={32} className="animate-spin mb-3 text-primary" />
          <p className="text-sm">Memuat data proyek...</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="py-20 text-center rounded-2xl bg-slate-900 border border-slate-800 p-8">
          <div className="w-12 h-12 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <Search size={22} />
          </div>
          <h3 className="text-base font-semibold text-white">Tidak ada proyek ditemukan</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            {searchQuery
              ? `Tidak ada hasil untuk pencarian "${searchQuery}"`
              : "Belum ada proyek yang ditambahkan ke database."}
          </p>
          {!searchQuery && (
            <button
              onClick={openAddModal}
              className="mt-4 inline-flex items-center gap-2 bg-primary text-white text-xs px-3.5 py-2 rounded-xl"
            >
              <Plus size={14} />
              <span>Tambah Proyek Pertama</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="group bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-all flex flex-col"
            >
              {/* Thumbnail */}
              <div className="relative aspect-video w-full bg-slate-950 overflow-hidden border-b border-slate-800/80">
                {project.image ? (
                  <Image
                    src={getImgPath(project.image)}
                    alt={project.title_id || "Project"}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-slate-600">
                    No Image
                  </div>
                )}
                {project.sort_order !== undefined && (
                  <span className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-xs text-[11px] font-mono font-semibold px-2 py-0.5 rounded text-primary border border-slate-800">
                    #{project.sort_order}
                  </span>
                )}
              </div>

              {/* Body */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-semibold text-white text-base line-clamp-1">
                      {project.title_id}
                    </h3>
                  </div>
                  {project.client && (
                    <p className="text-xs text-primary font-medium mb-2">{project.client}</p>
                  )}
                  <p className="text-xs text-slate-400 line-clamp-2 mb-3">
                    {project.description_id}
                  </p>

                  {/* Skills tags */}
                  {project.skills && project.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {project.skills.slice(0, 4).map((skill, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] bg-slate-950 border border-slate-800 px-2 py-0.5 rounded-md text-slate-300"
                        >
                          {skill}
                        </span>
                      ))}
                      {project.skills.length > 4 && (
                        <span className="text-[10px] bg-slate-950 border border-slate-800 px-1.5 py-0.5 rounded-md text-slate-500">
                          +{project.skills.length - 4}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                  {project.slug ? (
                    <a
                      href={project.slug}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
                    >
                      <ExternalLink size={13} />
                      <span>Link Proyek</span>
                    </a>
                  ) : (
                    <span />
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditModal(project)}
                      className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                      title="Edit Proyek"
                    >
                      <Edit2 size={14} />
                    </button>

                    {deleteConfirmId === project.id ? (
                      <div className="flex items-center gap-1 bg-red-500/10 border border-red-500/20 rounded-lg p-1">
                        <button
                          onClick={() => handleDelete(project.id)}
                          className="px-2 py-0.5 text-[11px] bg-red-500 text-white rounded font-medium"
                        >
                          Hapus
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(null)}
                          className="px-1 text-[11px] text-slate-400 hover:text-white"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirmId(project.id)}
                        className="p-1.5 rounded-lg bg-slate-800 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                        title="Hapus Proyek"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl my-8">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-800">
              <h2 className="text-xl font-bold text-white">
                {editingProject ? "Edit Proyek Portofolio" : "Tambah Proyek Baru"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar">
              {errorMsg && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-2">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Title Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Judul Proyek (Indonesia) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title_id}
                    onChange={(e) => setFormData({ ...formData, title_id: e.target.value })}
                    placeholder="Contoh: Dashboard CRM Enterprise"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Judul Proyek (English)
                  </label>
                  <input
                    type="text"
                    value={formData.title_en}
                    onChange={(e) => setFormData({ ...formData, title_en: e.target.value })}
                    placeholder="Example: Enterprise CRM Dashboard"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Client & Link */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Nama Klien / Instansi
                  </label>
                  <input
                    type="text"
                    value={formData.client}
                    onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                    placeholder="Contoh: PT Arsa Jaya Prima"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Link URL Proyek / Repository
                  </label>
                  <input
                    type="url"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="https://github.com/... atau https://..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Skills Tags */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Tech Stack & Skills (Pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  value={formData.skills}
                  onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                  placeholder="Laravel 12, React.js, Tailwind CSS, MySQL"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                />
              </div>

              {/* Thumbnail Image */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-semibold text-slate-300">
                    Foto Sampul (Thumbnail) *
                  </label>
                  <label className="cursor-pointer inline-flex items-center justify-center gap-2 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white rounded-xl transition-colors shrink-0">
                    {uploadingImage ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Upload size={13} />
                    )}
                    <span>{formData.image ? "Ubah Sampul" : "Upload Foto"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, false)}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="w-full sm:w-52 aspect-video rounded-xl overflow-hidden border border-slate-800 bg-slate-950 shrink-0 flex items-center justify-center">
                    {formData.image ? (
                      <img
                        src={getImgPath(formData.image)}
                        alt="Foto Sampul"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs text-slate-500 px-3 text-center">
                        Belum ada foto sampul
                      </span>
                    )}
                  </div>
                  <div className="w-full flex-1 space-y-1.5">
                    <input
                      type="text"
                      required
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      placeholder="URL gambar atau /images/work/..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                    />
                    <p className="text-[11px] text-slate-500">
                      Upload gambar baru atau masukkan URL / path gambar sampul secara manual.
                    </p>
                  </div>
                </div>
              </div>

              {/* Description Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Deskripsi (Indonesia)
                  </label>
                  <textarea
                    rows={6}
                    value={formData.description_id}
                    onChange={(e) => setFormData({ ...formData, description_id: e.target.value })}
                    placeholder="Deskripsi singkat mengenai proyek ini..."
                    className="w-full min-h-[140px] resize-y bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Deskripsi (English)
                  </label>
                  <textarea
                    rows={6}
                    value={formData.description_en}
                    onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                    placeholder="Brief description of the project..."
                    className="w-full min-h-[140px] resize-y bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Goals Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Tujuan / Nilai Bisnis (Indonesia)
                  </label>
                  <textarea
                    rows={5}
                    value={formData.goals_id}
                    onChange={(e) => setFormData({ ...formData, goals_id: e.target.value })}
                    placeholder="Target dan tujuan bisnis yang dicapai..."
                    className="w-full min-h-[120px] resize-y bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Goals / Impact (English)
                  </label>
                  <textarea
                    rows={5}
                    value={formData.goals_en}
                    onChange={(e) => setFormData({ ...formData, goals_en: e.target.value })}
                    placeholder="Project goals and impact..."
                    className="w-full min-h-[120px] resize-y bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Gallery List */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-300">
                    Foto Galeri / Screenshot
                  </label>
                  <label className="cursor-pointer text-xs text-primary hover:underline flex items-center gap-1.5">
                    {uploadingImage ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <Upload size={12} />
                    )}
                    <span>Upload ke Galeri</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, true)}
                      className="hidden"
                    />
                  </label>
                </div>

                {(() => {
                  const galleryItems = formData.gallery
                    .split("\n")
                    .map((g) => g.trim())
                    .filter(Boolean);

                  if (galleryItems.length === 0) {
                    return (
                      <div className="w-full rounded-xl border border-dashed border-slate-800 bg-slate-950/60 px-4 py-6 text-center text-xs text-slate-500">
                        Belum ada foto galeri. Klik &quot;Upload ke Galeri&quot; untuk menambahkan gambar.
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {galleryItems.map((imgUrl, index) => (
                        <div
                          key={`${imgUrl}-${index}`}
                          className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 flex flex-col"
                        >
                          <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
                            <img
                              src={getImgPath(imgUrl)}
                              alt={`Galeri ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveGalleryImage(index)}
                            className="w-full py-1.5 px-2 bg-red-600/15 hover:bg-red-600 text-red-400 hover:text-white text-xs font-medium flex items-center justify-center gap-1.5 border-t border-slate-800 transition-colors cursor-pointer"
                          >
                            <Trash2 size={13} />
                            <span>Hapus</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>

              {/* Sort Order & Featured */}
              <div className="flex items-center gap-6 pt-2">
                <div className="w-32">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Urutan Tampil
                  </label>
                  <input
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) => setFormData({ ...formData, sort_order: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="flex items-center gap-2 mt-5">
                  <input
                    type="checkbox"
                    id="is_featured"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                    className="w-4 h-4 rounded text-primary focus:ring-primary border-slate-800 bg-slate-950"
                  />
                  <label htmlFor="is_featured" className="text-xs font-medium text-slate-300 cursor-pointer">
                    Tampilkan di Portofolio (Featured)
                  </label>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-800">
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
                  <span>{editingProject ? "Simpan Perubahan" : "Tambah Proyek"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
