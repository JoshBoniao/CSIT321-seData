package com.csit321g3.controller;

import java.util.Optional;
import java.nio.charset.StandardCharsets;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import com.csit321g3.security.ApiSessionConfiguration;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.csit321g3.dto.AuthResponse;
import com.csit321g3.dto.LoginRequest;
import com.csit321g3.dto.RegistrationRequest;
import com.csit321g3.entity.User;
import com.csit321g3.repository.UserRepository;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepo;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegistrationRequest input, HttpServletRequest request) {
        if (input.username() == null || input.username().isBlank()
                || input.email() == null || input.email().isBlank()
                || !validPassword(input.password())) {
            return ResponseEntity.badRequest().body(
                    "Name and email are required. Password must be at least 6 characters and at most 72 UTF-8 bytes.");
        }
        String email = input.email().trim();
        if (userRepo.findByEmail(email).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Email is already registered.");
        }

        // Normalize role to lowercase ("student" or "teacher")
        String role = input.role() == null ? "student" : input.role().trim().toLowerCase(java.util.Locale.ROOT);
        if (!role.equals("student") && !role.equals("teacher")) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Select Student or Teacher as the account role.");
        }
        User savedUser = userRepo.save(new User(
                null, input.username().trim(), passwordEncoder.encode(input.password()), email, role));

        startSession(request, savedUser);
        return ResponseEntity.ok(new AuthResponse(
                savedUser.getUser_id(),
                savedUser.getUsername(),
                savedUser.getEmail(),
                savedUser.getRole(),
                "Registration successful"
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request, HttpServletRequest servletRequest) {
        if (request.getEmail() == null || request.getEmail().isBlank()
                || request.getPassword() == null
                || request.getPassword().getBytes(StandardCharsets.UTF_8).length > 72) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password.");
        }
        Optional<User> userOpt = userRepo.findByEmail(request.getEmail().trim());

        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Invalid email or password.");
        }

        User user = userOpt.get();

        // Compare raw password with BCrypt hash in database
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Invalid email or password.");
        }

        if (!"student".equals(user.getRole()) && !"teacher".equals(user.getRole())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid account role.");
        }
        startSession(servletRequest, user);
        return ResponseEntity.ok(new AuthResponse(
                user.getUser_id(),
                user.getUsername(),
                user.getEmail(),
                user.getRole(),
                "Login successful"
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        return ResponseEntity.noContent().build();
    }

    private void startSession(HttpServletRequest request, User user) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        request.getSession(true).setAttribute(ApiSessionConfiguration.USER_ID, user.getUser_id());
    }

    private boolean validPassword(String password) {
        return password != null && password.length() >= 6
                && password.getBytes(StandardCharsets.UTF_8).length <= 72;
    }
}
