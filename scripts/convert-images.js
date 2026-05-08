const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const publicDir = 'd:/Lets Build Kanelijo/Kanelijo-V1-Neww/public';
const files = fs.readdirSync(publicDir);

async function convertAll() {
    for (const file of files) {
        if (file.endsWith('.png') || file.endsWith('.jpeg') || file.endsWith('.jpg')) {
            const ext = path.extname(file);
            const baseName = path.basename(file, ext);
            
            const filePath = path.join(publicDir, file);
            const stats = fs.statSync(filePath);
            
            if (stats.size > 50 * 1024) { // over 50KB
                const webpPath = path.join(publicDir, baseName + '.webp');
                console.log('Converting ' + file + ' to ' + baseName + '.webp');
                try {
                    await sharp(filePath)
                        .webp({ quality: 80 })
                        .toFile(webpPath);
                    
                    fs.unlinkSync(filePath); // delete original
                    console.log('Successfully converted ' + file);
                } catch (err) {
                    console.error('Failed to convert ' + file + ':', err.message);
                }
            }
        }
    }
}
convertAll();
