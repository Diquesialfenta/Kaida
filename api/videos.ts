import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { VideoDTO, VideosListResponse, VideoCreateResponse } from "@shared/api";

const SUPABASE_URL = process.env.SUPABASE_URL!;
const SUPABASE_SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE!;
const ADMIN_SECRET = (process.env.ADMIN_SECRET || "").trim();

const createSchema = z.object({
  title: z.string().min(1),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

async function parseFormData(body: Buffer, contentType: string): Promise<any> {
  if (!contentType.includes("multipart/form-data")) {
    return JSON.parse(body.toString());
  }

  const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;\s]+))/);
  const boundary = boundaryMatch ? boundaryMatch[1] || boundaryMatch[2] : null;

  if (!boundary) {
    throw new Error("Invalid multipart boundary");
  }

  const fields: any = {};
  const files: { [key: string]: Buffer } = {};
  const fileMetadata: { [key: string]: { mimetype: string; filename: string } } = {};

  const boundaryBuffer = Buffer.from(`--${boundary}`);
  let pos = 0;

  while (pos < body.length) {
    const boundaryPos = body.indexOf(boundaryBuffer, pos);
    if (boundaryPos === -1) break;

    pos = boundaryPos + boundaryBuffer.length;

    if (body[pos] === 45 && body[pos + 1] === 45) {
      break;
    }

    if (body[pos] === 13 && body[pos + 1] === 10) {
      pos += 2;
    } else if (body[pos] === 10) {
      pos += 1;
    }

    const headerEnd = body.indexOf(Buffer.from("\r\n\r\n"), pos);
    if (headerEnd === -1) break;

    const headerBuffer = body.slice(pos, headerEnd);
    const headerStr = headerBuffer.toString("utf-8");

    const nextBoundary = body.indexOf(boundaryBuffer, headerEnd);
    if (nextBoundary === -1) break;

    let contentStart = headerEnd + 4;
    let contentEnd = nextBoundary;

    if (body[contentEnd - 1] === 10 && body[contentEnd - 2] === 13) {
      contentEnd -= 2;
    } else if (body[contentEnd - 1] === 10) {
      contentEnd -= 1;
    }

    const nameMatch = headerStr.match(/name="([^"]+)"/);
    const filenameMatch = headerStr.match(/filename="([^"]+)"/);
    const mimetypeMatch = headerStr.match(/Content-Type:\s*([^\r\n]+)/);

    if (!nameMatch) {
      pos = nextBoundary;
      continue;
    }

    const fieldName = nameMatch[1];

    if (filenameMatch) {
      files[fieldName] = body.slice(contentStart, contentEnd);
      fileMetadata[fieldName] = {
        filename: filenameMatch[1],
        mimetype: mimetypeMatch ? mimetypeMatch[1].trim() : "application/octet-stream",
      };
    } else {
      const value = body.slice(contentStart, contentEnd).toString("utf-8");
      fields[fieldName] = value;
    }

    pos = nextBoundary;
  }

  return { fields, files, fileMetadata };
}

