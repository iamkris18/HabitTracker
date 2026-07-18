package com.krishna.habit_tracker.controller;

import lombok.Data;

@Data
public class HelloWorldBean {
    private String name;

    public HelloWorldBean(String name) {
        this.name = name;
    }
}
