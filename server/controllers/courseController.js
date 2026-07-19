import { Course } from '../models/Course.js';

export async function listCourses(req, res, next) {
  try {
    const list = await Course.find().sort({ courseCode: 1 });
    res.json(list);
  } catch (e) {
    next(e);
  }
}

export async function createCourse(req, res, next) {
  try {
    const doc = await Course.create(req.body);
    res.status(201).json(doc);
  } catch (e) {
    if (e.code === 11000) {
      return res.status(400).json({ message: 'Course code already exists' });
    }
    next(e);
  }
}

export async function updateCourse(req, res, next) {
  try {
    const doc = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
  } catch (e) {
    next(e);
  }
}

export async function deleteCourse(req, res, next) {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
}
