"use client";
import React, { useEffect, useState } from 'react';
import { useLanguage } from "@/app/context/LanguageContext";
import { createClient } from "@/lib/supabase/client";

const ExperienceSec = () => {
    const { dict, locale } = useLanguage();
    const [experiences, setExperiences] = useState<any[]>(dict.experience.items);

    useEffect(() => {
        const fetchExperiences = async () => {
            try {
                const supabase = createClient();
                if (supabase) {
                    const { data, error } = await supabase
                        .from("experiences")
                        .select("*")
                        .order("sort_order", { ascending: true });

                    if (!error && data && data.length > 0) {
                        const mapped = data.map((exp) => ({
                            year: exp.year,
                            title: exp.title,
                            company: exp.company,
                            type: exp.type || "Penuh Waktu",
                            description: locale === "en" ? exp.description_en || exp.description_id : exp.description_id || exp.description_en,
                        }));
                        setExperiences(mapped);
                        return;
                    }
                }
            } catch (err) {
                console.error("Error fetching experiences:", err);
            }
            setExperiences(dict.experience.items);
        };

        fetchExperiences();
    }, [locale, dict.experience.items]);

    return (
        <section>
            <div className="py-16 md:py-32 print:py-8">
                <div className="container mx-auto px-4">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-900 dark:border-white pb-7 mb-9 md:mb-16">
                        <h2 className="text-slate-900 dark:text-white">{dict.experience.title}</h2>
                        <p className="text-xl text-primary">( 02 )</p>
                    </div>

                    <div className="space-y-7 md:space-y-12">
                        {experiences.map((exp, index) => (
                            <div key={index} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 md:gap-4 xl:gap-8 items-start relative">
                                <div className="">
                                    <h3 className="font-bold mb-2 text-slate-900 dark:text-white">{exp.year}</h3>
                                    <h4 className="text-lg font-normal text-slate-800 dark:text-slate-200">{exp.title}</h4>
                                </div>

                                <div className=" relative">
                                    {index < experiences.length && (
                                        <div className={`absolute left-0 top-3 w-px ${index < experiences.length - 1 ? 'h-40' : 'h-30'} bg-softGray dark:bg-slate-700`}></div>
                                    )}

                                    <div className="no-print absolute left-0 top-0 transform -translate-x-1/2">
                                        <div className={`no-print w-3.5 h-3.5 rounded-full border-1 bg-white dark:bg-slate-950 flex items-center justify-center ${index === 0 ? 'border-primary' : 'border-slate-900 dark:border-slate-500'
                                            }`}>
                                            {index === 0 && (
                                                <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="pl-4 lg:pl-7">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-xl text-slate-900 dark:text-white font-normal">{exp.company}</span>
                                        </div>
                                        <p className="text-base font-normal text-slate-600 dark:text-slate-400">{exp.type}</p>
                                    </div>
                                </div>

                                <div className="pl-8 sm:pl-0">
                                    <p className="leading-relaxed text-base text-slate-600 dark:text-slate-300">{exp.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ExperienceSec;