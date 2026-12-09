package com.csit321g3.service;
import com.csit321g3.entity.Classroom;
import com.csit321g3.repository.ClassroomRepository;
import com.csit321g3.repository.SubmissionRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.NoSuchElementException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
@Service
public class ClassroomService {
    @Autowired
    ClassroomRepository crepo;

    @Autowired
    private SubmissionRepository submissions;

    public ClassroomService() {
    }

    private String generateUniqueClassCode() {
        String code;
        do {
            code = Classroom.generateClassCode();
        } while (crepo.existsByClassCode(code));
        return code;
    }

    // C - Create
    public Classroom postClassroom(Classroom classroom) {
        if (classroom.getClassCode() == null || classroom.getClassCode().isBlank()) {
            classroom.setClassCode(generateUniqueClassCode());
        }
        return crepo.save(classroom);
    }

    // R - Read
    public List<Classroom> getAllClassrooms() {
        return crepo.findAll();
    }

    public Classroom getClassroomById(Long id) {
        return crepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Classroom " + id + " does not exist!"));
    }

    // U - Update
    public Classroom putClassroom(Long id, Classroom newClassroomDetails) {
        Classroom classroom = crepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Classroom " + id + " does not exist!"));
        classroom.setName(newClassroomDetails.getName());
        if (newClassroomDetails.getTeacherId() != null) {
            classroom.setTeacherId(newClassroomDetails.getTeacherId());
        }
        if (newClassroomDetails.getClassCode() != null && !newClassroomDetails.getClassCode().isBlank()) {
            classroom.setClassCode(newClassroomDetails.getClassCode());
        }
        return crepo.save(classroom);
    }

    public Classroom regenerateClassCode(Long id) {
        Classroom classroom = crepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Classroom " + id + " does not exist!"));
        classroom.setClassCode(generateUniqueClassCode());
        return crepo.save(classroom);
    }

    // D - Delete
    public String deleteClassroom(Long id) {
        if (crepo.existsById(id)) {
            if (submissions.hasSubmissionsForClassroom(id)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "This classroom contains assignments with submissions.");
            }
            try {
                crepo.deleteById(id);
            } catch (DataIntegrityViolationException e) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "This classroom has related records.", e);
            }
            return "Classroom " + id + " is successfully deleted!";
        }
        return "Classroom " + id + " does not exist!";
    }
}
