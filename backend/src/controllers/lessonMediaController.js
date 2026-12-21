import { ownLesson, markChanged, fail, LOCKED } from './curriculumController.js';
import {
  KINDS,
  lessonFolder,
  signUpload,
  findAsset,
  signedUrl,
  deleteMedia,
} from '../utils/cloudinaryMedia.js';

const MAX_PDFS = 5;

// Loads the lesson for a change, or sends the error and returns null
const editableLesson = async (req, res) => {
  const { lesson, course } = await ownLesson(req);
  if (!lesson) fail(res, 404, 'Lesson not found');
  else if (course.status === 'pending') fail(res, 409, LOCKED);
  else return { lesson, course };
  return null;
};

export const signLessonUpload = async (req, res, next) => {
  try {
    const found = await editableLesson(req, res);
    if (!found) return;

    const { kind } = req.body ?? {};
    if (!Object.hasOwn(KINDS, kind)) return fail(res, 400, 'Choose a video or a PDF');
    if (kind === 'pdf' && found.lesson.resources.length >= MAX_PDFS) {
      return fail(res, 400, `A lesson can have at most ${MAX_PDFS} PDFs`);
    }
    res.json(signUpload(found.lesson._id, kind));
  } catch (err) {
    next(err);
  }
};

export const saveLessonMedia = async (req, res, next) => {
  try {
    const found = await editableLesson(req, res);
    if (!found) return;
    const { lesson, course } = found;

    const { kind, publicId, name } = req.body ?? {};
    if (
      !Object.hasOwn(KINDS, kind) ||
      typeof publicId !== 'string' ||
      !publicId.startsWith(lessonFolder(lesson._id))
    ) {
      return fail(res, 400, 'Invalid upload');
    }

    let asset;
    try {
      asset = await findAsset(publicId, kind);
    } catch {
      return fail(res, 400, 'The uploaded file was not found');
    }
    if (asset.bytes > KINDS[kind].maxBytes) {
      await deleteMedia(publicId, kind);
      return fail(res, 400, 'The file is too large');
    }

    let oldVideo;
    if (kind === 'video') {
      oldVideo = lesson.video?.publicId;
      lesson.video = {
        publicId,
        version: asset.version,
        format: asset.format,
        duration: Math.round(asset.duration ?? 0),
      };
    } else {
      if (lesson.resources.some((r) => r.publicId === publicId)) {
        return fail(res, 409, 'This PDF is already added');
      }
      if (lesson.resources.length >= MAX_PDFS) {
        await deleteMedia(publicId, kind);
        return fail(res, 400, `A lesson can have at most ${MAX_PDFS} PDFs`);
      }
      lesson.resources.push({
        name: String(name ?? 'Resource.pdf').slice(0, 120),
        publicId,
        version: asset.version,
      });
    }

    await lesson.save();
    await markChanged(course);
    if (oldVideo && oldVideo !== publicId) await deleteMedia(oldVideo, 'video');
    res.status(201).json({ message: 'Uploaded' });
  } catch (err) {
    next(err);
  }
};

// Signed links for the course owner. Students get their own route with enrollment.
export const getLessonMedia = async (req, res, next) => {
  try {
    const { lesson } = await ownLesson(req);
    if (!lesson) return fail(res, 404, 'Lesson not found');

    res.json({
      video: lesson.video?.publicId
        ? { url: signedUrl(lesson.video, 'video'), duration: lesson.video.duration }
        : null,
      resources: lesson.resources.map((r) => ({
        _id: r._id,
        name: r.name,
        url: signedUrl(r, 'pdf'),
      })),
    });
  } catch (err) {
    next(err);
  }
};

export const removeVideo = async (req, res, next) => {
  try {
    const found = await editableLesson(req, res);
    if (!found) return;
    const { lesson, course } = found;
    const { publicId } = lesson.video ?? {};
    if (!publicId) return fail(res, 404, 'This lesson has no video');

    lesson.video = { publicId: '', format: '', duration: 0 };
    await lesson.save();
    await markChanged(course);
    await deleteMedia(publicId, 'video');
    res.json({ message: 'Video removed' });
  } catch (err) {
    next(err);
  }
};

export const removeResource = async (req, res, next) => {
  try {
    const found = await editableLesson(req, res);
    if (!found) return;
    const { lesson, course } = found;
    const resource = lesson.resources.find((r) => String(r._id) === req.params.resourceId);
    if (!resource) return fail(res, 404, 'PDF not found');

    lesson.resources.pull(resource._id);
    await lesson.save();
    await markChanged(course);
    await deleteMedia(resource.publicId, 'pdf');
    res.json({ message: 'PDF removed' });
  } catch (err) {
    next(err);
  }
};