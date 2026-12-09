package com.csit321g3.service;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.Writer;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;
import java.util.zip.ZipFile;
import javax.xml.stream.XMLInputFactory;
import javax.xml.stream.XMLStreamConstants;
import javax.xml.stream.XMLStreamException;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Component;

@Component
public class AttachmentTextExtractor {
    private static final int MAX_TEXT_LENGTH = 120_000;
    private static final int MAX_PDF_PAGES = 200;
    private static final int MAX_DOCX_XML_BYTES = 8 * 1024 * 1024;
    private static final String WORD_NAMESPACE =
            "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
    private static final String STRICT_WORD_NAMESPACE =
            "http://purl.oclc.org/ooxml/wordprocessingml/main";

    public String read(Path file) throws IOException {
        String name = file.getFileName().toString().toLowerCase(Locale.ROOT);
        String text;
        if (name.endsWith(".pdf")) {
            text = readPdf(file);
        } else if (name.endsWith(".docx")) {
            text = readDocx(file);
        } else if (name.endsWith(".txt")) {
            try (var reader = Files.newBufferedReader(file, StandardCharsets.UTF_8)) {
                var output = new LimitedText();
                reader.transferTo(output);
                text = output.text();
            }
        } else {
            throw new IOException("Unsupported attachment type.");
        }
        if (text.isBlank()) {
            throw new IOException("No text could be extracted.");
        }
        return text.strip();
    }

    private String readPdf(Path file) throws IOException {
        try (var pdf = Loader.loadPDF(file.toFile())) {
            if (pdf.getNumberOfPages() > MAX_PDF_PAGES || !pdf.getCurrentAccessPermission().canExtractContent()) {
                throw new IOException("PDF cannot be fully processed for grading.");
            }
            var output = new LimitedText();
            new PDFTextStripper().writeText(pdf, output);
            return output.text();
        }
    }

    private String readDocx(Path file) throws IOException {
        try (var archive = new ZipFile(file.toFile())) {
            var body = archive.getEntry("word/document.xml");
            if (body == null) {
                throw new IOException("The document has no readable body.");
            }
            try (var input = archive.getInputStream(body)) {
                byte[] xml = input.readNBytes(MAX_DOCX_XML_BYTES + 1);
                if (xml.length > MAX_DOCX_XML_BYTES) {
                    throw new IOException("The document body exceeds the extraction limit.");
                }
                return readWordXml(xml);
            }
        }
    }

    private String readWordXml(byte[] xml) throws IOException {
        XMLInputFactory factory = XMLInputFactory.newFactory();
        factory.setProperty(XMLInputFactory.SUPPORT_DTD, false);
        factory.setProperty(XMLInputFactory.IS_SUPPORTING_EXTERNAL_ENTITIES, false);
        var output = new LimitedText();
        try {
            var reader = factory.createXMLStreamReader(new ByteArrayInputStream(xml));
            try {
                while (reader.hasNext()) {
                    int event = reader.next();
                    if (event != XMLStreamConstants.START_ELEMENT && event != XMLStreamConstants.END_ELEMENT) {
                        continue;
                    }
                    String namespace = reader.getNamespaceURI();
                    if (!WORD_NAMESPACE.equals(namespace) && !STRICT_WORD_NAMESPACE.equals(namespace)) {
                        continue;
                    }
                    String tag = reader.getLocalName();
                    if (event == XMLStreamConstants.START_ELEMENT) {
                        switch (tag) {
                            case "t" -> output.write(reader.getElementText());
                            case "tab" -> output.write('\t');
                            case "br", "cr" -> output.write('\n');
                            default -> { }
                        }
                    } else if ("p".equals(tag)) {
                        output.write('\n');
                    }
                }
                return output.text();
            } finally {
                reader.close();
            }
        } catch (XMLStreamException e) {
            throw new IOException("The document body is invalid.", e);
        }
    }

    private static final class LimitedText extends Writer {
        private final StringBuilder output = new StringBuilder();

        @Override
        public void write(char[] chars, int start, int length) throws IOException {
            if (length > MAX_TEXT_LENGTH - output.length()) {
                throw new IOException("Attachment text exceeds the evaluation limit.");
            }
            output.append(chars, start, length);
        }

        @Override public void flush() {}
        @Override public void close() {}

        String text() {
            return output.toString();
        }
    }
}
