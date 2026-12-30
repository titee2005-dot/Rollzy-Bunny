// src/photoFiles.js - the two files of a picture in public/photos, and its shape
export const small = (photo) => `/photos/${photo.name}-s.jpg`;
export const large = (photo) => `/photos/${photo.name}.jpg`;
export const ratio = ({ size: [width, height] }) => `${width} / ${height}`;
/** the same shape as numbers for the picture itself: some sizes in photos.js are only a proportion, such as 2 by 3 */
export const room = ({ size: [width, height] }) => ({ width: Math.round((600 * width) / height), height: 600 });
