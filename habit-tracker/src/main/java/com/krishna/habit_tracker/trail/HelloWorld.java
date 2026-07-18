package com.krishna.habit_tracker.trail;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;

@Controller
public class HelloWorld {
    //"say-hello" -> "Helllo what are yuo working on?"
    //http://localhost:8080

    @RequestMapping("/")
    @ResponseBody
    public String hello(){
        return "Hello! what are you working on?";
    }
}
