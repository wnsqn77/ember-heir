// Icon, name and version of the Windows .exe without wine: node release_exe.mjs <folder with resedit> <exe> <ico> <version> <title> <file name>
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const [dir, exe, ico, version, title, name] = process.argv.slice(2);
try {
  const at = createRequire(path.join(path.resolve(dir), 'x.js')).resolve('resedit'), R = await import(pathToFileURL(at)), RE = R.NtExecutable ? R : R.default;
  const pe = RE.NtExecutable.from(fs.readFileSync(exe)), res = RE.NtExecutableResource.from(pe);
  const icons = RE.Data.IconFile.from(fs.readFileSync(ico)).icons.map(i => i.data);
  const groups = RE.Resource.IconGroupEntry.fromEntries(res.entries);
  for (const g of groups) RE.Resource.IconGroupEntry.replaceIconsForResource(res.entries, g.id, g.lang, icons);
  const v = RE.Resource.VersionInfo.fromEntries(res.entries)[0], [a, b, c] = version.split('.').map(Number);
  v.setFileVersion(a, b, c, 0); v.setProductVersion(a, b, c, 0);
  for (const l of v.getAllLanguagesForStringValues()) { v.setStringValues(l, { FileDescription: title, ProductName: title, CompanyName: 'Ember Heir team', InternalName: 'EmberHeir', OriginalFilename: name, FileVersion: version, ProductVersion: version, LegalCopyright: '' }); }
  v.outputToResourceEntries(res.entries); res.outputResource(pe);
  fs.writeFileSync(exe, Buffer.from(pe.generate()));
  console.log('exe:', icons.length, 'icon sizes,', groups.length, 'icon group(s), version', version);
} catch (e) { console.error('release_exe:', e.message); process.exit(1); }
