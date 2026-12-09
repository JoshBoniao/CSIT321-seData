package com.csit321g3.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.csit321g3.dto.UserSummary;
import com.csit321g3.repository.UserRepository;

@RestController
@RequestMapping("/api/user")
public class UserController {
    private final UserRepository users;

    public UserController(UserRepository users) {
        this.users = users;
    }

    @GetMapping("/get")
    public List<UserSummary> getAllUsers() {
        return users.findAll().stream().map(UserSummary::from).toList();
    }
}
