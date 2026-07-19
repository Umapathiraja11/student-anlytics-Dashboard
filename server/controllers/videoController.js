import { VideoResource } from '../models/VideoResource.js';

export async function listVideos(req, res, next) {
  try {
    const list = await VideoResource.find().sort({ category: 1, title: 1 });
    const byCategory = {};
    for (const v of list) {
      if (!byCategory[v.category]) byCategory[v.category] = [];
      byCategory[v.category].push(v);
    }
    res.json({ categories: byCategory, flat: list });
  } catch (e) {
    next(e);
  }
}

export async function createVideo(req, res, next) {
  try {
    const doc = await VideoResource.create(req.body);
    res.status(201).json(doc);
  } catch (e) {
    next(e);
  }
}
