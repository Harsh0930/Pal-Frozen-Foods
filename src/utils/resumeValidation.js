export const MAX_RESUME_BYTES = 5 * 1024 * 1024;
export const RESUME_ACCEPT = '.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export function resumeExtension(name) {
  return /\.(pdf|doc|docx)$/i.exec(name)?.[1].toLowerCase() || '';
}

export function resumeFileError(file) {
  if (!file) return 'Please choose your résumé file.';
  if (!resumeExtension(file.name)) return 'Please choose a PDF or Word file (.doc or .docx).';
  if (file.size === 0) return 'This file is empty. Please choose another document.';
  if (file.size > MAX_RESUME_BYTES) return 'Your résumé must be 5 MB or smaller.';
  return '';
}

export function hasPdfHeader(bytes) {
  return bytes.length >= 5 && [37, 80, 68, 70, 45].every((value, index) => bytes[index] === value);
}

export function hasResumeHeader(name, bytes) {
  const extension = resumeExtension(name);
  if (extension === 'pdf') return hasPdfHeader(bytes);
  const signature = extension === 'doc' ? [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]
    : extension === 'docx' ? [0x50, 0x4b, 0x03, 0x04] : null;
  return Boolean(signature && bytes.length >= signature.length && signature.every((value, index) => bytes[index] === value));
}
