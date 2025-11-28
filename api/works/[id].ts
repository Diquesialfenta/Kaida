import { createClient } from "@supabase/supabase-js";
import type { WorkDTO } from "@shared/api";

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
      // Try to fetch by id first, then by slug
      let data, error;

      ({ data, error } = await supabase
        .from("works")
        .select("id, slug, title, synopsis, date:published_at, genre, cover_url, purchase_links, created_at")
        .eq("id", id)
        .maybeSingle());

      if (!data && !error) {
        // If not found by id, try by slug
        ({ data, error } = await supabase
          .from("works")
          .select("id, slug, title, synopsis, date:published_at, genre, cover_url, purchase_links, created_at")
          .eq("slug", id)
          .maybeSingle());
      }

      if (error) {
        return res.status(500).json({ error: error.message });
      }

      if (!data) {
        return res.status(404).json({ error: "Not found" });
      }

      const item: WorkDTO = {
        id: data.id,
        slug: data.slug,
        title: data.title,
        synopsis: data.synopsis,
        date: data.date,
        genre: data.genre,
        coverUrl: data.cover_url,
        purchaseLinks: data.purchase_links as any,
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

      // Try to fetch by id first, then by slug
      let fetchResult = await supabase
        .from("works")
        .select("id, slug")
        .eq("id", id)
        .maybeSingle();

      if (!fetchResult.data && !fetchResult.error) {
        // If not found by id, try by slug
        fetchResult = await supabase
          .from("works")
          .select("id, slug")
          .eq("slug", id)
          .maybeSingle();
      }

      const { data: row, error: fetchErr } = fetchResult;

      if (fetchErr) {
        return res.status(500).json({ error: fetchErr.message });
      }

      if (!row) {
        return res.status(404).json({ error: "Not found" });
      }

      const { error: delErr } = await supabase.from("works").delete().eq("id", row.id);

      if (delErr) {
        return res.status(500).json({ error: delErr.message });
      }

      const bucket = "covers";
      try {
        const { data: files, error: listErr } = await supabase.storage.from(bucket).list(row.slug);
        if (!listErr && Array.isArray(files) && files.length) {
          const toRemove = files.map((f: any) => `${row.slug}/${f.name}`);
          await supabase.storage.from(bucket).remove(toRemove);
        }
      } catch {}

      return res.status(204).end();
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (error: any) {
    console.error("Error:", error);
    return res.status(500).json({ error: error.message || "Internal server error" });
  }
};
