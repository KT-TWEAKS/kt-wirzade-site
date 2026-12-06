const repository = 'https://github.com/KT-TWEAKS/KT-WIRZADE';
const version = '1.0.2';
const tag = `v${version}`;

export const release = {
  version,
  notes: `${repository}/releases/tag/${tag}`,
  installer: `${repository}/releases/download/${tag}/KT-WIRZADE-${tag}-win-x64.exe`,
};
