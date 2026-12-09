package com.csit321g3.service;

import java.util.regex.Pattern;

import com.csit321g3.entity.User;

final class GradingRedaction {
    private static final String REMOVED = "[redacted]";
    private static final int FLAGS = Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE | Pattern.UNICODE_CHARACTER_CLASS;
    private static final Pattern EMAIL =
            Pattern.compile("[A-Z0-9.!#$%&'*+/=?^_{|}~-]+@[A-Z0-9.-]+\\.[A-Z]{2,}", FLAGS);
    private static final Pattern IDENTIFICATION_LINE = Pattern.compile(
            "(?im)^\\h*(?:student\\h+(?:name|number|id(?:\\h+number)?)|full\\h+name|name|e-?mail)"
                    + "\\h*[:#]\\h*[^\\r\\n]+");

    private GradingRedaction() {}

    static String redact(String text, User student) {
        String redacted = IDENTIFICATION_LINE.matcher(text).replaceAll(REMOVED);
        redacted = EMAIL.matcher(redacted).replaceAll(REMOVED);
        redacted = redactLiteral(redacted, student.getEmail());
        String name = student.getUsername();
        if (name != null && !name.isBlank()) {
            redacted = redactLiteral(redacted, name.strip());
            for (String part : name.strip().split("\\s+")) {
                if (part.length() >= 3) {
                    redacted = redactLiteral(redacted, part);
                }
            }
        }
        return redacted;
    }

    private static String redactLiteral(String text, String identity) {
        if (identity == null || identity.isBlank()) {
            return text;
        }
        return Pattern.compile("(?<![\\p{L}\\p{N}])" + Pattern.quote(identity)
                + "(?![\\p{L}\\p{N}])", FLAGS).matcher(text).replaceAll(REMOVED);
    }

    static boolean hasReadableWork(String text) {
        return text.replace(REMOVED, "").codePoints().anyMatch(Character::isLetterOrDigit);
    }
}
