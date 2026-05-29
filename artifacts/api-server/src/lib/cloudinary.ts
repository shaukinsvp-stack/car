import { v2 as cloudinary } from 'cloudinary';

export const cloudinaryConfigured = Boolean(
  process.env['CLOUDINARY_CLOUD_NAME'] &&
  process.env['CLOUDINARY_API_KEY'] &&
  process.env['CLOUDINARY_API_SECRET']
);

if (cloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env['CLOUDINARY_CLOUD_NAME'],
    api_key: process.env['CLOUDINARY_API_KEY'],
    api_secret: process.env['CLOUDINARY_API_SECRET'],
  });
}

export const uploadBuffer = (buffer: Buffer, folder = 'alliance-car-rental'): Promise<string> =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (err, result) => {
        if (err || !result) return reject(err ?? new Error('Upload failed'));
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });

export const uploadPdfBuffer = (buffer: Buffer, publicId: string, folder = 'alliance-car-rental/agreements'): Promise<string> =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'raw', public_id: publicId, format: 'pdf' },
      (err, result) => {
        if (err || !result) return reject(err ?? new Error('Upload failed'));
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
