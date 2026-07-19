import { Faculty } from '../models/Faculty.js';

export async function listFaculty(req, res, next) {
  try {
    const list = await Faculty.find().sort({ name: 1 });
    res.json(list);
  } catch (e) {
    next(e);
  }
}

export async function getFaculty(req, res, next) {
  try {
    const doc = await Faculty.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
  } catch (e) {
    next(e);
  }
}

export async function createFaculty(req, res, next) {
  try {
    const doc = await Faculty.create(req.body);
    res.status(201).json(doc);
  } catch (e) {
    if (e.code === 11000) {
      return res.status(400).json({ message: 'Employee ID already exists' });
    }
    next(e);
  }
}

export async function updateFaculty(req, res, next) {
  try {
    const doc = await Faculty.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
  } catch (e) {
    next(e);
  }
}

export async function deleteFaculty(req, res, next) {
  try {
    await Faculty.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
}
