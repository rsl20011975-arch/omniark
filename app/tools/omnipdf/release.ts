const windowsBase = "https://github.com/rsl20011975-arch/omnipdf-releases/releases/download/v0.13.0";
const macBase = "https://github.com/rsl20011975-arch/omnipdf-releases/releases/download/v0.6.0";

export const release = {
  version: "0.13.0",
  date: "2026-11-28",
  web: "/tools/omnipdf/app/index.html",
  windows: {
    file: `${windowsBase}/OmniPDF-Setup-0.13.0-x64.exe`,
    size: "137.38 MiB",
    bytes: 144054694,
    sha256: "6C05821B70A15DC3AF480C4D7D18E52F66C04BA32FEBD67B9ED9B2199ADD456C",
  },
  macArm: { version: "0.6.0", file: `${macBase}/OmniPDF-0.6.0-mac-arm64.dmg`, size: "150.66 MiB", sha256: "FF8003FAF125EF82323313777DCA6CB9FCC8B5ED8235D84D7511B06951F9B981" },
  macIntel: { version: "0.6.0", file: `${macBase}/OmniPDF-0.6.0-mac-x64.dmg`, size: "156.01 MiB", sha256: "F850DBF723D6AE5152C5A5F7B8F4FF98F73749983016B77D81120E48A5A42472" },
};
