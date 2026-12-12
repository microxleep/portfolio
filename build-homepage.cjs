const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const homepagePath = join(__dirname, 'index.html');
const homepage = readFileSync(homepagePath, 'utf8');
const lineEnding = homepage.includes('\r\n') ? '\r\n' : '\n';

// Refresh the generated HTML blocks after editing sections or components.
const rendered = homepage.replace(
  /^([ \t]*)<!-- include: ((?:sections|components)\/[\w-]+\.html) -->\r?\n[\s\S]*?^\1<!-- \/include -->/gm,
  (_, indent, fragmentPath) => {
    const fragment = readFileSync(join(__dirname, fragmentPath), 'utf8').trim();
    const lines = fragment.split(/\r?\n/).map(line => line ? indent + line : '');
    return [indent + '<!-- include: ' + fragmentPath + ' -->', ...lines, indent + '<!-- /include -->']
      .join(lineEnding);
  },
);

if (rendered !== homepage) {
  writeFileSync(homepagePath, rendered);
}
