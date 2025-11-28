import { createClient } from "@supabase/supabase-js";
import type { VideoDTO } from "@shared/api";

const SUPABASE_URL = process.env.SUPABASE_URL!;
const SUPABASE_SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE!;
const ADMIN_SECRET = (process.env.ADMIN_SECRET || "").trim();

export default async (req: any, res: any) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-admin-secret");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const { id } = req.query;
  const method = req.method || "GET";

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    if (method === "GET") {
      const { data, error } = await supabase
        .from("publicidad")
        .select("id, title, video_url, thumbnail_url, published_at, created_at")
        .eq("id", id)
        .maybeSingle();

      if (error) {
        return res.status(500).json({ error: error.message });
      }

      if (!data) {
        return res.status(404).json({ error: "Not found" });
      }

      const item: VideoDTO = {
        id: data.id,
        title: data.title,
        videoUrl: data.video_url,
        thumbnailUrl: data.thumbnail_url,
        publishedAt: data.published_at,
        createdAt: data.created_at,
      };

      return res.status(200).json({ item });
    } else if (method === "DELETE") {
      const adminSecret = ADMIN_SECRET;
      const provided = (req.headers["x-admin-secret"] || "").trim();

      if (adminSecret) {
        if (provided !== adminSecret) {
          return res.status(401).json({ error: "Contraseña de administración incorrecta" });
        }
      } else {
        if (!provided) {
          return res.status(401).json({ error: "Introduce una contraseña" });
        }
      }

      const { data: row, error: fetchErr } = await supabase
        .from("publicidad")
        .select("id")
        .eq("id", id)
        .maybeSingle();

      if (fetchErr) {
        return res.status(500).json({ error: fetchErr.message });
      }

      if (!row) {
        return res.status(404).json({ error: "Not found" });
      }

      const { error: delErr } = await supabase.from("publicidad").delete().eq("id", id);

      if (delErr) {
        return res.status(500).json({ error: delErr.message });
      }

      return res.status(204).end();
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (error: any) {
    console.error("Error:", error);
    return res.status(500).json({ error: error.message || "Internal server error" });
  }
};
