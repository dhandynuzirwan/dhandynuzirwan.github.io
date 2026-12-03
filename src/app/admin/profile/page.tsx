"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ProfileSettings } from "@/types/database";
import { getImgPath } from "@/utils/image";
import { en } from "@/locales/en";
import { id as idLocale } from "@/locales/id";
import {
  Save,
  Upload,
  Loader2,
  CheckCircle2,
  AlertCircle,
  UserCircle,
  Sparkles,
} from "lucide-react";

const defaultForm = {
  hero_welcome_id: idLocale.hero.welcome,
  hero_welcome_en: en.hero.welcome,
  hero_im_id: idLocale.hero.im,
  hero_im_en: en.hero.im,
  hero_role: en.hero.role,
  hero_desc_id: idLocale.hero.description,
  hero_desc_en: en.hero.description,
  hero_image: "/images/home/banner/banner-dhandy.png",
  about_grad_text_id: idLocale.about.gradText,
  about_grad_text_en: en.about.gradText,
  about_grad_sub_id: idLocale.about.gradSub,
  about_grad_sub_en: en.about.gradSub,
  about_paragraphs_id: [
    idLocale.about.desc1,
    idLocale.about.desc2,
    idLocale.about.desc3,
    idLocale.about.desc4,
    idLocale.about.desc5,
  ].join("\n\n"),
  about_paragraphs_en: [
    en.about.desc1,
    en.about.desc2,
    en.about.desc3,
    en.about.desc4,
    en.about.desc5,
  ].join("\n\n"),
  about_image: "/images/home/about-me/wisuda.JPG",
};

