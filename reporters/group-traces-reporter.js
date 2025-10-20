const fs = require('fs');
const path = require('path');

const RESULTS_FOLDER = 'test-results';

class GroupTracesReporter {
  onTestEnd(test, result) {
    if (!result.attachments || result.attachments.length === 0) return;

    const specFile = test.location && test.location.file ? path.basename(test.location.file, path.extname(test.location.file)) : 'unknown-spec';
    const destDir = path.join(RESULTS_FOLDER, specFile);
    try {
      fs.mkdirSync(destDir, { recursive: true });
    } catch (e) {
      // ignore
    }

    for (const att of result.attachments) {
      if (att.name === 'trace' && att.path) {
        const src = att.path;
        const dest = path.join(destDir, path.basename(src));
        try {
          if (fs.existsSync(src)) {
            let finalDest = dest;
            if (fs.existsSync(finalDest)) {
              const base = path.basename(src, path.extname(src));
              const ext = path.extname(src);
              finalDest = path.join(destDir, `${makeSafeTitle(test.title)}-${base}-${Date.now()}${ext}`);
            }
            fs.renameSync(src, finalDest);
          }
        } catch (err) {
          console.error('Failed to move trace attachment:', err);
        }
      }
    }
    fs.rmSync(path.dirname(result.attachments[0].path), { recursive: true });
  }
}

function makeSafeTitle(title, maxLen = 200) {
  return title
    // normalize combined characters (NFKD) and drop diacritics
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '_')
    .replace(/[^A-Za-z0-9_-]/g, '')
    .replace(/_+/g, '-')
    .slice(0, maxLen)
    .toLowerCase();
}

module.exports = GroupTracesReporter;
