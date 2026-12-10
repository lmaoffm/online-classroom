import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import ApiError from './ApiError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const uploadDirectory = path.resolve(__dirname, '../../uploads');

const mimeTypes = {
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.odt': 'application/vnd.oasis.opendocument.text',
  '.rtf': 'application/rtf',
  '.txt': 'text/plain',
  '.ppt': 'application/vnd.ms-powerpoint',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.xls': 'application/vnd.ms-excel',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.csv': 'text/csv',
  '.zip': 'application/zip',
  '.rar': 'application/vnd.rar',
  '.7z': 'application/x-7z-compressed',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg'
};

export const getUploadMimeType = (fileName = '') =>
  mimeTypes[path.extname(fileName).toLowerCase()] || 'application/octet-stream';

export const resolveStoredUpload = (filePath) => {
  if (!filePath) return null;
  const absolutePath = path.resolve(filePath);
  return absolutePath.startsWith(`${uploadDirectory}${path.sep}`) ? absolutePath : null;
};

export const deleteStoredUpload = (filePath) => {
  const absolutePath = resolveStoredUpload(filePath);
  if (absolutePath && fs.existsSync(absolutePath)) {
    try {
      fs.unlinkSync(absolutePath);
    } catch (error) {
      // File cleanup is best-effort; it must not interrupt the main request.
    }
  }
};

export const sendStoredUpload = (res, next, filePath, fileName) => {
  const absolutePath = resolveStoredUpload(filePath);
  if (!absolutePath || !fs.existsSync(absolutePath)) {
    return next(new ApiError(404, 'File không tồn tại trên hệ thống lưu trữ.'));
  }

  const safeName = path.basename(fileName || 'tep-tin').replace(/[\r\n"]/g, '_');
  return res.download(
    absolutePath,
    safeName,
    { headers: { 'Content-Type': getUploadMimeType(safeName) } },
    (error) => {
      if (error && !res.headersSent) next(error);
    }
  );
};