export default function AdminProfilePage() {
  const [profileId, setProfileId] = useState<string | null>(null);
  const [formData, setFormData] = useState(defaultForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<"hero_image" | "about_image" | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      const supabase = createClient();
      if (!supabase) {
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("profile_settings")
          .select("*")
          .limit(1)
          .maybeSingle();

        if (error) throw error;

        if (data) {
          const profile = data as ProfileSettings;
          setProfileId(profile.id);
          setFormData({
            hero_welcome_id: profile.hero_welcome_id || defaultForm.hero_welcome_id,
            hero_welcome_en: profile.hero_welcome_en || defaultForm.hero_welcome_en,
            hero_im_id: profile.hero_im_id || defaultForm.hero_im_id,
            hero_im_en: profile.hero_im_en || defaultForm.hero_im_en,
            hero_role: profile.hero_role || defaultForm.hero_role,
            hero_desc_id: profile.hero_desc_id || defaultForm.hero_desc_id,
            hero_desc_en: profile.hero_desc_en || defaultForm.hero_desc_en,
            hero_image: profile.hero_image || defaultForm.hero_image,
            about_grad_text_id: profile.about_grad_text_id || defaultForm.about_grad_text_id,
            about_grad_text_en: profile.about_grad_text_en || defaultForm.about_grad_text_en,
            about_grad_sub_id: profile.about_grad_sub_id || defaultForm.about_grad_sub_id,
            about_grad_sub_en: profile.about_grad_sub_en || defaultForm.about_grad_sub_en,
            about_paragraphs_id:
              Array.isArray(profile.about_paragraphs_id) && profile.about_paragraphs_id.length > 0
                ? profile.about_paragraphs_id.join("\n\n")
                : defaultForm.about_paragraphs_id,
            about_paragraphs_en:
              Array.isArray(profile.about_paragraphs_en) && profile.about_paragraphs_en.length > 0
                ? profile.about_paragraphs_en.join("\n\n")
                : defaultForm.about_paragraphs_en,
            about_image: profile.about_image || defaultForm.about_image,
          });
        }
      } catch (err: any) {
        console.error("Error fetching profile settings:", err);
        setStatusMsg({
          type: "error",
          text:
            err?.message ||
            "Gagal memuat data profil. Pastikan tabel profile_settings sudah dibuat di Supabase.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "hero_image" | "about_image"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const supabase = createClient();
    if (!supabase) {
      setStatusMsg({ type: "error", text: "Koneksi Supabase belum tersedia." });
      return;
    }

    setUploadingField(field);
    setStatusMsg(null);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${field}-${Date.now()}.${fileExt}`;
      const filePath = `profile/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("portfolio-assets")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from("portfolio-assets")
        .getPublicUrl(filePath);

      setFormData((prev) => ({
        ...prev,
        [field]: publicUrlData.publicUrl,
      }));
    } catch (err: any) {
      console.error("Upload error:", err);
      setStatusMsg({ type: "error", text: `Upload gagal: ${err.message}` });
    } finally {
      setUploadingField(null);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    const supabase = createClient();
    if (!supabase) {
      setStatusMsg({ type: "error", text: "Koneksi Supabase belum tersedia." });
      setSaving(false);
      return;
    }

    try {
      const paragraphsId = formData.about_paragraphs_id
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);

      const paragraphsEn = formData.about_paragraphs_en
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);

      const payload = {
        hero_welcome_id: formData.hero_welcome_id,
        hero_welcome_en: formData.hero_welcome_en || formData.hero_welcome_id,
        hero_im_id: formData.hero_im_id,
        hero_im_en: formData.hero_im_en || formData.hero_im_id,
        hero_role: formData.hero_role,
        hero_desc_id: formData.hero_desc_id,
        hero_desc_en: formData.hero_desc_en || formData.hero_desc_id,
        hero_image: formData.hero_image,
        about_grad_text_id: formData.about_grad_text_id,
        about_grad_text_en: formData.about_grad_text_en || formData.about_grad_text_id,
        about_grad_sub_id: formData.about_grad_sub_id,
        about_grad_sub_en: formData.about_grad_sub_en || formData.about_grad_sub_id,
        about_paragraphs_id: paragraphsId,
        about_paragraphs_en: paragraphsEn.length > 0 ? paragraphsEn : paragraphsId,
        about_image: formData.about_image,
        updated_at: new Date().toISOString(),
      };

      if (profileId) {
        const { error } = await supabase
          .from("profile_settings")
          .update(payload)
          .eq("id", profileId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("profile_settings")
          .insert([payload])
          .select("id")
          .single();
        if (error) throw error;
        if (data?.id) setProfileId(data.id);
      }

      setStatusMsg({
        type: "success",
        text: "Perubahan Hero Section & About Me berhasil disimpan ke database.",
      });
    } catch (err: any) {
      console.error("Save error:", err);
      setStatusMsg({
        type: "error",
        text: err.message || "Gagal menyimpan perubahan.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-400 gap-3">
        <Loader2 className="animate-spin" size={20} />
        <span className="text-sm">Memuat pengaturan profil...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Profil, Hero & About Me</h1>
        <p className="text-sm text-slate-400 mt-1">
          Kelola konten utama Hero Section dan bagian Tentang Saya (About Me) dalam dua bahasa
        </p>
      </div>

      {statusMsg && (
        <div
          className={`p-4 rounded-2xl border text-sm flex items-start gap-3 ${
            statusMsg.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
              : "bg-red-500/10 border-red-500/20 text-red-400"
          }`}
        >
          {statusMsg.type === "success" ? (
            <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
          ) : (
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* HERO SECTION */}
        <section className="p-6 md:p-8 rounded-2xl bg-slate-900 border border-slate-800 space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center">
              <Sparkles size={20} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Hero Section</h2>
              <p className="text-xs text-slate-400">Tampilan pembuka paling atas di halaman utama</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Teks Sambutan (Indonesia)
              </label>
              <input
                type="text"
                value={formData.hero_welcome_id}
                onChange={(e) => setFormData({ ...formData, hero_welcome_id: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Welcome Text (English)
              </label>
              <input
                type="text"
                value={formData.hero_welcome_en}
                onChange={(e) => setFormData({ ...formData, hero_welcome_en: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Sapaan Nama (Indonesia)
              </label>
              <input
                type="text"
                value={formData.hero_im_id}
                onChange={(e) => setFormData({ ...formData, hero_im_id: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Name Greeting (English)
              </label>
              <input
                type="text"
                value={formData.hero_im_en}
                onChange={(e) => setFormData({ ...formData, hero_im_en: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Role / Jabatan
              </label>
              <input
                type="text"
                value={formData.hero_role}
                onChange={(e) => setFormData({ ...formData, hero_role: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Deskripsi Hero (Indonesia)
              </label>
              <textarea
                rows={4}
                value={formData.hero_desc_id}
                onChange={(e) => setFormData({ ...formData, hero_desc_id: e.target.value })}
                className="w-full min-h-[110px] resize-y bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Hero Description (English)
              </label>
              <textarea
                rows={4}
                value={formData.hero_desc_en}
                onChange={(e) => setFormData({ ...formData, hero_desc_en: e.target.value })}
                className="w-full min-h-[110px] resize-y bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Hero Image */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-slate-300">
                Foto Banner Hero
              </label>
              <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white rounded-xl transition-colors">
                {uploadingField === "hero_image" ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Upload size={13} />
                )}
                <span>{formData.hero_image ? "Ubah Foto" : "Upload Foto"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, "hero_image")}
                  className="hidden"
                />
              </label>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="w-36 h-36 rounded-xl overflow-hidden border border-slate-800 bg-slate-950 shrink-0 flex items-center justify-center p-2">
                {formData.hero_image ? (
                  <img
                    src={getImgPath(formData.hero_image)}
                    alt="Hero Banner"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <span className="text-xs text-slate-500 text-center">Belum ada foto</span>
                )}
              </div>
              <input
                type="text"
                value={formData.hero_image}
                onChange={(e) => setFormData({ ...formData, hero_image: e.target.value })}
                placeholder="/images/home/banner/banner-dhandy.png"
                className="w-full flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
              />
            </div>
          </div>
        </section>

        {/* ABOUT ME SECTION */}
        <section className="p-6 md:p-8 rounded-2xl bg-slate-900 border border-slate-800 space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <UserCircle size={20} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">About Me Section</h2>
              <p className="text-xs text-slate-400">Ringkasan latar belakang, cerita, dan foto profil</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Headline Pendidikan (Indonesia)
              </label>
              <input
                type="text"
                value={formData.about_grad_text_id}
                onChange={(e) => setFormData({ ...formData, about_grad_text_id: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Education Headline (English)
              </label>
              <input
                type="text"
                value={formData.about_grad_text_en}
                onChange={(e) => setFormData({ ...formData, about_grad_text_en: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Sub-kalimat Headline (Indonesia)
              </label>
              <input
                type="text"
                value={formData.about_grad_sub_id}
                onChange={(e) => setFormData({ ...formData, about_grad_sub_id: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Headline Subtext (English)
              </label>
              <input
                type="text"
                value={formData.about_grad_sub_en}
                onChange={(e) => setFormData({ ...formData, about_grad_sub_en: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Paragraf Tentang Saya (Indonesia)
              </label>
              <p className="text-[11px] text-slate-500 mb-2">
                Pisahkan antar paragraf dengan 1 baris kosong (tekan Enter 2x).
              </p>
              <textarea
                rows={9}
                value={formData.about_paragraphs_id}
                onChange={(e) => setFormData({ ...formData, about_paragraphs_id: e.target.value })}
                className="w-full min-h-[220px] resize-y bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                About Me Paragraphs (English)
              </label>
              <p className="text-[11px] text-slate-500 mb-2">
                Separate paragraphs with a blank line (press Enter twice).
              </p>
              <textarea
                rows={9}
                value={formData.about_paragraphs_en}
                onChange={(e) => setFormData({ ...formData, about_paragraphs_en: e.target.value })}
                className="w-full min-h-[220px] resize-y bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* About Image */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-slate-300">
                Foto Profil (About Me)
              </label>
              <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white rounded-xl transition-colors">
                {uploadingField === "about_image" ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Upload size={13} />
                )}
                <span>{formData.about_image ? "Ubah Foto" : "Upload Foto"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, "about_image")}
                  className="hidden"
                />
              </label>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="w-28 aspect-[3/4] rounded-xl overflow-hidden border border-slate-800 bg-slate-950 shrink-0 flex items-center justify-center">
                {formData.about_image ? (
                  <img
                    src={getImgPath(formData.about_image)}
                    alt="About Me"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xs text-slate-500 text-center px-2">Belum ada foto</span>
                )}
              </div>
              <input
                type="text"
                value={formData.about_image}
                onChange={(e) => setFormData({ ...formData, about_image: e.target.value })}
                placeholder="/images/home/about-me/wisuda.JPG"
                className="w-full flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
              />
            </div>
          </div>
        </section>

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-primary hover:bg-blue-600 disabled:opacity-60 text-white font-medium text-sm px-6 py-3 rounded-xl transition-all shadow-lg shadow-primary/20 cursor-pointer"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            <span>{saving ? "Menyimpan..." : "Simpan Perubahan"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
