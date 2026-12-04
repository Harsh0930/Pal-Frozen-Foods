import { hasResumeHeader, resumeExtension } from '../src/utils/resumeValidation.js';

// Check the container signature and expected Word markers without extracting or executing uploads.
// These lightweight format checks are not document parsing or malware scanning.
export function hasResumeContent(name, bytes) {
  if (!hasResumeHeader(name, bytes)) return false;
  switch (resumeExtension(name)) {
    case 'pdf': return bytes.subarray(-1024).includes(Buffer.from('%%EOF'));
    case 'doc': return bytes.includes(Buffer.from('WordDocument\0', 'utf16le'));
    case 'docx': return ['[Content_Types].xml', '_rels/.rels', 'word/document.xml']
      .every((entry) => bytes.includes(Buffer.from(entry)));
    default: return false;
  }
}
