import sharp from "sharp";

const maxImageDimension = 2400;
const logoAspectRatio = 1280 / 428;

export async function watermarkProductImage(image: Buffer, logo: Buffer): Promise<Buffer> {
  const { data, info } = await sharp(image, { limitInputPixels: 40_000_000 })
    .rotate()
    .resize({
      width: maxImageDimension,
      height: maxImageDimension,
      fit: "inside",
      withoutEnlargement: true,
    })
    .toBuffer({ resolveWithObject: true });

  const logoWidth = Math.round(info.width * 0.25);
  const logoHeight = Math.round(logoWidth / logoAspectRatio);
  const margin = Math.round(Math.min(info.width, info.height) * 0.025);
  const logoData = logo.toString("base64");
  const watermark = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${info.width}" height="${info.height}">
      <defs>
        <filter id="logo-knockout" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -0.276 -0.93 -0.094 0 1.3" result="knocked"/>
          <feComposite in="knocked" in2="SourceAlpha" operator="in"/>
        </filter>
      </defs>
      <image
        href="data:image/jpeg;base64,${logoData}"
        x="${info.width - logoWidth - margin}"
        y="${info.height - logoHeight - margin}"
        width="${logoWidth}"
        height="${logoHeight}"
        preserveAspectRatio="xMidYMid meet"
        opacity="0.3"
        filter="url(#logo-knockout)"
      />
    </svg>
  `);

  return sharp(data)
    .composite([{ input: watermark }])
    .webp({ quality: 90 })
    .toBuffer();
}
