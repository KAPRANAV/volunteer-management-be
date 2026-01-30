const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const Application = require('../models/Application');
const { protect } = require('../middlewares/authMiddleware');

router.get('/:applicationId', protect, async (req, res) => {
    try {
        const application = await Application.findById(req.params.applicationId)
            .populate('volunteer')
            .populate('event');

        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        if (application.volunteer._id.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        if (application.status !== 'completed') {
            return res.status(400).json({ message: 'Event not completed yet' });
        }

        // Create PDF
        const doc = new PDFDocument({
            layout: 'landscape',
            size: 'A4',
            margin: 0
        });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=Certificate_${application.volunteer.name.replace(/\s+/g, '_')}.pdf`);

        doc.pipe(res);

        const width = doc.page.width;
        const height = doc.page.height;

        // 1. Draw Professional Decorative Border
        // Outer thick gold border
        doc.rect(30, 30, width - 60, height - 60)
            .lineWidth(4)
            .strokeColor('#D4AF37') // Gold
            .stroke();

        // Inner thin line
        doc.rect(40, 40, width - 80, height - 80)
            .lineWidth(1)
            .strokeColor('#B8860B') // Dark Gold
            .stroke();

        // Corner Decorations
        const cornerSize = 40;
        // Top Left
        doc.rect(30, 30, cornerSize, cornerSize).fill('#D4AF37');
        // Top Right
        doc.rect(width - 30 - cornerSize, 30, cornerSize, cornerSize).fill('#D4AF37');
        // Bottom Left
        doc.rect(30, height - 30 - cornerSize, cornerSize, cornerSize).fill('#D4AF37');
        // Bottom Right
        doc.rect(width - 30 - cornerSize, height - 30 - cornerSize, cornerSize, cornerSize).fill('#D4AF37');

        // 2. Add Content
        doc.fillColor('#1a1a1a');

        doc.moveDown(5);
        doc.font('Helvetica-Bold').fontSize(45).text('CERTIFICATE', { align: 'center', characterSpacing: 5 });
        doc.font('Helvetica').fontSize(16).text('OF RECOGNITION', { align: 'center', characterSpacing: 2 });

        doc.moveDown(2);
        doc.fontSize(18).italic().text('This certificate is proudly presented to', { align: 'center' });

        doc.moveDown(1.5);
        // Name with stylistic lines
        const name = application.volunteer.name.toUpperCase();
        doc.font('Helvetica-Bold').fontSize(38).fillColor('#0047AB').text(name, { align: 'center' });

        doc.moveDown(0.2);
        doc.font('Helvetica').lineWidth(2).strokeColor('#0047AB').moveTo(width / 2 - 150, doc.y).lineTo(width / 2 + 150, doc.y).stroke();

        doc.moveDown(1.5);
        doc.fillColor('#1a1a1a').fontSize(18).text('For their outstanding commitment and invaluable contribution to', { align: 'center' });

        doc.moveDown(0.8);
        doc.font('Helvetica-Bold').fontSize(24).text(application.event.title, { align: 'center' });

        doc.moveDown(1);
        doc.font('Helvetica').fontSize(14).text(`Conducted on ${new Date(application.event.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}`, { align: 'center' });

        // 3. Bottom Section (Signatures & Date)
        doc.moveDown(4);

        const bottomY = doc.y;

        // Date Line (Left)
        doc.lineWidth(1).strokeColor('#333');
        doc.moveTo(100, bottomY).lineTo(250, bottomY).stroke();
        doc.fontSize(10).text('ISSUE DATE', 100, bottomY + 10, { width: 150, align: 'center' });
        doc.font('Helvetica-Bold').fontSize(12).text(new Date().toLocaleDateString(), 100, bottomY - 20, { width: 150, align: 'center' });

        // Certificate ID (Middle)
        doc.font('Helvetica').fontSize(8).fillColor('#999').text(`REF: ${application._id.toString().toUpperCase()}`, 0, height - 50, { align: 'center' });

        // Signature Line (Right)
        doc.font('Helvetica').fillColor('#1a1a1a').lineWidth(1).strokeColor('#333');
        doc.moveTo(width - 250, bottomY).lineTo(width - 100, bottomY).stroke();
        doc.fontSize(10).text('PROGRAM DIRECTOR', width - 250, bottomY + 10, { width: 150, align: 'center' });
        doc.font('Times-Italic').fontSize(16).text('Volunteer Hub Team', width - 250, bottomY - 25, { width: 150, align: 'center' });

        // Finalize
        doc.end();

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
