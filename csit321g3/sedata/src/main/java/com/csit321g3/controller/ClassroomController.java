package com.csit321g3.controller;
import com.csit321g3.security.ClassroomAccess;
import com.csit321g3.entity.Classroom;
import com.csit321g3.service.ClassroomService;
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
@RequestMapping("/api/classroom")
public class ClassroomController {
    @Autowired
    private ClassroomAccess access;

    @Autowired
    ClassroomService cserv;

    public ClassroomController() {
    }

    // C - Create
    @PostMapping("/post")
    public Classroom postClassroom(@RequestBody Classroom classroom) {
        access.requireTeacher();
        classroom.setId(null);
        classroom.setTeacherId(access.userId());
        classroom.setClassCode(null);
        return cserv.postClassroom(classroom);
    }

    // R - Read
    @GetMapping("/get")
    public List<Classroom> getAllClassrooms() {
        return cserv.getAllClassrooms().stream()
                .filter(room -> access.canReadClassroom(room.getId())).toList();
    }

    // U - Update
    @PutMapping("/putClassroom")
    public Classroom putClassroom(@RequestParam Long id, @RequestBody Classroom newClassroomDetails) {
        access.requireClassroomOwner(id);
        newClassroomDetails.setTeacherId(access.userId());
        newClassroomDetails.setClassCode(null);
        return cserv.putClassroom(id, newClassroomDetails);
    }

    @PutMapping("/regenerateCode/{id}")
    public Classroom regenerateClassCode(@PathVariable Long id) {
        access.requireClassroomOwner(id);
        return cserv.regenerateClassCode(id);
    }

    // D - Delete
    @DeleteMapping("/deleteClassroom/{id}")
    public String deleteClassroom(@PathVariable Long id) {
        access.requireClassroomOwner(id);
        return cserv.deleteClassroom(id);
    }
}
