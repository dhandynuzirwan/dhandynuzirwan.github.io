"use client";

import { useEffect, useState } from "react";
import { getImgPath } from "@/utils/image";
import Image from "next/image";
import { motion } from "framer-motion";
import { useLanguage } from "@/app/context/LanguageContext";
import { createClient } from "@/lib/supabase/client";
import { ProfileSettings } from "@/types/database";
import WakatimeStats from "../wakatime-stats";
import GithubContribution from "../github-calendar";

const AboutMe = () => {
  const { dict, locale, setLocale } = useLanguage();
  const [profile, setProfile] = useState<ProfileSettings | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const supabase = createClient();
      if (!supabase) return;
      try {
        const { data, error } = await supabase
          .from("profile_settings")
          .select("*")
          .limit(1)
          .maybeSingle();
        if (!error && data) {
          setProfile(data as ProfileSettings);
        }
      } catch (err) {
        console.error("Failed to fetch about profile:", err);
      }
    };
    fetchProfile();
  }, []);

  const gradText =
    locale === "id"
      ? profile?.about_grad_text_id || dict.about.gradText
      : profile?.about_grad_text_en || dict.about.gradText;
  const gradSub =
    locale === "id"
      ? profile?.about_grad_sub_id || dict.about.gradSub
      : profile?.about_grad_sub_en || dict.about.gradSub;

  const fallbackParagraphs = [
    dict.about.desc1,
    dict.about.desc2,
    dict.about.desc3,
    dict.about.desc4,
    dict.about.desc5,
  ];
  const dbParagraphs =
    locale === "id" ? profile?.about_paragraphs_id : profile?.about_paragraphs_en;
  const paragraphs =
    Array.isArray(dbParagraphs) && dbParagraphs.length > 0
      ? dbParagraphs
      : fallbackParagraphs;
  const aboutImage = profile?.about_image || "/images/home/about-me/wisuda.JPG";
  return (
    <section className="py-20 md:py-32 relative bg-slate-50 dark:bg-slate-950 overflow-hidden print:py-8 print:bg-white">
      {/* Decorative Blur */}
      <div className="absolute top-1/2 -right-1/4 w-1/2 h-1/2 bg-primary/5 blur-[100px] rounded-full pointer-events-none" />
      
      <div className="container relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="flex items-end justify-between border-b border-slate-200 dark:border-slate-800 pb-6 mb-12 lg:mb-20"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white">{dict.about.title}</h2>
          <p className="text-lg md:text-xl font-medium text-primary bg-primary/10 dark:bg-primary/20 px-4 py-1 rounded-full">01</p>
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-center print:flex-row print:items-start">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
            className="w-full max-w-sm lg:w-[400px] aspect-[3/4] relative rounded-3xl overflow-hidden shadow-2xl shadow-slate-200/50 dark:shadow-none bg-white dark:bg-slate-900 print:w-[150px] print:max-w-[150px] print:h-[200px] print:aspect-auto"
          >
            <Image
              src={getImgPath(aboutImage)}
              alt="About Dhandy"
              fill
              className="object-cover hover:scale-105 transition-transform duration-700 print:relative print:object-contain"
            />
            {/* Subtle overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/10 to-transparent pointer-events-none print:hidden" />
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="flex-1 w-full space-y-6 print:space-y-0"
          >
            <div className="bg-white dark:bg-slate-900 p-8 md:p-10 rounded-3xl shadow-xl shadow-slate-200/40 dark:shadow-none border border-slate-100 dark:border-slate-800 relative overflow-hidden print:p-0 print:shadow-none print:border-none print:overflow-visible">
              <div className="absolute -top-6 -left-2 text-8xl text-slate-100 dark:text-slate-800 font-serif pointer-events-none">"</div>
              
              <p className="text-slate-600 dark:text-slate-300 text-lg md:text-xl leading-relaxed relative z-10 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
                <strong className="text-slate-900 dark:text-white font-semibold">{gradText}</strong> {gradSub}
              </p>
              
              <div className="max-h-[300px] overflow-y-auto pr-2 sm:pr-4 custom-scrollbar relative z-10">
                {paragraphs.map((paragraph, index) => (
                  <p
                    key={index}
                    className={`text-slate-600 dark:text-slate-400 text-lg leading-relaxed ${
                      index > 0 ? "mt-5" : ""
                    }`}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="mt-10 pt-8 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center gap-6 print:hidden">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 dark:bg-primary/20 flex items-center justify-center">
                    <Image
                      src={getImgPath("/images/icon/lang-icon.svg")}
                      alt="Language"
                      width={24}
                      height={24}
                      className="dark:invert"
                    />
                  </div>
                  <p className="text-slate-900 dark:text-slate-200 font-medium">{dict.about.languages}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => setLocale("en")}
                    className={`px-5 py-2 rounded-full text-sm font-medium border transition-colors cursor-pointer ${
                      locale === "en" ? "bg-primary text-white border-primary" : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-primary hover:text-primary"
                    }`}
                  >
                    English
                  </button>
                  <button
                    onClick={() => setLocale("id")}
                    className={`px-5 py-2 rounded-full text-sm font-medium border transition-colors cursor-pointer ${
                      locale === "id" ? "bg-primary text-white border-primary" : "bg-slate-50 text-slate-700 border-slate-200 hover:border-primary hover:text-primary"
                    }`}
                  >
                    Indonesia
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <WakatimeStats />
        <GithubContribution />
      </div>
    </section>
  );
};

export default AboutMe;
