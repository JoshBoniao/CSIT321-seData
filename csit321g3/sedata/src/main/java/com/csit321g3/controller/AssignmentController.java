package com.csit321g3.controller;
import com.csit321g3.entity.Assignment;
import com.csit321g3.service.AssignmentService;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
@RestController
@RequestMapping(method = RequestMethod.GET, path = "/assignment/api")
@CrossOrigin(origins = "http://localhost:3000")
public class AssignmentController {
    @Autowired
    AssignmentService assserv;

    public AssignmentController() {
    }

    // C - Create
    @PostMapping("/postNewAssignment")
    public Assignment postAssignment(@RequestBody Assignment assignment) {
        return assserv.postAssignment(assignment);
    }

    // R - Read
    @GetMapping("/getAllAssignments")
    public List<Assignment> getAllAssignments() {
        return assserv.getAllAssignments();
    }

    // U - Update
    @PutMapping("/putAssignment")
    public Assignment putAssignment(@RequestParam Long id, @RequestBody Assignment newAssignmentDetails) {
        return assserv.putAssignment(id, newAssignmentDetails);
    }

    // D - Delete
    @DeleteMapping("/deleteAssignment/{id}")
    public String deleteAssignment(@PathVariable Long id) {
        return assserv.deleteAssignment(id);
    }
}
