const sharp = require('sharp');

async function processIcon() {
  try {
    const img = sharp('./public/logo.png');
    const metadata = await img.metadata();
    
    // Calculate 80% crop of the center to zoom in
    const size = Math.min(metadata.width, metadata.height);
    const cropSize = Math.floor(size * 0.8);
    const left = Math.floor((metadata.width - cropSize) / 2);
    const top = Math.floor((metadata.height - cropSize) / 2);
    
    await img
      .extract({ left, top, width: cropSize, height: cropSize })
      .resize(256, 256)
      .composite([{
        input: Buffer.from('<svg width="256" height="256"><circle cx="128" cy="128" r="128" fill="white"/></svg>'),
        blend: 'dest-in'
      }])
      .png()
      .toFile('./public/favicon-round.png');
      
    console.log("Rounded favicon generated successfully!");
  } catch (err) {
    console.error("Error generating favicon:", err);
  }
}

processIcon();
