package com.csit321g3.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "attachment_deletion")
public class AttachmentDeletion {
    @Id
    private String filename;

    protected AttachmentDeletion() {}

    public AttachmentDeletion(String filename) {
        this.filename = filename;
    }
}
