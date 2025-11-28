import type { RequestHandler } from "express";
import multer from "multer";
import { z } from "zod";
import { getServiceClient } from "../supabase";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 100 * 1024 * 1024 } });

const createSchema = z.object({
  title: z.string().min(1),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const listVideos: RequestHandler = async (_req, res) => {
  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("publicidad")
    .select("id, title, video_url, thumbnail_url, published_at, created_at")
    .order("published_at", { ascending: false });

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  const items = (data ?? []).map((row: any) => ({
    id: row.id,
    title: row.title,
    videoUrl: row.video_url,
    thumbnailUrl: row.thumbnail_url,
    publishedAt: row.published_at,
    createdAt: row.created_at,
  }));

  res.json({ items });
};

export const createVideo = [
  upload.fields([
    { name: "video", maxCount: 1 },
    { name: "thumbnail", maxCount: 1 },
  ]),
  (async (req, res) => {
    const adminSecret = (process.env.ADMIN_SECRET || "").trim();
    const provided = (req.header("x-admin-secret") || "").trim();
    if (adminSecret && provided !== adminSecret) {
      return res.status(401).json({ error: "Contraseña de administración incorrecta" });
    }

    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues.map((i) => i.message).join(", ") });
    }

    const { title, publishedAt } = parsed.data;
    const files = req.files as { [key: string]: Express.Multer.File[] };

    const videoFile = files?.video?.[0];
    const thumbnailFile = files?.thumbnail?.[0];

    if (!videoFile || !thumbnailFile) {
      return res.status(400).json({ error: "Se requieren video y thumbnail" });
    }

    const supabase = getServiceClient();
    const timestamp = Date.now();
    const videoId = Math.random().toString(36).substr(2, 9);

    // Upload video
    const videoPath = `videos/${videoId}/${timestamp}-${videoFile.originalname.replace(/\s+/g, "-")}`;
    const { data: videoRes, error: videoErr } = await supabase.storage
      .from("publicidad")
      .upload(videoPath, videoFile.buffer, {
        contentType: videoFile.mimetype,
      });

    if (videoErr) return res.status(500).json({ error: videoErr.message });

    // Upload thumbnail
    const thumbnailPath = `thumbnails/${videoId}/${timestamp}-${thumbnailFile.originalname.replace(/\s+/g, "-")}`;
    const { data: thumbRes, error: thumbErr } = await supabase.storage
      .from("publicidad")
      .upload(thumbnailPath, thumbnailFile.buffer, {
        contentType: thumbnailFile.mimetype,
      });

    if (thumbErr) {
      // Cleanup video if thumbnail fails
      await supabase.storage.from("publicidad").remove([videoPath]);
      return res.status(500).json({ error: thumbErr.message });
    }

    const { data: videoPub } = supabase.storage.from("publicidad").getPublicUrl(videoRes.path);
    const { data: thumbPub } = supabase.storage.from("publicidad").getPublicUrl(thumbRes.path);

    // Insert into DB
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
      // Cleanup uploads if DB insert fails
      await supabase.storage.from("publicidad").remove([videoPath, thumbnailPath]);
      return res.status(500).json({ error: error.message });
    }

    res.status(201).json({
      item: {
        id: inserted.id,
        title: inserted.title,
        videoUrl: inserted.video_url,
        thumbnailUrl: inserted.thumbnail_url,
        publishedAt: inserted.published_at,
        createdAt: inserted.created_at,
      },
    });
  }) as RequestHandler,
];

export const deleteVideo: RequestHandler = async (req, res) => {
  const adminSecret = (process.env.ADMIN_SECRET || "").trim();
  const provided = (req.header("x-admin-secret") || "").trim();
  if (adminSecret && provided !== adminSecret) {
    return res.status(401).json({ error: "Contraseña de administración incorrecta" });
  }

  const { id } = req.params as { id: string };
  if (!id) return res.status(400).json({ error: "id requerido" });

  const supabase = getServiceClient();

  const { error: delErr } = await supabase.from("publicidad").delete().eq("id", id);
  if (delErr) return res.status(500).json({ error: delErr.message });

  return res.status(204).send();
};
