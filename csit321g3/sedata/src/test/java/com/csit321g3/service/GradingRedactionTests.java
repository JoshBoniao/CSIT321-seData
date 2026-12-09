package com.csit321g3.service;

import com.csit321g3.entity.User;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class GradingRedactionTests {
    @Test
    void keepsWorkAndRemovesKnownAndLabeledIdentifiers() {
        var student = new User(42, "Ana Santos", null, "ana.santos@example.test", "student");
        String redacted = GradingRedaction.redact("""
                Name: A. Santos
                Student ID Number: 2026-00042
                Instructor: instructor@example.test
                ANA SANTOS found that the result is 42.
                """, student);
        assertFalse(redacted.contains("Santos"));
        assertFalse(redacted.contains("2026-00042"));
        assertFalse(redacted.contains("example.test"));
        assertTrue(redacted.contains("found that the result is 42."));
        assertFalse(GradingRedaction.hasReadableWork(GradingRedaction.redact("Name: Ana Santos", student)));
    }
}
