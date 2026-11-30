package com.csit321g3.dto;

public class AuthResponse {
    private Integer user_id;
    private String username;
    private String email;
    private String role;
    private String message;

    public AuthResponse(Integer user_id, String username, String email, String role, String message) {
        this.user_id = user_id;
        this.username = username;
        this.email = email;
        this.role = role;
        this.message = message;
    }

    public Integer getUser_id() { return user_id; }
    public String getUsername() { return username; }
    public String getEmail() { return email; }
    public String getRole() { return role; }
    public String getMessage() { return message; }
}