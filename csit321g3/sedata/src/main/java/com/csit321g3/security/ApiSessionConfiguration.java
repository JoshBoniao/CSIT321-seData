package com.csit321g3.security;

import com.csit321g3.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class ApiSessionConfiguration implements WebMvcConfigurer {
    public static final String USER_ID = ApiSessionConfiguration.class.getName() + ".userId";
    static final String USER = ApiSessionConfiguration.class.getName() + ".user";

    private final UserRepository users;

    public ApiSessionConfiguration(UserRepository users) {
        this.users = users;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new HandlerInterceptor() {
            @Override
            public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
                    throws java.io.IOException {
                response.setHeader("Cache-Control", "no-store");
                String method = request.getMethod();
                boolean read = "GET".equals(method) || "HEAD".equals(method);
                // The required header cannot be sent by a cross-origin form. No API route enables CORS.
                if (!read && !"1".equals(request.getHeader("X-SEData-Request"))) {
                    response.sendError(HttpServletResponse.SC_FORBIDDEN);
                    return false;
                }

                HttpSession session = request.getSession(false);
                if (session != null && session.getAttribute(USER_ID) instanceof Integer id) {
                    var user = users.findById(id).orElse(null);
                    if (user != null && ("teacher".equals(user.getRole()) || "student".equals(user.getRole()))) {
                        request.setAttribute(USER, user);
                        return true;
                    }
                    session.invalidate();
                }
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
                return false;
            }
        }).addPathPatterns("/api/**").excludePathPatterns("/api/auth/login", "/api/auth/register");
        // Login and registration also need the write header to prevent cross-origin sign-ins.
        registry.addInterceptor(new HandlerInterceptor() {
            @Override
            public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
                    throws java.io.IOException {
                if ("1".equals(request.getHeader("X-SEData-Request"))) {
                    response.setHeader("Cache-Control", "no-store");
                    return true;
                }
                response.sendError(HttpServletResponse.SC_FORBIDDEN);
                return false;
            }
        }).addPathPatterns("/api/auth/login", "/api/auth/register");
    }
}
