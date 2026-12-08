package com.csit321g3.controller;
import com.csit321g3.entity.Classroom;
import com.csit321g3.service.ClassroomService;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
@RestController
@RequestMapping("/api/classroom")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class ClassroomController {
    @Autowired
    ClassroomService cserv;

    public ClassroomController() {
    }

    // C - Create
    @PostMapping("/post")
    public Classroom postClassroom(@RequestBody Classroom classroom) {
        return cserv.postClassroom(classroom);
    }

    // R - Read
    @GetMapping("/get")
    public List<Classroom> getAllClassrooms() {
        return cserv.getAllClassrooms();
    }

    // U - Update
    @PutMapping("/putClassroom")
    public Classroom putClassroom(@RequestParam Long id, @RequestBody Classroom newClassroomDetails) {
        return cserv.putClassroom(id, newClassroomDetails);
    }

    @PutMapping("/regenerateCode/{id}")
    public Classroom regenerateClassCode(@PathVariable Long id) {
        return cserv.regenerateClassCode(id);
    }

    // D - Delete
    @DeleteMapping("/deleteClassroom/{id}")
    public String deleteClassroom(@PathVariable Long id) {
        return cserv.deleteClassroom(id);
    }
}
