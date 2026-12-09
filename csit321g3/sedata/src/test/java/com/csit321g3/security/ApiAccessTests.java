package com.csit321g3.security;

import com.csit321g3.controller.AuthController;
import com.csit321g3.controller.SubmissionController;
import com.csit321g3.entity.Assignment;
import com.csit321g3.entity.Submission;
import com.csit321g3.entity.User;
import com.csit321g3.repository.*;
import com.csit321g3.service.AttachmentStorageService;
import com.csit321g3.service.SubmissionService;
import com.csit321g3.service.SubmissionCleanupService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.context.junit.jupiter.SpringExtension;
import org.springframework.test.context.web.WebAppConfiguration;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;

import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(SpringExtension.class)
@WebAppConfiguration
@ContextConfiguration(classes = ApiAccessTests.Config.class)
class ApiAccessTests {
    @Autowired WebApplicationContext context;
    @Autowired UserRepository users;
    @Autowired ClassroomRepository classrooms;
    @Autowired AssignmentRepository assignments;
    @Autowired SubmissionRepository submissions;

    @Test
    void loginRequiresWriteHeaderAndEstablishesSession() throws Exception {
        var student = new User(12, "Student", new BCryptPasswordEncoder().encode("test-password"),
                "student@example.test", "student");
        when(users.findById(12)).thenReturn(Optional.of(student));
        when(users.findByEmail(student.getEmail())).thenReturn(Optional.of(student));
        MockMvc mvc = MockMvcBuilders.webAppContextSetup(context).build();

        mvc.perform(get("/api/submissions/get")).andExpect(status().isUnauthorized());
        String body = """
                {"email":"student@example.test","password":"test-password"}
                """;
        mvc.perform(post("/api/auth/login").contentType("application/json").content(body))
                .andExpect(status().isForbidden());
        MockHttpSession session = (MockHttpSession) mvc.perform(post("/api/auth/login")
                .header("X-SEData-Request", "1").contentType("application/json").content(body))
                .andExpect(status().isOk()).andExpect(jsonPath("$.password").doesNotExist())
                .andReturn().getRequest().getSession(false);
        mvc.perform(get("/api/submissions/get").session(session)).andExpect(status().isOk());
        mvc.perform(post("/api/auth/logout").header("X-SEData-Request", "1").session(session))
                .andExpect(status().isNoContent());
    }

    @Test
    void signupAcceptsTeacherAndRejectsUnknownRoles() throws Exception {
        when(users.save(any(User.class))).thenAnswer(invocation -> {
            User account = invocation.getArgument(0);
            assertTrue(new BCryptPasswordEncoder().matches("test-password", account.getPassword()));
            account.setUser_id(21);
            return account;
        });
        MockMvc mvc = MockMvcBuilders.webAppContextSetup(context).build();
        String registration = """
                {"username":"Test Teacher","email":"signup@example.test","password":"test-password","role":"%s"}
                """;
        mvc.perform(post("/api/auth/register")
                .header("X-SEData-Request", "1").contentType("application/json")
                .content(registration.formatted("administrator")))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/auth/register")
                .header("X-SEData-Request", "1").contentType("application/json")
                .content(registration.formatted("teacher")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("teacher"))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    void teacherOnlySeesSubmissionsFromOwnedClassrooms() throws Exception {
        when(users.findById(10)).thenReturn(Optional.of(new User(10, "Teacher", null, null, "teacher")));
        when(classrooms.findIdsByTeacherId(10)).thenReturn(Set.of(101L));
        when(assignments.findById(1L)).thenReturn(Optional.of(new Assignment(1L, 101L, null, null, null)));
        when(assignments.findById(2L)).thenReturn(Optional.of(new Assignment(2L, 102L, null, null, null)));
        Submission allowed = submission(1);
        Submission denied = submission(2);
        when(submissions.findById(2)).thenReturn(Optional.of(denied));
        when(submissions.findAll()).thenReturn(List.of(allowed, denied));
        var session = new MockHttpSession();
        session.setAttribute(ApiSessionConfiguration.USER_ID, 10);
        MockMvc mvc = MockMvcBuilders.webAppContextSetup(context).build();

        mvc.perform(get("/api/submissions/get").session(session))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[1]").doesNotExist());
        mvc.perform(get("/api/submissions/get/2").session(session)).andExpect(status().isForbidden());
    }

    private Submission submission(int id) {
        var submission = new Submission();
        submission.setId(id);
        submission.setAssignment_id((long) id);
        return submission;
    }

    @Configuration
    @EnableWebMvc
    @Import({ApiSessionConfiguration.class, ClassroomAccess.class, AuthController.class, SubmissionController.class})
    static class Config {
        @Bean UserRepository userRepository() { return mock(UserRepository.class); }
        @Bean ClassroomRepository classroomRepository() { return mock(ClassroomRepository.class); }
        @Bean EnrollmentRepository enrollmentRepository() { return mock(EnrollmentRepository.class); }
        @Bean AssignmentRepository assignmentRepository() { return mock(AssignmentRepository.class); }
        @Bean SubmissionRepository submissionRepository() { return mock(SubmissionRepository.class); }
        @Bean RubricRepository rubricRepository() { return mock(RubricRepository.class); }
        @Bean SubmissionCleanupService submissionCleanup() { return mock(SubmissionCleanupService.class); }
        @Bean SubmissionService submissionService() { return new SubmissionService(); }
        @Bean AttachmentStorageService attachmentStorage() { return new AttachmentStorageService("target/test-uploads"); }
    }
}
