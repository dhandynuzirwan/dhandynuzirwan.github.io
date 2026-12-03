import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, number, phone, message } = body;

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Nama, email, dan pesan wajib diisi" },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    if (supabase) {
      const { error } = await supabase.from("contact_messages").insert([
        {
          name,
          email,
          phone: phone || number || null,
          message,
          is_read: false,
        },
      ]);

      if (error) {
        console.error("Supabase insert error:", error);
      }
    }

    return NextResponse.json({
      success: true,
      message: "Pesan berhasil dikirim!",
    });
  } catch (error: any) {
    console.error("Contact API error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server", details: error.message },
      { status: 500 }
    );
  }
}
