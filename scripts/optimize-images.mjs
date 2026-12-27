
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const INPUT_DIR = "assets-original";
const OUTPUT_DIR = "public/images";

const MAX_WIDTH = 1600;
const MAX_HEIGHT = 1600;

async function optimizeImages(directory) {
    const entries = await fs.readdir(directory, {
        withFileTypes: true,
    });

    for (const entry of entries) {
        const inputPath = path.join(directory, entry.name);
        const relativePath = path.relative(INPUT_DIR, inputPath);
        const outputPath = path.join(OUTPUT_DIR, relativePath);

        if (entry.isDirectory()) {
            await optimizeImages(inputPath);
            continue;
        }

        const extension = path.extname(entry.name).toLowerCase();

        const supported = [".jpg", ".jpeg", ".png", ".webp"];

        if (!supported.includes(extension)) continue;

        const finalPath = outputPath.replace(
            /\.[^.]+$/,
            ".webp"
        );

        await fs.mkdir(path.dirname(finalPath), {
            recursive: true,
        });

        await sharp(inputPath)
            .rotate()
            .resize({
                width: MAX_WIDTH,
                height: MAX_HEIGHT,
                fit: "inside",
                withoutEnlargement: true,
            })
            .webp({
                quality: 82,
                alphaQuality: 90,
                effort: 5,
            })
            .toFile(finalPath);

        const original = await fs.stat(inputPath);
        const optimized = await fs.stat(finalPath);

        const reduction = (
            (1 - optimized.size / original.size) * 100
        ).toFixed(1);

        console.log(
            `${relativePath}: ${reduction}% menos peso`
        );
    }
}

try {
    await fs.access(INPUT_DIR);
} catch {
    console.error(`No existe "${INPUT_DIR}/". Creala y poné ahí las imágenes originales.`);
    process.exit(1);
}

await optimizeImages(INPUT_DIR);

console.log("\nOptimización finalizada.");
