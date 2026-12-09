package com.csit321g3.dto;

import com.csit321g3.entity.User;

public record UserSummary(Integer user_id, String username, String email, String role) {
    public static UserSummary from(User user) {
        return new UserSummary(user.getUser_id(), user.getUsername(), user.getEmail(), user.getRole());
    }
}
