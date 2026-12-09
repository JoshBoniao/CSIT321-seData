package com.csit321g3.service;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

import static org.junit.jupiter.api.Assertions.*;

class AttachmentTextExtractorTests {
    @TempDir Path directory;
    private final AttachmentTextExtractor extractor = new AttachmentTextExtractor();

    @Test
    void readsPdfAndRejectsAnImageOnlyOrBlankPage() throws Exception {
        Path file = directory.resolve("response.pdf");
        try (PDDocument pdf = new PDDocument()) {
            PDPage page = new PDPage();
            pdf.addPage(page);
            pdf.save(file.toFile());
            assertThrows(IOException.class, () -> extractor.read(file));

            try (var content = new PDPageContentStream(pdf, page)) {
                content.beginText();
                content.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                content.newLineAtOffset(72, 720);
                content.showText("The submitted answer");
                content.endText();
            }
            pdf.save(file.toFile());
        }
        assertEquals("The submitted answer", extractor.read(file));
    }

    @Test
    void readsDocxBodyAcrossRuns() throws Exception {
        Path file = directory.resolve("response.docx");
        try (var zip = new ZipOutputStream(Files.newOutputStream(file))) {
            zip.putNextEntry(new ZipEntry("word/document.xml"));
            zip.write("""
                    <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
                      <w:body><w:p><w:r><w:t xml:space="preserve">The submitted </w:t></w:r>
                      <w:r><w:t>answer</w:t></w:r></w:p></w:body>
                    </w:document>
                    """.getBytes(StandardCharsets.UTF_8));
            zip.closeEntry();
        }
        assertEquals("The submitted answer", extractor.read(file));
    }
}
