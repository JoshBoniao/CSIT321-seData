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
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
@RestController
@RequestMapping(method = RequestMethod.GET, path = "/classroom/api")
@CrossOrigin(origins = "http://localhost:3000")
public class ClassroomController {
    @Autowired
    ClassroomService cserv;

    public ClassroomController() {
    }

    // C - Create
    @PostMapping("/postNewClassroom")
    public Classroom postClassroom(@RequestBody Classroom classroom) {
        return cserv.postClassroom(classroom);
    }

    // R - Read
    @GetMapping("/getAllClassrooms")
    public List<Classroom> getAllClassrooms() {
        return cserv.getAllClassrooms();
    }

    // U - Update
    @PutMapping("/putClassroom")
    public Classroom putClassroom(@RequestParam Long id, @RequestBody Classroom newClassroomDetails) {
        return cserv.putClassroom(id, newClassroomDetails);
    }

    // D - Delete
    @DeleteMapping("/deleteClassroom/{id}")
    public String deleteClassroom(@PathVariable Long id) {
        return cserv.deleteClassroom(id);
    }
}
