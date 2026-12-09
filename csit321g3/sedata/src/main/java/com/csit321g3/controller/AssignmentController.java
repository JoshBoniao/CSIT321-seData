package com.csit321g3.controller;
import com.csit321g3.security.ClassroomAccess;
import com.csit321g3.entity.Assignment;
import com.csit321g3.service.AssignmentService;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
@RestController
@RequestMapping("/api/assignment")
public class AssignmentController {
    @Autowired
    private ClassroomAccess access;

    @Autowired
    AssignmentService assserv;

    public AssignmentController() {
    }

    // C - Create
    @PostMapping("/post")
    public Assignment postAssignment(@RequestBody Assignment assignment) {
        access.requireClassroomOwner(assignment.getClassroomId());
        assignment.setId(null);
        return assserv.postAssignment(assignment);
    }

    // R - Read
    @GetMapping("/get")
    public List<Assignment> getAllAssignments() {
        return assserv.getAllAssignments().stream()
                .filter(access::canReadAssignment).toList();
    }

    // U - Update
    @PutMapping("/put/{id}")
    public Assignment putAssignment(@PathVariable Long id, @RequestBody Assignment newAssignmentDetails) {
        access.requireAssignmentOwner(id);
        access.requireClassroomOwner(newAssignmentDetails.getClassroomId());
        return assserv.putAssignment(id, newAssignmentDetails);
    }

    // D - Delete
    @DeleteMapping("/deleteAssignment/{id}")
    public String deleteAssignment(@PathVariable Long id) {
        access.requireAssignmentOwner(id);
        return assserv.deleteAssignment(id);
    }
}