export default async (req: any, res: any) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-admin-secret");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const method = req.method || "GET";
  let path = req.url || req.path || "/videos";

  if (path.startsWith("/api/")) {
    path = path.substring(4);
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    if (method === "GET") {
      const idMatch = path.match(/\/videos\/(.+)$/);
      const id = idMatch ? decodeURIComponent(idMatch[1]) : null;

      if (id) {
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
      }

      const { data, error } = await supabase
        .from("publicidad")
        .select("id, title, video_url, thumbnail_url, published_at, created_at")
        .order("published_at", { ascending: false });

      if (error) {
        return res.status(500).json({ error: error.message });
      }

      const items: VideoDTO[] = (data ?? []).map((row: any) => ({
        id: row.id,
        title: row.title,
        videoUrl: row.video_url,
        thumbnailUrl: row.thumbnail_url,
        publishedAt: row.published_at,
        createdAt: row.created_at,
      }));

      const payload: VideosListResponse = { items };
      return res.status(200).json(payload);
    } else if (method === "POST") {
      const adminSecret = ADMIN_SECRET;
      const provided = (req.headers["x-admin-secret"] || "").trim();

      if (adminSecret) {
        // Production: strict validation
        if (provided !== adminSecret) {
          return res.status(401).json({ error: "Contraseña de administración incorrecta" });
        }
      } else {
        // Development: just require a non-empty password
        if (!provided) {
          return res.status(401).json({ error: "Introduce una contraseña" });
        }
      }

      let bodyBuffer = Buffer.alloc(0);
      await new Promise((resolve) => {
        req.on("data", (chunk: Buffer) => {
          bodyBuffer = Buffer.concat([bodyBuffer, chunk]);
        });
        req.on("end", resolve);
      });

      const contentType = req.headers["content-type"] || "";
      const { fields, files, fileMetadata } = await parseFormData(bodyBuffer, contentType);

      const parsed = createSchema.safeParse(fields);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues.map((i) => i.message).join(", "),
        });
      }

      const { title, publishedAt } = parsed.data;
      const videoFile = files["video"];
      const thumbnailFile = files["thumbnail"];
      const videoMeta = fileMetadata["video"];
      const thumbMeta = fileMetadata["thumbnail"];

      if (!videoFile || !thumbnailFile || !videoMeta || !thumbMeta) {
        return res.status(400).json({ error: "Se requieren video y thumbnail" });
      }

      const timestamp = Date.now();
      const videoId = Math.random().toString(36).substr(2, 9);

      const videoPath = `videos/${videoId}/${timestamp}-${videoMeta.filename.replace(/\s+/g, "-")}`;
      const { data: videoRes, error: videoErr } = await supabase.storage
        .from("publicidad")
        .upload(videoPath, videoFile, {
          contentType: videoMeta.mimetype,
        });

      if (videoErr) {
        return res.status(500).json({ error: videoErr.message });
      }

      const thumbnailPath = `thumbnails/${videoId}/${timestamp}-${thumbMeta.filename.replace(/\s+/g, "-")}`;
      const { data: thumbRes, error: thumbErr } = await supabase.storage
        .from("publicidad")
        .upload(thumbnailPath, thumbnailFile, {
          contentType: thumbMeta.mimetype,
        });

      if (thumbErr) {
        await supabase.storage.from("publicidad").remove([videoPath]);
        return res.status(500).json({ error: thumbErr.message });
      }

      const { data: videoPub } = supabase.storage.from("publicidad").getPublicUrl(videoRes.path);
      const { data: thumbPub } = supabase.storage.from("publicidad").getPublicUrl(thumbRes.path);

      const { data: inserted, error } = await supabase
        .from("publicidad")
        .insert({
          title,
          video_url: videoPub.publicUrl,
          thumbnail_url: thumbPub.publicUrl,
          published_at: publishedAt,
        })
        .select("id, title, video_url, thumbnail_url, published_at, created_at")
        .single();

      if (error) {
        await supabase.storage.from("publicidad").remove([videoPath, thumbnailPath]);
        return res.status(500).json({ error: error.message });
      }

      const item: VideoDTO = {
        id: inserted.id,
        title: inserted.title,
        videoUrl: inserted.video_url,
        thumbnailUrl: inserted.thumbnail_url,
        publishedAt: inserted.published_at,
        createdAt: inserted.created_at,
      };

      const payload: VideoCreateResponse = { item };
      return res.status(201).json(payload);
    } else if (method === "DELETE") {
      const adminSecret = ADMIN_SECRET;
      const provided = (req.headers["x-admin-secret"] || "").trim();

      if (adminSecret) {
        // Production: strict validation
        if (provided !== adminSecret) {
          return res.status(401).json({ error: "Contraseña de administración incorrecta" });
        }
      } else {
        // Development: just require a non-empty password
        if (!provided) {
          return res.status(401).json({ error: "Introduce una contraseña" });
        }
      }

      const idMatch = path.match(/\/videos\/(.+)$/);
      const id = idMatch ? decodeURIComponent(idMatch[1]) : null;

      if (!id) {
        return res.status(400).json({ error: "id requerido" });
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
