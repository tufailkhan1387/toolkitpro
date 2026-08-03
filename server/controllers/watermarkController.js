import { PDFDocument, PDFName, PDFDict, PDFArray } from 'pdf-lib';

export const removeWatermark = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'No file received' });

        const pdfBytes = req.file.buffer;

        // Attempt 1: Try to load normally
        let pdfDoc;
        try {
            pdfDoc = await PDFDocument.load(pdfBytes, {
                ignoreEncryption: true,
                throwOnInvalidObject: false,
                parseSpeed: 100,
            });
        } catch (loadErr) {
            console.error('pdf-lib load failed (switching to original):', loadErr.message);
            // Return original bytes so frontend can continue with visual cleanup without console errors
            return res.status(200).send(Buffer.from(pdfBytes));
        }

        const { context } = pdfDoc;
        let removedCount = 0;

        // Global object scan — enumerate every object in the file
        let indirectObjects = [];
        try {
            indirectObjects = context.enumerateIndirectObjects();
        } catch (e) {
            console.warn('Cannot enumerate, will try page-level only');
        }

        for (const [, obj] of indirectObjects) {
            try {
                if (!(obj instanceof PDFDict)) continue;

                // Remove PieceInfo (Adobe metadata, often carries watermark stamps)
                if (obj.has(PDFName.of('PieceInfo'))) {
                    obj.delete(PDFName.of('PieceInfo'));
                    removedCount++;
                }

                // Neutralize Watermark/Stamp annotations
                const subtype = obj.get(PDFName.of('Subtype'));
                const subtypeStr = subtype?.toString() || '';
                if (subtypeStr === '/Watermark' || subtypeStr === '/Stamp') {
                    obj.set(PDFName.of('Rect'), context.obj([0, 0, 0, 0]));
                    obj.delete(PDFName.of('AP'));
                    obj.delete(PDFName.of('Contents'));
                    removedCount++;
                }

                // Disable OCG layers named "watermark"
                const type = obj.get(PDFName.of('Type'));
                if (type?.toString() === '/OCG') {
                    const ocgName = obj.get(PDFName.of('Name'));
                    const nameStr = ocgName?.toString().toLowerCase() || '';
                    if (nameStr.includes('watermark') || nameStr.includes('stamp') || nameStr.includes('draft')) {
                        // Mark as OFF in the default state
                        obj.set(PDFName.of('Usage'), context.obj({
                            Print: context.obj({ PrintState: PDFName.of('OFF') }),
                            View: context.obj({ ViewState: PDFName.of('OFF') })
                        }));
                        removedCount++;
                    }
                }
            } catch (e) { /* skip corrupt objects */ }
        }

        // Page-level cleanup
        try {
            for (const page of pdfDoc.getPages()) {
                try {
                    const node = page.node;
                    if (!(node instanceof PDFDict)) continue;

                    if (node.has(PDFName.of('PieceInfo'))) {
                        node.delete(PDFName.of('PieceInfo'));
                        removedCount++;
                    }

                    // Remove watermark-named XObjects from Resources
                    let resources;
                    try {
                        const rRef = node.get(PDFName.of('Resources'));
                        resources = rRef ? context.lookup(rRef) : null;
                    } catch (e) { }

                    if (resources instanceof PDFDict) {
                        try {
                            const xoRef = resources.get(PDFName.of('XObject'));
                            const xo = xoRef ? context.lookup(xoRef) : null;
                            if (xo instanceof PDFDict) {
                                for (const [name, ref] of xo.entries()) {
                                    try {
                                        const xObj = context.lookup(ref);
                                        if (xObj instanceof PDFDict) {
                                            const nm = name.toString().toLowerCase();
                                            const keywords = ['watermark', 'wm', 'stamp', 'confidential', 'draft', 'copy', 'sample', 'original'];
                                            const matchesKeyword = keywords.some(k => nm.includes(k));

                                            if (st === '/Watermark' || matchesKeyword) {
                                                xo.delete(name);
                                                removedCount++;
                                            }
                                        }
                                    } catch (e) { }
                                }
                            }
                        } catch (e) { }
                    }
                } catch (e) { }
            }
        } catch (e) {
            console.warn('Page pass skipped:', e.message);
        }

        console.log(`Structural clean: removed ${removedCount} objects.`);
        const saved = await pdfDoc.save();

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=cleaned.pdf');
        res.send(Buffer.from(saved));

    } catch (error) {
        console.error('watermarkController unexpected error:', error.message);
        // Fallback to original bytes
        res.status(200).send(Buffer.from(req.file.buffer));
    }
};
